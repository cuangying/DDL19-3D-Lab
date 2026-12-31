#!/usr/bin/env python3
"""Real Chromium/SwiftShader layout measurements. Synthetic viewport policy overrides are explicit.
Run: CHROME=/path/to/chromium python qa/mobile-layout.py before|after [baseline_path]
No writes to R2. Before/after use identical virtual display, pointer, CSS viewport inputs and source route.
"""
from pathlib import Path
import os,json,sys,re,contextlib,threading,http.server,functools,base64,platform,hashlib
from playwright.sync_api import sync_playwright
PROJ=Path(__file__).resolve().parents[1]; OUT=Path(os.environ.get('DDL_LAYOUT_OUT',PROJ/'evidence/mobile-layout')); OUT.mkdir(parents=True,exist_ok=True)
phase=sys.argv[1]; assert phase in ('before','after'); root=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else (PROJ.parent/'ddl19-refinement-R2' if phase=='before' else PROJ)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))); threading.Thread(target=srv.serve_forever,daemon=True).start(); filename=os.environ.get('DDL_LAYOUT_FILE','index.html');url=f'http://127.0.0.1:{srv.server_port}/{filename}'
M="""()=>{const d=document.documentElement,v=window.visualViewport,q=s=>document.querySelector(s),r=s=>{let b=q(s).getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(x=>Math.round(x*100)/100)}, miss=[];for(let [s,keys] of [['.stagebar','.tools button,.tools select'],['.operation','button'],['.worksheet','.actions button,#exercise,.lowerActions button'],['header','button']]){let parent=q(s).getBoundingClientRect();for(let c of q(s).querySelectorAll(keys)){let b=c.getBoundingClientRect();if(b.width>0&&b.height>0&&(b.left<parent.left-1||b.right>parent.right+1||b.top<parent.top-1||b.bottom>parent.bottom+1)) miss.push(c.id||c.textContent)}}return {screen:[screen.width,screen.height],inner:[innerWidth,innerHeight],client:[d.clientWidth,d.clientHeight],visual:v?[v.width,v.height,v.scale,v.offsetLeft,v.offsetTop]:null,dpr:devicePixelRatio,pageWidth:d.scrollWidth,body:r('body'),pointer:matchMedia('(pointer:coarse)').matches,layout:getComputedStyle(q('.workspace')).display,portrait:matchMedia('(orientation:portrait)').matches,stacked:q('.worksheet').getBoundingClientRect().top>=q('.stage').getBoundingClientRect().bottom-1,stage:r('.stage'),work:r('.worksheet'),viewport:r('#viewport'),clipped:miss,meta:q('meta[name=viewport]').content,mode:d.dataset.ddlLayout||null}}"""
def metrics(cdp,w,h,touch=True):
 cdp.send('Emulation.setDeviceMetricsOverride',{'width':w,'height':h,'screenWidth':w,'screenHeight':h,'mobile':touch,'deviceScaleFactor':1,'screenOrientation':{'type':'portraitPrimary' if h>w else 'landscapePrimary','angle':0 if h>w else 90}})
 cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':touch,**({'maxTouchPoints':5} if touch else {})})
results={'phase':phase,'file':filename,'originalFileSHA256':hashlib.sha256((root/filename).read_bytes()).hexdigest(),'host':platform.platform(),'viewportPolicy':'native unless noted; two diagnostic profiles impose viewport meta in intercepted response, simulating an engine choosing a desktop layout width; do not attribute actual Redmi setting from this experiment. No browser UA override. Unmodified controls and artwork.','records':[]}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/ddl19-chromium-npm/chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']);results['browser']=browser.version
 def profile(name,w,h,touch,meta=None,shot=False):
  ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1);p=ctx.new_page();p.set_default_timeout(45000);cdp=ctx.new_cdp_session(p);metrics(cdp,w,h,touch)
  if meta:
   def doc(route):
    res=route.fetch();html=re.sub(r'(<meta name="viewport" content=")[^"]*',lambda a:a[1]+meta,res.text(),count=1);route.fulfill(response=res,body=html)
   p.route('**/'+filename,doc)
  try:
   p.goto(url,wait_until='domcontentloaded',timeout=90000);p.wait_for_function("window.lab && window.lab.stats && window.lab.stats.webgl && window.lab.stats.frames>0",timeout=90000);p.wait_for_timeout(200)
   m=p.evaluate(M);m.update(name=name,policy=meta or 'stock R2 or candidate',inputWidth=w,inputHeight=h);results['records'].append(m)
   if shot:
    fn=f'{phase}-{name}.jpg';(OUT/fn).write_bytes(base64.b64decode(cdp.send('Page.captureScreenshot',{'format':'jpeg','quality':88,'fromSurface':True,'captureBeyondViewport':False})['data']));m['screenshot']=fn
   if phase=='after':
    # The R2 landscape worksheet is vertically scrollable. Exercise an actual reveal before marking a control reachable.
    m['scrollReachable']=[]
    for ident in m['clipped'][:]:
     reached=p.evaluate("""id=>{const e=document.getElementById(id),a=e?.closest('.worksheet');if(!a||!['auto','scroll'].includes(getComputedStyle(a).overflowY)||a.scrollHeight<=a.clientHeight)return false;let old=a.scrollTop;e.scrollIntoView({block:'nearest',inline:'nearest'});let b=e.getBoundingClientRect(),r=a.getBoundingClientRect();a.scrollTop=old;return b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1}""",ident)
     if reached:m['scrollReachable'].append(ident);m['clipped'].remove(ident)
    if name.startswith('wide-'):
     p.locator('#help').click(timeout=12000)
     m['helpFitsRealViewport']=p.evaluate("""()=>{let b=document.querySelector('dialog').getBoundingClientRect(),v=visualViewport;return {ok:b.width>0&&b.x>=v.offsetLeft-1&&b.right<=v.width+v.offsetLeft+1&&b.y>=v.offsetTop-1&&b.bottom<=v.height+v.offsetTop+1,dialog:[b.x,b.y,b.width,b.height],visual:[v.offsetLeft,v.offsetTop,v.width,v.height]}}""")
     p.locator('#closeModal').click(timeout=10000)
    expectedStack=(name in ('wide-fit-393','wide-crop-393','normal-393') or name.startswith('touch') and h>w and w<=850)
    m['checks']={'expectedLayout':m['stacked']==expectedStack,'noPageOverflow':m['pageWidth']<=m['client'][0]+1,'allControlsReachable':not m['clipped'],'stageAndWorksheetFitVisibleWidth':all(m[k][0]>=-1 and m[k][0]+m[k][2]<=m['visual'][0]+1 for k in ['stage','work']),'helpFits':m.get('helpFitsRealViewport',{'ok':True})['ok']}
   print(name, 'layout' ,m['client'], 'visual',m['visual'],'stacked',m['stacked'],'width',m['pageWidth'],'stage',m['stage'],'clip',m['clipped'],flush=True)
  except Exception as e: results['records'].append({'name':name,'error':str(e)});print('ERROR',name,e,flush=True)
  finally: ctx.close();(OUT/f'{phase}-measurements.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 profile('wide-fit-393',393,852,True,'width=980,viewport-fit=cover',True)
 profile('wide-crop-393',393,852,True,'width=980,initial-scale=1,viewport-fit=cover',True)
 profile('normal-393',393,852,True,None,True)
 if phase=='after' and not os.environ.get('DDL_CAPTURE_ONLY'):
  profile('wide-landscape-915',915,412,True,'width=980,initial-scale=1,viewport-fit=cover',True)
  for w,h,t in [(320,700,1),(360,800,1),(412,915,1),(480,900,1),(768,1024,1),(980,1250,1),(1024,768,0),(1440,900,0),(852,393,1),(640,360,1)]:profile(('touch' if t else 'desktop')+f'-{w}x{h}',w,h,bool(t))
 browser.close()
srv.shutdown()
if any('error' in r or not all(r.get('checks',{}).values()) for r in results['records']):sys.exit(1)
