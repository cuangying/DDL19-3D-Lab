#!/usr/bin/env python3
"""Seven live 3D canvas captures, frozen framing. No model or simulation edits."""
from pathlib import Path
from contextlib import contextmanager
from functools import partial
from datetime import datetime,timezone
import json,sys,threading,http.server,time,os,hashlib,base64,platform
from playwright.sync_api import sync_playwright
PROJECT=Path(__file__).resolve().parent.parent
BASE=PROJECT.parent/'ddl19-refinement-20261230'
OUT=PROJECT/'evidence/browser'
CHROME=os.environ.get("CHROME","/tmp/ddl19-chromium-npm/chromium")
VIEWS={
 '01-overall':([0,1.64,.65], [.105,.21,1],12.5),
 '02-ddl19':([.30,1.79,.12],[.035,.025,1],6.9),
 '03-ddl19a':([3.85,1.79,.12],[.035,.025,1],6.9),
 '04-contactor':([.30,2.766,.15],[.27,.10,1],1.63),
 '05-jack':([-1.20,2.856,.06],[-.25,.17,1],.78),
 '06-button':([-1.17,.105,.13],[-.18,.28,1],1.55),
 '07-motor':([2.93,.43,1.55], [.65,.95,1.08],4.05),
 '08-power':([-3.55,1.94,.10],[.085,.035,1],5.88),
 '09-ddl19a-oblique':([3.90,1.79,.12],[.90,.03,1],6.55),
}
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self, *_): pass
@contextmanager
def server(root):
 s=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
 threading.Thread(target=s.serve_forever,daemon=True).start()
 try:yield f'http://127.0.0.1:{s.server_port}/index.html'
 finally:s.shutdown();s.server_close()
def settle(p):
 p.wait_for_function("typeof lab!='undefined' && lab.stats.webgl && lab.stats.frames>0",timeout=90000)
def cap(p,cdp,out):
 png=cdp.send('Page.captureScreenshot',{'format':'png','fromSurface':True,'captureBeyondViewport':False,'clip':{'x':float(p.locator('#viewport canvas').bounding_box()['x']),'y':float(p.locator('#viewport canvas').bounding_box()['y']),'width':1024,'height':576,'scale':1}})['data']
 b=base64.b64decode(png);out.write_bytes(b);return hashlib.sha256(b).hexdigest()
def waitframe(p,before):
 p.wait_for_function(f'lab.stats.frames>{before}',timeout=60000)
 p.wait_for_timeout(140)
def main():
 mode=sys.argv[1] if len(sys.argv)>1 else 'r1'
 root=BASE if mode=='r1' else PROJECT
 out=OUT/mode;out.mkdir(parents=True,exist_ok=True)
 result={'phase':mode,'UTC':datetime.now(timezone.utc).isoformat(),'platform':platform.platform(),'offlineSHA256':hashlib.sha256((root/'DDL19-Offline.html').read_bytes()).hexdigest(),'notes':'Live browser render captured using CDP, fixed canvas CSS 1024×576, DPR 1, full page viewport 1360×1080. Other DOM hidden only to isolate canvas for camera comparisons. Software render (SwiftShader). No product files changed. No physical calibration implied.','views':{}}
 with server(root) as url, sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=CHROME,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
  result['browserVersion']=browser.version
  c=browser.new_context(viewport={'width':1360,'height':1080},device_scale_factor=1,offline=True)
  p=c.new_page();p.set_default_timeout(60000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto((root/'DDL19-Offline.html').as_uri(),wait_until='commit',timeout=90000);settle(p)
  p.locator('#examMode').click()
  if p.locator('#quality').count():
   p.locator('#quality').select_option(os.environ.get('DDL_QUALITY','high'))
  p.add_style_tag(content="""#viewport{position:fixed!important;left:0!important;top:0!important;width:1024px!important;height:576px!important;min-height:0!important;max-height:none!important;z-index:2147483000!important;visibility:visible!important;box-sizing:content-box!important;overflow:hidden!important;border:0!important;border-radius:0!important;margin:0!important;padding:0!important}
  #viewport>*:not(canvas){display:none!important}
  #viewport canvas{width:1024px!important;height:576px!important;display:block!important;margin:0!important}
  body{margin:0!important}""")
  p.wait_for_timeout(500);p.evaluate("window.scrollTo(0,0)")
  # Turn off guide geometry by opening exam without existing wires, preserving the actual released state.
  p.wait_for_timeout(150);cdp=c.new_cdp_session(p)
  result['gpu']=p.evaluate("""()=>{const gl=document.querySelector('#viewport canvas').getContext('webgl2');const e=gl.getExtension('WEBGL_debug_renderer_info');return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):null}""")
  saved=json.loads((BASE/'evidence/browser/candidate/cameras.json').read_text())
  if mode=='r2':saved.update(json.loads((OUT/'r1/cameras.json').read_text()))
  if len(sys.argv)>2 and (out/'captures.json').exists():result['views']=json.loads((out/'captures.json').read_text())['views']
  for name,(target,direction,distance) in VIEWS.items():
   if len(sys.argv)>2 and sys.argv[2]!=name:continue
   before=p.evaluate('lab.stats.frames')
   view=saved[name];p.evaluate("""v=>{const c=lab.camera;c.position.fromArray(v.position);c.quaternion.fromArray(v.quaternion);c.fov=v.fov;c.near=v.near;c.far=v.far;c.aspect=v.aspect;c.updateProjectionMatrix();c.updateMatrixWorld();lab.refresh()}""",view)
   waitframe(p,before)
   bbox=p.locator('#viewport canvas').bounding_box()
   assert [bbox['width'],bbox['height']]==[1024,576],bbox
   actual=p.evaluate('({position:lab.camera.position.toArray(),quaternion:lab.camera.quaternion.toArray(),fov:lab.camera.fov,aspect:lab.camera.aspect})')
   assert sum((a-b)**2 for a,b in zip(actual['position'],view['position']))<1e-16,(actual,view)
   assert sum((a-b)**2 for a,b in zip(actual['quaternion'],view['quaternion']))<1e-16,(actual,view)
   rec={'camera':view,'actualCamera':actual,'canvas':bbox,'stats':p.evaluate('lab.stats')}
   # No synthetic mesh state or offscreen render: this is the current live browser compositor.
   rec['sha256']=cap(p,cdp,out/(name+'.png'))
   result['views'][name]=rec
   (out/'cameras.json').write_text(json.dumps(saved,ensure_ascii=False,indent=2))
   (out/'captures.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
   print(name,rec['stats'],flush=True)
  if (len(sys.argv)==2 or sys.argv[2] in ('wire','10-wire-motor','11-wire-jack')) and (mode=='r1' or all(key in saved for key in ['10-wire-motor','11-wire-jack'])):
   # Real UI raycast picks, even while the isolated measurement canvas is displayed.
   before=p.evaluate('lab.stats.frames');p.evaluate("lab.fit('M')");waitframe(p,before)
   for tid in ['M.A','M.Z']:
    r=p.evaluate('id=>lab.terminalScreen(id)',tid);assert r and r['visible'],r
    p.mouse.click(r['x'],r['y'])
   wires=p.evaluate('lab.sim.wires.map(w=>[w.a,w.b])')
   assert len(wires)==1 and set(wires[0])=={'M.A','M.Z'},wires
   for key,ds in [('10-wire-motor',4.05),('11-wire-jack',1.45)]:
    before=p.evaluate('lab.stats.frames')
    if mode=='r1':
     view=p.evaluate("""([key,d])=>{let cam=lab.camera;let a=lab.model.terminals.get('M.A').position.clone(),b=lab.model.terminals.get('M.Z').position.clone();let t=key==='10-wire-motor'?new cam.position.constructor(2.93,.43,1.55):a.add(b).multiplyScalar(.5);cam.position.set(.65,.95,1.08).normalize().multiplyScalar(d).add(t);cam.lookAt(t);cam.updateMatrixWorld();cam.updateProjectionMatrix();lab.refresh();return {position:cam.position.toArray(),quaternion:cam.quaternion.toArray(),fov:cam.fov,near:cam.near,far:cam.far,aspect:cam.aspect,target:t.toArray()}}""",[key,ds]);saved[key]=view
    else:
     view=saved[key];p.evaluate("""v=>{const c=lab.camera;c.position.fromArray(v.position);c.quaternion.fromArray(v.quaternion);c.updateProjectionMatrix();c.updateMatrixWorld();lab.refresh()}""",view)
    waitframe(p,before)
    actual=p.evaluate('({position:lab.camera.position.toArray(),quaternion:lab.camera.quaternion.toArray(),fov:lab.camera.fov,aspect:lab.camera.aspect})')
    assert sum((a-b)**2 for a,b in zip(actual['position'],view['position']))<1e-16
    assert sum((a-b)**2 for a,b in zip(actual['quaternion'],view['quaternion']))<1e-16
    rec={'camera':view,'actualCamera':actual,'actualWires':wires,'canvas':p.locator('#viewport canvas').bounding_box(),'stats':p.evaluate('lab.stats'),'sha256':cap(p,cdp,out/(key+'.png'))}
    result['views'][key]=rec
    (out/'cameras.json').write_text(json.dumps(saved,ensure_ascii=False,indent=2))
    (out/'captures.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print(key,rec['stats'],flush=True)
  result['pageErrors']=errors
  (out/'captures.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
  c.close();browser.close()
if __name__=='__main__':main()
