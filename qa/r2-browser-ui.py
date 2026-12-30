#!/usr/bin/env python3
"""V2 candidate interaction regression; actual Playwright mouse/keyboard/touch and read-only state."""
from pathlib import Path
from functools import partial
from contextlib import contextmanager
import argparse,json,sys,http.server,threading,traceback,time,os,platform,math,base64,datetime
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'evidence/browser'; OUT.mkdir(exist_ok=True,parents=True)
CHROME=os.environ.get('CHROME','/tmp/ddl19-chromium-npm/chromium')
args=argparse.ArgumentParser()
args.add_argument('--suite',choices=['desktop','lessons','mobile','terminals','perf','wire','fallback'],default='desktop')
args.add_argument('--route',choices=['source','offline'],default='source')
args.add_argument('--only',help='Comma-separated lesson IDs')
args.add_argument('--version',choices=['r1','r2'],default='r2')
args.add_argument('--run',default='final')
args.add_argument('--quality',default='smooth,high,ultra')
args.add_argument('--profile',choices=['all','desktop','touch'],default='all')
A=args.parse_args();ROOT=ROOT if A.version=='r2' else ROOT.parent/'ddl19-refinement-20261230';name='r2qa-'+A.version+'-'+A.suite+'-'+A.route+'-'+A.run+('-'+A.only.replace(',','_') if A.only else '')
result={'suite':name,'platform':platform.platform(),'scope':('Linux Chromium, explicit WebGL disable fallback. Real UI and model state only; no visible 3D or shaft rotation claim.' if A.suite=='fallback' else 'Linux Chromium, SwiftShader software WebGL. Mouse/keyboard/touch CDP input only. No direct simulator or scene model mutation. Physical devices NOT TESTED.'),'cases':[]}
def flush(): (OUT/(name+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
def test(title,f):
 try:r=f();result['cases'].append({'name':title,'result':'PASS','evidence':r})
 except Exception as e:result['cases'].append({'name':title,'result':'FAIL','error':str(e),'traceback':traceback.format_exc()})
 print(result['cases'][-1]['result'],title,flush=True);flush()
def ck(ok,msg): assert ok,msg
def get(p):return p.evaluate('lab.sim.getState()')
def cam(p):return p.evaluate('lab.camera.position.toArray()')
def dist(a,b):return math.dist(a,b)
def click(p,s,touch=False):
 loc=p.locator(s)
 # Real event; forcing only avoids screenshot-like stability delays on software renderer.
 if touch:loc.tap(force=True)
 else:loc.click(force=True)
def center(p,s):
 loc=p.locator(s);loc.scroll_into_view_if_needed(timeout=30000);b=loc.bounding_box();return (b['x']+b['width']/2,b['y']+b['height']/2)
def actual_click(p,selector,touch=False):
 # DOM scroll/geometry are read-only relative to the electrical model. Input goes through browser native events.
 hit=p.evaluate("""selector=>{const e=document.querySelector(selector);if(!e)return null;e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,o=document.elementFromPoint(x,y);return {x,y,ok:!!(r.width&&r.height&&o&&(o===e||e.contains(o))),target:o?.outerHTML?.slice(0,100)}}""",selector)
 ck(hit and hit['ok'],f'Rendered UI target unavailable: {selector}; {hit}')
 if touch:p.touchscreen.tap(hit['x'],hit['y'])
 else:p.mouse.click(hit['x'],hit['y'])
def connect(p,edge,touch=False):
 n=p.evaluate('lab.sim.wires.length')
 try:
  actual_click(p,'#terminalPick',touch)
  ck(p.evaluate('document.getElementById("modal").open'),'picker did not open')
  actual_click(p,f'[data-term="{edge["a"]}"]',touch)
  actual=p.evaluate("document.querySelector('.termMenu button.sel')?.dataset.term")
  ck(actual==edge['a'],f'first endpoint mismatch {actual} expected {edge["a"]}')
  actual_click(p,f'[data-term="{edge["b"]}"]',touch)
  d=p.evaluate('({n:lab.sim.wires.length,w:lab.sim.wires.at(-1),dialog:document.getElementById("modal").open})')
  ck(d['n']==n+1 and not d['dialog'] and {d['w']['a'],d['w']['b']}=={edge['a'],edge['b']},f'actual edge {d} expected {edge}')
  with (OUT/(name+'-wire-events.jsonl')).open('a') as f:f.write(json.dumps({'a':edge['a'],'b':edge['b'],'confirmedCount':d['n']},ensure_ascii=False)+'\n')
 except Exception as e:
  diagnostic=p.evaluate("""()=>({dialogOpen:document.getElementById('modal').open,selected:document.getElementById('selected').textContent,wires:lab.sim.wires.map(w=>[w.a,w.b]),status:document.getElementById('result').textContent})""")
  (OUT/(name+'-wire-failure.json')).write_text(json.dumps({'edge':edge,'expectedPreviousWires':n,'diagnostic':diagnostic,'exception':str(e)},ensure_ascii=False,indent=2))
  raise
def ready(p):p.wait_for_function("typeof lab!=='undefined' && "+("!lab.stats.webgl" if A.suite=='fallback' else "lab.stats.frames>0 && lab.stats.webgl"),timeout=90000)
def load(p,url):p.goto(url,wait_until='commit',timeout=90000);ready(p)
def wire(p,exercise,touch=False):
 if p.locator('#exercise').input_value()!=exercise:
  p.locator('#exercise').select_option(exercise)
  if p.locator('#modal').is_visible():actual_click(p,'#dialogBody .primary',touch)
 p.wait_for_function("lab.exerciseId==="+json.dumps(exercise))
 ck(p.evaluate('lab.sim.wires.length===0 && !lab.sim.power && !lab.sim.motor && !lab.sim.pressed.some(Boolean)'), 'course did not reset cleanly')
 steps=p.evaluate('lab.sim.exercise.steps.map(x=>({a:x.a,b:x.b}))')
 for e in steps:connect(p,e,touch)
 click(p,'#check',touch)
 s=p.evaluate('({score:lab.sim.check().score,wires:lab.sim.wires.length,complete:lab.sim.check().complete})')
 ck(s['score']==100 and s['complete'] and s['wires']==len(steps),s)
 return s
def flags(p):
 return p.evaluate("""()=>{const f=[];lab.model.root.traverse(o=>{if(o.name.startsWith('虚拟触点示教片｜'))f.push({name:o.name,rotation:o.rotation.z})});return f}""")
def verifyflags(p,s,found):
 f=flags(p);ck(len(f)==18,'flag count '+str(len(f)));changes=0
 for i in range(len(f)):
  x=f[i];kind='coils' if '｜KM' in x['name'] else 'pressed'
  n=int(x['name'].split('｜')[1][2])-1;nc='常闭' in x['name'];closed=bool(s[kind][n]) != nc
  ck(abs(x['rotation']-(0 if closed else .415))<.001,str(x)+' expected '+str(closed))
  changes += bool(found and abs(found[i]['rotation']-x['rotation'])>.001)
 return {'flags':f,'changedFromPrevious':changes}
def points(xs):return [{'x':float(x),'y':float(y),'id':i,'radiusX':4,'radiusY':4,'force':1} for i,(x,y) in enumerate(xs)]
def hold(p,i,touch=False,cdp=None,pressed_callback=None):
 sel=f'#buttonsBar .push[data-b="{i}"]';x,y=center(p,sel)
 if touch:cdp.send("Input.dispatchTouchEvent",{'type':'touchStart','touchPoints':points([(x,y)])})
 else:p.mouse.move(x,y);p.mouse.down()
 s=get(p);a=(pressed_callback(s) if pressed_callback else None)
 if touch:cdp.send("Input.dispatchTouchEvent",{'type':'touchEnd','touchPoints':[]})
 else:p.mouse.up()
 return s,get(p),a
def snap(p,cdp,title):
 # CDP compositor screenshot bypasses Playwright font-ready timeout without inventing pixels.
 b=cdp.send('Page.captureScreenshot',{'format':'png','fromSurface':True})['data'];path=OUT/(name+'-'+title+'.png');path.write_bytes(base64.b64decode(b));return path.name
def sample(p,ms=1000):
 a=p.evaluate('({f:lab.stats.frames,t:performance.now()})');p.wait_for_timeout(ms);b=p.evaluate('({f:lab.stats.frames,t:performance.now()})')
 return {'durationMs':round(b['t']-a['t'],1),'frames':b['f']-a['f'],'renderedFPS':round(1000*(b['f']-a['f'])/(b['t']-a['t']),2),'stats':p.evaluate('lab.stats')}
def context(browser,url,v=(1280,900),touch=False,offline=False,low_raster=False):
 c=browser.new_context(viewport={'width':v[0],'height':v[1]},screen={'width':v[0],'height':v[1]},device_scale_factor=(.55 if low_raster else (2 if touch else 1)),is_mobile=touch,has_touch=touch,offline=offline)
 p=c.new_page();p.set_default_timeout(15000);err={'consoleErrors':[],'pageErrors':[],'failedRequests':[],'external':[]};p.on('pageerror',lambda x:err['pageErrors'].append(str(x)));p.on('console',lambda x:err['consoleErrors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda x:err['failedRequests'].append({'url':x.url,'failure':x.failure}));p.on('request',lambda x:err['external'].append(x.url) if (x.url.startswith(('http:','https:')) and not x.url.startswith('http://127.0.0.1:')) else None)
 start=time.perf_counter();load(p,url)
 rec={'viewport':p.evaluate('({w:innerWidth,h:innerHeight,dpr:devicePixelRatio,overflow:document.documentElement.scrollWidth-innerWidth})'),'gpu':p.evaluate("""()=>{let gl=document.querySelector('#viewport canvas')?.getContext('webgl2');if(!gl)return null;let ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null}"""),'readyWallMs':round((time.perf_counter()-start)*1000,2),'stats':p.evaluate('lab.stats'),'errorLog':err}
 result.setdefault('contexts',[]).append(rec);flush()
 return c,p,c.new_cdp_session(p),err
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
@contextmanager
def server():
 s=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start()
 try:yield f'http://127.0.0.1:{s.server_port}/index.html'
 finally:s.shutdown();s.server_close()
def terminal_checks(p,mode):
 ids=p.evaluate('[...lab.model.terminals.keys()]');ck(len(ids)==50,'50 terminals expected')
 out=[]
 if p.evaluate('lab.mode')!='exam':actual_click(p,'#examMode')
 actual_click(p,'#terminalPick');labels=p.evaluate("Object.fromEntries([...document.querySelectorAll('.termMenu button[data-term]')].map(b=>[b.dataset.term,[...b.childNodes].find(n=>n.nodeType===3).textContent]))");actual_click(p,'#closeModal');ck(len(labels)==50,'picker labels '+str(len(labels)))
 for group in ['P','K1','K2','B1','B2','B3','M']:
  p.locator('#view').select_option(group)
  p.locator('#viewport canvas').evaluate("e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})")
  # Use declared circuit labels only as an oracle, not to change state.
  for i in [z for z in ids if z.startswith(group+'.')]:
   r=p.evaluate('id=>lab.terminalScreen(id)',i)
   ok=False;shown='';screen=None
   if r and r.get('visible'):
    p.mouse.click(r['x'],r['y']);shown=p.locator('#selected').inner_text();selected=shown.startswith('已选 ')
    # The rendered human-readable selection comes from UI state, not projected geometry.
    # Every terminalLabel is unique; cross-check selected picker mark for one per group.
    if selected:
     screen=next((z for z in ids if shown.startswith('已选 '+labels[z]+'。')),None)
     ok=screen==i
     if i==[z for z in ids if z.startswith(group+'.')][0]:
      actual_click(p,'#terminalPick');marked=p.locator('.termMenu button.sel');mark=marked.get_attribute('data-term') if marked.count()==1 else None;ok=ok and mark==i;actual_click(p,'#closeModal')
    p.keyboard.press('Escape')
   out.append({'id':i,'quality':mode,'projected':r,'uiSelection':shown,'expectedLabel':labels[i],'actualId':screen,'pass':ok})
   (OUT/(name+'-ports-'+mode+'.json')).write_text(json.dumps(out,ensure_ascii=False,indent=2))
 wrong=[r for r in out if not r['pass']]
 ck(not wrong,'pick failures '+str([x['id']+':'+str(x['actualId']) for x in wrong]))
 return {'total':len(out),'passed':len(out)-len(wrong)}
def lessons(p,cdp,ex):
 actual_click(p,'#home')
 a=wire(p,ex)
 states=[];shaft=[]
 def add(label,x):
  if A.suite!='fallback' and x['motor'] and not shaft:
   before=p.evaluate('lab.model.rotor.rotation.x')
   p.wait_for_function('Math.abs(lab.model.rotor.rotation.x-('+repr(before)+'))>0.001',timeout=30000)
   shaft.append({'before':before,'whileMotorRunning':p.evaluate('lab.model.rotor.rotation.x')})
  f=verifyflags(p,x, states[-1]['contacts']['flags'] if states else []);states.append({'action':label,'state':x,'contacts':f})
 idle=get(p);add('接线、未送电',idle);click(p,'#powerBtn');s=get(p);add('送电',s)
 if ex=='delta':ck(s['motor'] and s['direction']==1,s)
 else:
  ck(not s['motor'],s)
  h,u,_=hold(p,0,pressed_callback=lambda q:add('SB1 按住',q));add('SB1 松手',u)
  ck(h['motor'] and h['coils'][0] and h['direction']==(-1 if ex=='reverse' else 1),h)
  ck(u['motor']==(ex=='hold' or 'Interlock' in ex),u)
  if ex=='hold':
   h,u,_=hold(p,1,pressed_callback=lambda q:add('SB2 按住',q));add('SB2 松手',u);ck(not h['motor'] and not u['motor'],u)
  elif 'Interlock' in ex:
   h,u,_=hold(p,2,pressed_callback=lambda q:add('SB3 按住',q));add('SB3 松手',u);ck(not u['motor'],u)
   h,u,_=hold(p,1,pressed_callback=lambda q:add('SB2 按住',q));add('SB2 松手',u)
   ck(h['motor'] and u['motor'] and u['direction']==-1 and not u['coils'][0] and u['coils'][1],u)
   h,u,_=hold(p,2,pressed_callback=lambda q:add('SB3 反向停止按住',q));add('SB3 反向停止松手',u);ck(not u['motor'],u)
 click(p,'#powerBtn');end=get(p);add('断电',end);ck(not end['power'] and not end['motor'],end)
 stationary=p.evaluate('lab.model.rotor.rotation.x');p.wait_for_timeout(200);after=p.evaluate('lab.model.rotor.rotation.x');ck(abs(stationary-after)<1e-10,'stop shaft still rotating');return {'wiring':a,'states':states,'shaftRotation':shaft,'shaftAfterStop':[stationary,after]}
def wired_closeup(b,url):
 c,p,cdp,err=context(b,url,offline=A.route=='offline')
 try:
  p.locator('#quality').select_option('high')
  def task():
   click(p,'#examMode');p.locator('#view').select_option('M')
   p.locator('#viewport canvas').evaluate("e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})")
   for id in ['M.A','M.Z']:
    q=p.evaluate('i=>lab.terminalScreen(i)',id);ck(q['visible'],q);p.mouse.click(q['x'],q['y'])
   n=p.evaluate('lab.sim.wires.map(w=>[w.a,w.b])');ck(len(n)==1 and set(n[0])=={'M.A','M.Z'},n)
   p.wait_for_timeout(500);im=snap(p,cdp,'motor-wire')
   return {'actualEdge':n[0],'screenshot':im,'stats':p.evaluate('lab.stats')}
  test('实际3D电机插孔接入导线的近景',task)
 finally:c.close()
def perf(b,url):
 for v,touch in [((1280,900),False),((412,915),True)]:
  if A.profile!='all' and A.profile!=('touch' if touch else 'desktop'):continue
  c,p,cdp,err=context(b,url,v,touch=touch,offline=A.route=='offline')
  try:
   def task():
    w=wire(p,'delta',touch); rec=[]
    for q in A.quality.split(','):
     p.locator('#quality').select_option(q);p.wait_for_timeout(350)
     idle=sample(p,1000);actual_click(p,'#powerBtn',touch);ck(get(p)['motor'],'motor start')
     p.wait_for_function("lab.stats.frames>"+str(idle['stats']['frames']),timeout=45000)
     motor=sample(p,5000);canvas=p.evaluate("""()=>{const c=document.querySelector('#viewport canvas');return [c.width,c.height,c.clientWidth,c.clientHeight]}""")
     actual_click(p,'#powerBtn',touch);ck(not get(p)['motor'],'motor stop')
     rec.append({'quality':q,'idle':idle,'running':motor,'canvas':canvas})
    return {'wiring':w,'profile':str(v),'measurements':rec}
   test(('touch' if touch else 'desktop')+' 顺序单浏览器画质短窗',task)
  finally:c.close()
def desktop(b,url):
 c,p,cdp,err=context(b,url,offline=A.route=='offline')
 try:
  test('初始化画面、无页面横溢',lambda:({'stats':p.evaluate('lab.stats'),'overflow':p.evaluate('document.documentElement.scrollWidth-innerWidth')} if p.evaluate('document.documentElement.scrollWidth-innerWidth<=1') else (_ for _ in ()).throw(AssertionError('overflow'))))
  def qualities():
   out=[]
   for q in ['smooth','high','ultra']:
    p.locator('#quality').select_option(q);p.wait_for_timeout(150);d=p.evaluate('lab.stats')
    ck(d.get('quality')==q,'quality state mismatch '+str(d));v=p.evaluate("""()=>{const c=document.querySelector('#viewport canvas');return [c.width,c.height,c.clientWidth,c.clientHeight]}""")
    out.append({'quality':q,'canvas':v,'stats':d,'idleSample':sample(p,800)})
   return out
  test('3档画质、状态DPR与空闲绘制',qualities)
  p.locator('#quality').select_option('high')
  test('50端子真实逐孔点击选择，独立UI核对每个ID',lambda:terminal_checks(p,'high'))
  p.locator('#view').select_option('');before=cam(p)
  def movement():
   x,y=center(p,'#viewport canvas');p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+65,y+24,steps=6);p.mouse.up();r=cam(p);p.mouse.wheel(0,-500);p.wait_for_timeout(150);z=cam(p);p.mouse.down(button='right');p.mouse.move(x+22,y+30,steps=4);p.mouse.up(button='right');pan=cam(p);ck(dist(before,r)>.04 and dist(r,z)>.04 and dist(z,pan)>.04,'camera did not move');return {'initial':before,'rotate':r,'zoom':z,'pan':pan}
  test('桌面真实旋转／滚轮缩放／右键平移',movement)
  def connect_remove():
   click(p,'#home');p.locator('#view').select_option('M');p.locator('#viewport canvas').evaluate("e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})")
   for i in ['M.A','M.Z']:
    r=p.evaluate('id=>lab.terminalScreen(id)',i);p.mouse.click(r['x'],r['y'])
   n=p.evaluate('lab.sim.wires.map(w=>[w.a,w.b])');ck(len(n)==1 and set(n[0])=={'M.A','M.Z'},n);click(p,'#undo');ck(p.evaluate('lab.sim.wires.length')==0,'undo failed');return n
  test('真实场景点击成线、撤销',connect_remove)
  def performance():
   w=wire(p,'delta');click(p,'#powerBtn');ck(get(p)['motor'],'motor not running');r=[]
   for q in ['smooth','high','ultra']:
    p.locator('#quality').select_option(q);p.wait_for_timeout(500);r.append({'quality':q,'sample':sample(p,3000)})
   click(p,'#powerBtn');return r
  test('电机运行下三档渲染短窗',performance)
  test('请求及页面异常',lambda:(ck(not err['external'] and not err['pageErrors'] and not err['failedRequests'] and not err['consoleErrors'],err),err)[1])
  flush()
 finally:c.close()
def touch_gesture(cdp,start,end):
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':points(start)})
 for i in range(1,5):
  cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':points([(x+(u-x)*i/4,y+(v-y)*i/4)for (x,y),(u,v)in zip(start,end)])})
 cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
def mobiles(b,url):
 for v,key in [((412,915),'portrait'),((915,412),'landscape')]:
  c,p,cdp,err=context(b,url,v,touch=True,offline=A.route=='offline')
  try:
   def gesture():
    ck(p.evaluate('document.documentElement.scrollWidth-innerWidth')<=1,'overflow');x,y=center(p,'#viewport canvas');bfr=cam(p);touch_gesture(cdp,[(x,y)],[(x+30,y+18)]);r=cam(p);touch_gesture(cdp,[(x-18,y),(x+18,y)],[(x-48,y),(x+48,y)]);z=cam(p);ck(dist(bfr,r)>.015 and dist(r,z)>.015,'touch motion insufficient');return {'before':bfr,'rotate':r,'pinch':z,'stats':p.evaluate('lab.stats')}
   test(key+' 视口及真实触控旋转缩放',gesture)
   test(key+' screenshot',lambda:snap(p,cdp,key))
   if key=='portrait':
    def selfhold():
     w=wire(p,'hold',True);click(p,'#powerBtn',True);h,u,_=hold(p,0,True,cdp);ck(h['motor'] and u['motor'],'start/hold failed');z,a,_=hold(p,1,True,cdp);ck(not z['motor'] and not a['motor'],'stop failed');return {'wiring':w,'held':h,'released':u,'stopHeld':z,'stopReleased':a}
    test(key+' 15次接线对触屏自锁启动/停止',selfhold)
   test(key+' 网络与页面异常',lambda:(ck(not err['external'] and not err['pageErrors'] and not err['failedRequests'] and not err['consoleErrors'],err),err)[1])
  finally:c.close()
def main():
 with server() as u,sync_playwright() as pw:
  url=u if A.route=='source' else (ROOT/'DDL19-Offline.html').as_uri()
  b=pw.chromium.launch(executable_path=CHROME,args=(['--disable-webgl','--no-sandbox'] if A.suite=='fallback' else ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']))
  result['browserVersion']=b.version;result['offlineSHA256']=__import__('hashlib').sha256((ROOT/'DDL19-Offline.html').read_bytes()).hexdigest() if A.route=='offline' else None;result['UTC']=datetime.datetime.now(datetime.timezone.utc).isoformat();flush()
  if A.suite=='desktop':desktop(b,url)
  elif A.suite=='mobile':mobiles(b,url)
  elif A.suite=='perf':perf(b,url)
  elif A.suite=='wire':wired_closeup(b,url)
  elif A.suite=='terminals':
   c,p,cdp,err=context(b,url,offline=A.route=='offline')
   try:
    for q in A.quality.split(','):
     p.locator('#quality').select_option(q);test(q+' 50实际拾取/校对',lambda:terminal_checks(p,q+'-'+A.route))
   finally:c.close()
  else:
   # A true learner may switch from one lesson to the next. Reset via actual course select and confirmation.
   c,p,cdp,err=context(b,url,(1080,765),offline=A.route=='offline',low_raster=True)
   try:
    if A.suite!='fallback':p.locator('#quality').select_option('smooth')
    for ex in (A.only.split(',') if A.only else ['delta','jog','hold','reverse','contactorInterlock','buttonInterlock','doubleInterlock']):
     test(ex+' 从空白接线/送电/按键/断电及18旗标逐状态',lambda:lessons(p,cdp,ex))
   finally:c.close()
  b.close()
 result['summary']={k:sum(1 for x in result['cases'] if x['result']==k) for k in ['PASS','FAIL']};flush()
if __name__=='__main__':main()
