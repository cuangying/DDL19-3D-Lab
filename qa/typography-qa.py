"""Standalone R2 typography-only comparison of R1 model & replacement in live source browser.
Isolated local temporary checkout, same geometry/camera. This does NOT alter production R2.
"""
from pathlib import Path
from functools import partial
from contextlib import contextmanager
import hashlib,sys,os,json,http.server,threading,shutil,tempfile,subprocess,time
from playwright.sync_api import sync_playwright
project=Path(__file__).resolve().parent.parent
frozen=project.parent/'ddl19-refinement-20261230'
evidence=project/'evidence'/'typography-only'
evidence.mkdir(exist_ok=True,parents=True)
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
@contextmanager
def serve(root):
 h=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Q,directory=str(root)));threading.Thread(target=h.serve_forever,daemon=True).start()
 try:yield f'http://127.0.0.1:{h.server_port}'
 finally:h.shutdown();h.server_close()
views={'ddl19':([.30,1.79,.12],[.035,.025,1],4.3),'power':([-3.55,1.94,.10],[.085,.035,1],4.4),'ddl19a':([3.85,1.79,.12],[.035,.025,1],4.8),'motor':([2.93,.43,1.55],[.35,.7,1],3.35)}
brows=os.environ.get('CHROME','/tmp/ddl19-chromium-npm/chromium')
result={}
final_only=os.environ.get('TYPE_FINAL_ONLY')=='1'
if final_only: evidence=evidence/'final-label-positions';evidence.mkdir(exist_ok=True,parents=True)
routes=('after',) if final_only else ('before','after')
if final_only: views={k:v for k,v in views.items() if k in ('motor','power')}
no_webgl=os.environ.get('TYPE_NO_WEBGL')=='1'
with tempfile.TemporaryDirectory(prefix='ddl-r2-print-',dir='/tmp') as d, sync_playwright() as pw:
 d=Path(d)
 for route in routes:
  root=d/route;root.mkdir()
  for file in frozen.iterdir():
   if file.suffix in ('.mjs','.css') or file.name=='index.html':shutil.copy2(file,root/file.name)
  shutil.copytree(frozen/'vendor',root/'vendor')
  if route=='after':subprocess.run([sys.executable,str(project/'qa'/'apply_typography.py'),str(root/'model.mjs')],check=True)
 browser=pw.chromium.launch(executable_path=brows,headless=True,args=['--disable-webgl','--no-sandbox'] if no_webgl else ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
 result['browser']='Linux Chromium '+browser.version+(' / no-WebGL; actual CanvasTexture and anchor readback' if no_webgl else ' / software WebGL; actual local HTTP page, test copy, matched geometry and camera')
 with serve(d) as url:
  for route in routes:
   context=browser.new_context(viewport={'width':1100,'height':720},device_scale_factor=1)
   page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(url+'/'+route+'/index.html',wait_until='load',timeout=90000)
   page.wait_for_function('window.lab?.stats.terminals===50' if no_webgl else 'window.lab?.stats.frames>0',timeout=90000)
   page.locator('#examMode').click()
   page.locator('#quality').select_option('high')
   page.add_style_tag(content='#viewport{position:fixed!important;left:0!important;top:0!important;width:1024px!important;height:576px!important;min-height:0!important;max-height:none!important;z-index:2147483000!important;visibility:visible!important;box-sizing:content-box!important;overflow:hidden!important;border:0!important;border-radius:0!important;margin:0!important;padding:0!important}#viewport>*:not(canvas){display:none!important}#viewport canvas{width:1024px!important;height:576px!important;display:block!important;margin:0!important}body{margin:0!important}')
   page.wait_for_timeout(350)
   data=page.evaluate("""()=>{const texts=[],anchors=[],stats={};lab.model.root.traverse(o=>{const t=o.material?.map; if(!t||!t.image?.toDataURL)return; const i=t.image;const png=i.toDataURL('image/png');texts.push({name:o.name,width:i.width,height:i.height,anisotropy:t.anisotropy,pngBytes:(png.length-png.indexOf(',')-1)*.75-(png.endsWith('==')?2:png.endsWith('=')?1:0)});});for(const [k,v] of lab.model.terminals)anchors.push([k,v.position.toArray()]);return {textures:texts,pixels:texts.reduce((s,x)=>s+x.width*x.height,0),pngBytes:texts.reduce((s,x)=>s+x.pngBytes,0),anchors,flags:lab.model.root.getObjectsByProperty('name','仿真分合指示').length}}""")
   data['errors']=errors;data['views']={};result[route]=data
   print(route, {k:data[k] for k in ('pixels','pngBytes','flags')},flush=True)
   for name,view in (() if no_webgl else views.items()):
    f=page.evaluate('lab.stats.frames')
    page.evaluate("""([target,direction,distance])=>{const cam=lab.camera;cam.position.set(...direction).normalize().multiplyScalar(distance).add(new cam.position.constructor(...target));cam.lookAt(...target);cam.updateMatrixWorld();cam.updateProjectionMatrix();lab.refresh()}""",view)
    page.wait_for_function(f'lab.stats.frames>{f}',timeout=60000)
    page.wait_for_timeout(200)
    page.locator('#viewport canvas').screenshot(path=str(evidence/(route+'-'+name+'.png')),timeout=60000)
    camera=page.evaluate('({position:lab.camera.position.toArray(),quaternion:lab.camera.quaternion.toArray(),aspect:lab.camera.aspect})')
    data['views'][name]=camera
   print(route,'all captures done',flush=True)
   context.close()
 browser.close()
b=result['after'];assert len(b['anchors'])==50 and b['flags']==18 and not b['errors']
if not final_only:
 a=result['before'];assert a['anchors']==b['anchors'] and a['flags']==b['flags'] and a['views']==b['views'] and not a['errors']
result['note']=('50 anchors, 18 contact flags; final label-position isolated captures only.' if final_only else 'Exact 50 anchors and 18 contact visual flags preserved; R1+print isolated copy, not merged R2.')+(' 3D disabled; no 3D screenshot assertions.' if no_webgl else ' Matched camera captures.')
(evidence/('typography-textures.json' if no_webgl else 'typography-results.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
