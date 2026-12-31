#!/usr/bin/env python3
"""True CDP touch, pointer and keyboard input. All model access is read-only. Run after freezing offline HTML."""
from pathlib import Path
import argparse, os, json, base64,time, platform,hashlib,traceback,math,sys,importlib.util
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'evidence/interactions';OUT.mkdir(parents=True,exist_ok=True)
arg=argparse.ArgumentParser();arg.add_argument('--suite',choices=['touch','ports','courses'],default='touch');arg.add_argument('--baseline',action='store_true');A=arg.parse_args();sys.argv=sys.argv[:1]
spec=importlib.util.spec_from_file_location('old_ui',ROOT/'qa/r2-browser-ui.py');u=importlib.util.module_from_spec(spec);spec.loader.exec_module(u)
R=ROOT if not A.baseline else ROOT.parent/'ddl19-refinement-R2'
name=('r2' if A.baseline else 'candidate')+'-'+A.suite;u.OUT=OUT;u.name=name;out=OUT/(name+'.json');src=R/'DDL19-Offline.html';u.A.route='offline'
info={'suite':name,'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'OS':platform.platform(),'ua':'Chromium CDP Android metrics, not Android or Windows hardware','method':'Real browser touchscreen.tap, CDP dispatchTouchEvent and keyboard. Model only read. Native select controls for lesson/view/input setup use Playwright select_option; quality receives keyboard events. All electrical and terminal actions use real input.','cases':[],'errors':[],'externalRequests':[]}
def flush():out.write_text(json.dumps(info,ensure_ascii=False,indent=2))
def case(name,f):
 try:r=f();rec={'name':name,'result':'PASS','evidence':r}
 except Exception:rec={'name':name,'result':'FAIL','error':traceback.format_exc()}
 info['cases'].append(rec);print(rec['result'],name,rec.get('error','')[-400:],flush=True);flush()
ck=u.ck
def select(p,sel,value):p.locator(sel).select_option(value);ck(p.locator(sel).input_value()==value,'UI select value')
def gesture(p,cdp):
 p.locator('#viewport').evaluate("e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})")
 x,y=u.center(p,'#viewport canvas');log=[]
 def cam():return p.evaluate('({p:lab.camera.position.toArray(),q:lab.camera.quaternion.toArray()})')
 b=cam();u.touch_gesture(cdp,[(x,y)],[(x+35,y+22)]);rot=cam()
 ck(math.dist(b['q'],rot['q'])>.01,'rotation quaternion unchanged')
 u.touch_gesture(cdp,[(x-18,y),(x+18,y)],[(x-47,y),(x+47,y)]);pin=cam()
 ck(math.dist(rot['p'],pin['p'])>.025,'pinch did not move camera')
 u.touch_gesture(cdp,[(x-24,y),(x+24,y)],[(x+8,y+15),(x+56,y+15)]);pan=cam()
 ck(math.dist(pin['p'],pan['p'])>.035,'2-finger same-direction translation did not move camera')
 ck(math.dist(pin['q'],pan['q'])<.01,'pan changed orientation')
 return {'before':b,'afterOneFingerRotate':rot,'afterTwoFingerPinch':pin,'afterTwoFingerPan':pan,'wiresAfterGestures':p.evaluate('lab.sim.wires.length')}
def canvas(p):
 return p.evaluate("""()=>{let el=document.querySelector('#viewport'),c=el.querySelector('canvas'),s=document.querySelector('.stage').getBoundingClientRect(),ws=document.querySelector('.worksheet').getBoundingClientRect(),f=document.body.classList.contains('focused');return {focused:f,nativeFullscreen:!!document.fullscreenElement,worksheetVisible:!!ws.width,stack:ws.y>=s.bottom-1,view:[el.clientWidth,el.clientHeight],canvas:[c.clientWidth,c.clientHeight,c.width,c.height],aspect:lab.camera.aspect,cam:lab.camera.position.toArray(),frames:lab.stats.frames,quality:lab.stats.quality,screen:[screen.width,screen.height],client:[document.documentElement.clientWidth,document.documentElement.clientHeight],overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
def checkcanvas(p):
 p.wait_for_function("(()=>{let e=document.querySelector('#viewport');return Math.abs(lab.camera.aspect-e.clientWidth/e.clientHeight)<.002 && e.clientHeight>50})()",timeout=12000)
 b=canvas(p);ck(b['overflow']<=1 and b['canvas'][:2]==b['view'] and min(b['canvas'])>0,b);return b
def metrics(c,w,h):
 c.send('Emulation.setDeviceMetricsOverride',{'width':w,'height':h,'screenWidth':w,'screenHeight':h,'deviceScaleFactor':1,'mobile':True,'screenOrientation':{'type':'portraitPrimary' if h>w else 'landscapePrimary','angle':0 if h>w else 90}})
def rotate_full(p,c):
 a=checkcanvas(p);ck(a['stack'] and a['worksheetVisible'],a)
 u.actual_click(p,'#expand',True);p.wait_for_function("document.body.classList.contains('focused')");b=checkcanvas(p);ck(not b['worksheetVisible'],b)
 metrics(c,873,393);p.wait_for_timeout(180);d=checkcanvas(p)
 u.actual_click(p,'#expand',True);p.wait_for_function("!document.body.classList.contains('focused')");p.wait_for_timeout(150);e=checkcanvas(p);ck(e['worksheetVisible'],e)
 metrics(c,393,873);p.wait_for_timeout(180);f=checkcanvas(p);ck(f['stack'] and f['worksheetVisible'] and f['view']==a['view'],f)
 return {'portrait':a,'appExpanded':b,'rotateWhileExpanded':d,'landscapeExited':e,'restoredPortrait':f,'note':'nativeFullscreen recorded separately from focused class.'}
def browser_zoom(p,c):
 # Pinch over HTML worksheet, not the canvas, to distinguish accessibility page zoom from orbit dolly.
 loc=p.locator('.worksheet');loc.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
 box=loc.bounding_box();x=box['x']+box['width']*.5;y=min(600,max(160,box['y']+90))
 before=p.evaluate("({scale:visualViewport.scale,mode:getComputedStyle(document.querySelector('.workspace')).display,scroll:document.documentElement.scrollWidth})")
 hit=p.evaluate("([x,y])=>!!document.elementFromPoint(x,y)?.closest('.worksheet')",[x,y]);ck(hit,'Pinch origin not in worksheet')
 try:
  u.touch_gesture(c,[(x-40,y),(x+40,y)],[(x-84,y),(x+84,y)])
  p.wait_for_function('visualViewport.scale>'+str(before['scale']*1.15),timeout=7000)
  after=p.evaluate("({scale:visualViewport.scale,scroll:document.documentElement.scrollWidth,layout:getComputedStyle(document.querySelector('.workspace')).display})")
  return {'before':before,'after':after,'pinchOrigin':{'x':x,'y':y}}
 finally:c.send('Emulation.setPageScaleFactor',{'pageScaleFactor':1})
def qualities(p):
 r=[]
 for k,key in [('ultra','End'),('high','ArrowUp'),('smooth','ArrowUp')]:
  loc=p.locator('#quality');loc.focus();p.keyboard.press(key);p.keyboard.press('Tab');p.wait_for_function('lab.stats.quality==='+json.dumps(k));r.append(checkcanvas(p))
 return r
def circuit(p,c,ex):
 w=u.wire(p,ex,True);states=[]
 def observe(action,v):
  flags=u.verifyflags(p,v,[]);states.append({'action':action,'state':v,'geometryContactsMatchingCircuit':len(flags['flags'])})
 observe('wiredOff',u.get(p));u.actual_click(p,'#powerBtn',True);s=u.get(p);observe('power',s);ck(not s['motor'],s)
 h,rel,_=u.hold(p,0,True,c,lambda v:observe('SB1 down',v));observe('SB1 up',rel)
 ck(h['motor'] and h['coils'][0] and rel['motor']==(ex=='hold'),{'h':h,'r':rel})
 if ex=='hold':
  # Capture actual rendered connected lab before stopping.
  p.locator('#viewport').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
  fn=u.snap(p,c,'motor-held')
  h,rel,_=u.hold(p,1,True,c,lambda v:observe('SB2 down',v));observe('SB2 up',rel);ck(not h['motor'] and not rel['motor'],[h,rel])
 u.actual_click(p,'#powerBtn',True);observe('powerOff',u.get(p));return {'wireChecks':w,'states':states}
def touchwire(p):
 u.actual_click(p,'#examMode',True);select(p,'#view','M')
 p.locator('#viewport canvas').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
 for i in ['M.A','M.Z']:
  pt=p.evaluate('i=>lab.terminalScreen(i)',i);ck(pt.get('visible'),pt);p.touchscreen.tap(pt['x'],pt['y'])
 w=p.evaluate('lab.sim.wires.map(w=>[w.a,w.b])');ck(w==[['M.A','M.Z']] or w==[['M.Z','M.A']],w)
 u.actual_click(p,'#undo',True);ck(p.evaluate('lab.sim.wires.length')==0,'undo failed')
 u.actual_click(p,'#guideMode',True);return {'edge':w,'afterUndo':0}
def ports(p):
 # Exact screen ray hits, no direct 'choose'. First tap selects, second same terminal tap clears with ordinary UI.
 ids=p.evaluate('[...lab.model.terminals.keys()]');ck(len(ids)==50,len(ids));u.actual_click(p,'#examMode',True);u.actual_click(p,'#terminalPick',True)
 labels=p.evaluate("Object.fromEntries([...document.querySelectorAll('.termMenu button[data-term]')].map(b=>[b.dataset.term,[...b.childNodes].find(n=>n.nodeType===3).textContent]))");u.actual_click(p,'#closeModal',True)
 ledger=[];fn=OUT/(name+'-detail.json')
 for g in ['P','K1','K2','B1','B2','B3','M']:
  select(p,'#view',g);p.locator('#viewport canvas').evaluate("e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})")
  for i in [z for z in ids if z.startswith(g+'.')]:
   r=p.evaluate('id=>lab.terminalScreen(id)',i);shown='';ok=False
   if r and r.get('visible'):
    p.touchscreen.tap(r['x'],r['y']);shown=p.locator('#selected').inner_text();ok=shown.startswith('已选 '+labels[i]+'。');p.keyboard.press('Escape')
   ledger.append({'id':i,'xy':r,'label':labels[i],'feedback':shown,'ok':ok});fn.write_text(json.dumps(ledger,ensure_ascii=False,indent=2))
 fail=[a['id'] for a in ledger if not a['ok']];ck(not fail,fail);return {'total':len(ledger),'passed':len(ledger),'ledger':fn.name}
def main():
 with sync_playwright() as pw:
  args=['--no-sandbox']+(['--disable-webgl'] if A.suite=='courses' else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  b=pw.chromium.launch(executable_path=u.CHROME,args=args);info['browserVersion']=b.version
  ctx=b.new_context(viewport={'width':393,'height':873},screen={'width':393,'height':873},has_touch=True,is_mobile=True,device_scale_factor=1,offline=True,user_agent='Mozilla/5.0 (Linux; Android 14; Redmi) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36');p=ctx.new_page();p.set_default_timeout(20000);c=ctx.new_cdp_session(p);p.on('pageerror',lambda e:info['errors'].append(str(e)));p.on('request',lambda req:info['externalRequests'].append(req.url) if req.url.startswith(('http:','https:')) else None)
  p.goto(src.as_uri(),wait_until='commit');p.wait_for_function("typeof lab!=='undefined' && document.querySelector('#exercise').options.length===7 && "+("!lab.stats.webgl" if A.suite=='courses' else "lab.stats.webgl && lab.stats.frames>0"),timeout=90000)
  if A.suite!='courses':select(p,'#quality','smooth');p.wait_for_timeout(150);info['initial']=checkcanvas(p)
  if A.suite=='ports':case('50/50 independent touchscreen terminal ray hits',lambda:ports(p))
  elif A.suite=='courses':
   # Full real UI wiring for all seven tasks; independent software 2D fallback route. 3D is tested in the separate touch suite.
   u.A.suite='fallback'
   for ex in ['delta','jog','hold','reverse','contactorInterlock','buttonInterlock','doubleInterlock']:
    case(ex+' via UI and all 18 contact geometries; motor logic in fallback',lambda: u.lessons(p,c,ex))
  else:
   case('native touch rotate/pinch/two-finger pan',lambda:gesture(p,c))
   case('app focus expand, landscape reflow, exit, portrait restore',lambda:rotate_full(p,c))
   case('outside canvas: browser accessibility pinch zoom',lambda:browser_zoom(p,c))
   case('all three quality tiers through keyboard-bound native select',lambda:qualities(p))
   case('3D tap two endpoints to add wire, undo via tap',lambda:touchwire(p))
   case('jog from empty circuit via real touch; hold and release',lambda:circuit(p,c,'jog'))
   case('self-lock from empty circuit via real touch; start/release/stop',lambda:circuit(p,c,'hold'))
  case('offline operation without external requests or uncaught page errors',lambda:(ck(not info['errors'] and not info['externalRequests'],info['errors']+info['externalRequests']),{'requests':info['externalRequests'],'uncaught':info['errors']})[1]);ctx.close();b.close()
 info['summary']={k:sum(a['result']==k for a in info['cases']) for k in ['PASS','FAIL']};flush()
if __name__=='__main__':main()
