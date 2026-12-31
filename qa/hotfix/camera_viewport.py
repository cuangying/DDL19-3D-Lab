#!/usr/bin/env python3
"""Run with --url pointing to exact HTTP source or file:// offline; read-only app probes.
Playwright Chromium browser; no synthetic circuit or camera assignment. DOM style injection
only reproduces a containing element resizing without a window.resize (old WebView fallback)."""
import json, math, os, platform, sys, time
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlparse, unquote
from urllib.request import url2pathname
import hashlib
from playwright.sync_api import sync_playwright
args=ArgumentParser();args.add_argument('--url',required=True);args.add_argument('--out',required=True);args.add_argument('--chrome',default=os.getenv('CHROME','chromium'));args.add_argument('--baseline',action='store_true');a=args.parse_args()
report={'version':'R2' if a.baseline else 'V2.0.1','platform':platform.platform(),'scope':'Chromium (Playwright), software WebGL + Android-sized touch emulation; not a device test','cases':[]}
if a.url.startswith('file:'):
 report['offlineSha256']=hashlib.sha256(Path(url2pathname(unquote(urlparse(a.url).path))).read_bytes()).hexdigest()
def save():
 Path(a.out).parent.mkdir(parents=True,exist_ok=True)
 Path(a.out).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
def record(name,ok,details):
 report['cases'].append({'name':name,'status':'PASS' if ok else 'FAIL','details':details});save();print(name,report['cases'][-1]['status'],flush=True)
read="""()=>{const c=lab.camera,v=document.getElementById('viewport'),s=lab.stats,p=c.position,t=c.getWorldDirection(p.clone()),r=s.pixelRatio,x=p.clone().set(0,1.66,.62);const w=v.clientWidth,h=v.clientHeight,dist=1.04*Math.max(5.4/(2*Math.tan(c.fov*Math.PI/360)),11.5/(c.aspect*2*Math.tan(c.fov*Math.PI/360)))+.85;return {w,h,aspect:c.aspect,buffer:s.drawingBuffer,dpr:r,dir:t.toArray(),pos:p.toArray(),zoomFraction:p.distanceTo(x)/dist,focused:document.body.classList.contains('focused'),fullscreen:!!document.fullscreenElement,inner:innerWidth,visual:visualViewport?.scale,scrollX};}"""
def sample(p):return p.evaluate(read)
def matched(s):return math.isclose(s['aspect'],s['w']/s['h'],rel_tol=1e-6) and all(abs(v-d*s['dpr'])<=1.01 for v,d in zip(s['buffer'],(s['w'],s['h'])))
def rotate(p):
 b=p.locator('#viewport canvas').bounding_box();x=b['x']+b['width']*.51;y=b['y']+b['height']*.51
 p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+42,y+14,steps=8);p.mouse.up();p.mouse.wheel(0,-93);p.wait_for_timeout(130)
def boot(p):
 p.goto(a.url,wait_until='commit',timeout=120000);p.wait_for_function('window.lab?.stats?.webgl && lab.stats.frames > 0',timeout=120000)
def viewchange(p,w,h):
 p.set_viewport_size({'width':w,'height':h})
 # Wait on actual output rather than treating a busy software GPU as a resize failure.
 p.wait_for_function('''()=>{const v=document.getElementById('viewport'),s=lab.stats;
 return Math.abs(lab.camera.aspect-v.clientWidth/v.clientHeight)<1e-6 &&
 Math.abs(s.drawingBuffer[0]-v.clientWidth*s.pixelRatio)<1.01 &&
 Math.abs(s.drawingBuffer[1]-v.clientHeight*s.pixelRatio)<1.01}''',timeout=20000,polling=100)
 p.wait_for_timeout(180)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);report['browser']=b.version
  ctx=b.new_context(viewport={'width':393,'height':820},is_mobile=True,has_touch=True,device_scale_factor=1.5)
  p=ctx.new_page();p.set_default_timeout(40000);boot(p)
  neutral=sample(p);record('portrait: camera and drawing buffer match viewport',matched(neutral),neutral)
  rotate(p);before=sample(p)
  record('real drag / wheel changed R2 camera',math.dist(neutral['dir'],before['dir'])>.05 and abs(neutral['zoomFraction']-before['zoomFraction'])>.01,{'initial':neutral,'afterInput':before})
  viewchange(p,820,393);after=sample(p)
  record('rotate window: aspect/buffer update',matched(after),after)
  record('rotate window: preserve orbit and relative zoom',math.dist(before['dir'],after['dir'])<.001 and abs(before['zoomFraction']-after['zoomFraction'])<.003,{'before':before,'after':after})
  p.locator('#expand').click();p.wait_for_timeout(350);entered=sample(p);p.locator('#expand').click();p.wait_for_timeout(350);exited=sample(p)
  record('app focus: enter/exit matches parent and retains view',entered['focused'] and not exited['focused'] and all(matched(s) and math.dist(s['dir'],after['dir'])<.001 for s in (entered,exited)),{'open':entered,'close':exited})
  viewchange(p,393,820);before=sample(p);cdp=ctx.new_cdp_session(p);cdp.send('Emulation.setPageScaleFactor',{'pageScaleFactor':1.5});p.wait_for_timeout(450);pinch=sample(p)
  cdp.send('Emulation.setPageScaleFactor',{'pageScaleFactor':1});p.wait_for_timeout(450);back=sample(p)
  record('accessibility zoom (CDP scale): no second camera zoom or CSS-size distortion',pinch['visual']>1.2 and matched(pinch) and matched(back) and math.dist(before['pos'],pinch['pos'])<.001 and math.dist(pinch['pos'],back['pos'])<.001,{'before':before,'pinch':pinch,'release':back})
  # Prove that a panned centre is preserved independently of the orbit.
  p.locator('#home').click();p.wait_for_timeout(130);home=sample(p)
  def fit_dist(s):
   return 1.04*max(5.4,11.5/s['aspect'])/(2*math.tan(math.radians(18)))+.85
  def inferred_target(s):return [v+q*fit_dist(s) for v,q in zip(s['pos'],s['dir'])]
  bounds=p.locator('#viewport canvas').bounding_box();x=bounds['x']+.55*bounds['width'];y=bounds['y']+.5*bounds['height']
  p.mouse.move(x,y);p.mouse.down(button='right');p.mouse.move(x+36,y-13,steps=5);p.mouse.up(button='right');p.wait_for_timeout(200);pan=sample(p)
  viewchange(p,820,393);pan_after=sample(p)
  record('pan: real secondary-button drag and viewport change preserve target',math.dist(inferred_target(home),inferred_target(pan))>.005 and math.dist(inferred_target(pan),inferred_target(pan_after))<.005,{'homeTarget':inferred_target(home),'pannedTarget':inferred_target(pan),'resizedTarget':inferred_target(pan_after)})
  # Test standard Fullscreen API under a real user activation. This is a test
  # harness button only, not a claim that R2 natively implements OS fullscreen.
  p.evaluate("""()=>{const b=document.createElement('button');b.id='qa-fs';b.textContent='QA Fullscreen API';Object.assign(b.style,{position:'fixed',top:'4px',left:'4px',zIndex:100000});b.onclick=()=>document.documentElement.requestFullscreen();document.body.append(b)}""")
  p.locator('#qa-fs').click();p.wait_for_timeout(400);fs=sample(p)
  if fs['fullscreen']:
   p.evaluate('document.exitFullscreen()');p.wait_for_timeout(400);ex=sample(p)
   record('standard fullscreen lifecycle (test harness)',not ex['fullscreen'] and matched(fs) and matched(ex),{'in':fs,'out':ex})
  else:
   report['cases'].append({'name':'standard fullscreen lifecycle (test harness)','status':'NOT TESTED','details':'Headless host declined requestFullscreen'});save()
  ctx.close()
  ctx=b.new_context(viewport={'width':393,'height':820},is_mobile=True,has_touch=True,device_scale_factor=1)
  ctx.add_init_script("Object.defineProperty(window,'ResizeObserver',{value:undefined, configurable:true})")
  p=ctx.new_page();boot(p);start=sample(p)
  p.evaluate("document.getElementById('viewport').style.setProperty('height','210px','important')")
  p.wait_for_timeout(1100);changed=sample(p)
  record('resize fallback without ResizeObserver: containing box, no window.resize',start['h']!=changed['h'] and changed['h']==210 and matched(changed),{'before':start,'after':changed})
  # Uniform CSS zoom emulates host width compensation. Verify guide label local
  # px and raycasting separately; model and camera are read-only throughout.
  p.evaluate("Object.assign(document.getElementById('viewport').style,{zoom:'1.6',width:'60%'})")
  p.evaluate("document.getElementById('view').addEventListener('change',()=>{window.qaViewFrameAtPreset=lab.stats.frames},{once:true})")
  p.locator('#view').select_option('M')
  # The projection changes immediately but sprites/DOM labels update on render.
  # A fixed sleep can read the old preset on a saturated software GPU.
  p.wait_for_function('Number.isFinite(window.qaViewFrameAtPreset) && lab.stats.frames > window.qaViewFrameAtPreset',polling=100,timeout=30000)
  scale_result=p.evaluate("""()=>{const v=document.getElementById('viewport'),r=v.getBoundingClientRect(),w=v.clientWidth,h=v.clientHeight,step=lab.sim.exercise.steps[0],pin=document.getElementById('pinA'),point=lab.terminalScreen(step.a),mat=new DOMMatrix(getComputedStyle(pin).transform),s=lab.scene.children.filter(x=>x.isSprite&&x.visible).find(x=>x.position.distanceTo(lab.model.terminals.get(step.a).position)<1e-5),clamp=(n,a,b)=>Math.round(Math.max(a,Math.min(b,n))),px=clamp((point.x-r.left)*w/r.width+9,2,w-46),py=clamp((point.y-r.top)*h/r.height-24,2,h-20);return {id:step.a,x:point.x,y:point.y,visible:point.visible,labelStyle:getComputedStyle(pin).display,expected:[px,py],actual:[mat.e,mat.f],zoom:[r.width/w,r.height/h],ringLocalPixels:s?s.scale.x / (2*s.position.distanceTo(lab.camera.position)*Math.tan(lab.camera.fov*Math.PI/360))*h:null}}""")
  record('scaled host: projected hint label and ring in local coordinates',scale_result['visible'] and scale_result['labelStyle']!='none' and math.dist(scale_result['expected'],scale_result['actual'])<=1 and scale_result['ringLocalPixels'] is not None and abs(scale_result['ringLocalPixels']-28)<.01,scale_result)
  p.locator('#viewport canvas').scroll_into_view_if_needed();p.wait_for_timeout(200)
  def tap_guided_endpoint(key):
   coord=p.evaluate("key=>{const id=lab.sim.exercise.steps[0][key];return {...lab.terminalScreen(id),id}}",key)
   p.touchscreen.tap(coord['x'],coord['y']);p.wait_for_timeout(180);return coord
  aa=tap_guided_endpoint('a');bb=tap_guided_endpoint('b')
  wires=p.evaluate("lab.sim.wires.map(w=>({a:w.a,b:w.b}))")
  record('scaled host: two real taps connect both projected jacks',len(wires)==1 and {wires[0]['a'],wires[0]['b']}=={aa['id'],bb['id']},{'a':aa,'b':bb,'wired':wires})
  ctx.close();b.close()
except Exception as e:
 import traceback
 report['error']=traceback.format_exc();save();raise
if not a.baseline and any(c['status']=='FAIL' for c in report['cases']):sys.exit(1)
