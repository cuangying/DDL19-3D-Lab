"""Actual Chromium render; only camera changes and visible UI quality selection."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import os,json,base64,hashlib
root=Path(__file__).resolve().parents[2];out=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));Thread(target=srv.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/ddl19-chromium-npm/chromium'),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  q=browser.new_page(viewport={'width':1360,'height':950},device_scale_factor=1)
  errors=[];q.on('pageerror',lambda e:errors.append(str(e)));q.goto('http://127.0.0.1:%d/index.html'%srv.server_port);q.wait_for_function('window.lab&&lab.stats.frames>0&&lab.stats.webgl',timeout=90000)
  q.locator('#examMode').click();q.locator('#quality').select_option('high')
  q.add_style_tag(content='#viewport{position:fixed!important;left:0!important;top:0!important;width:1024px!important;height:576px!important;min-height:0!important;max-height:none!important;z-index:2147483000!important;visibility:visible!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;overflow:hidden!important} #viewport>*:not(canvas){display:none!important} #viewport canvas{width:1024px!important;height:576px!important;display:block!important}')
  cdp=q.context.new_cdp_session(q)
  result={'sourceSHA':hashlib.sha256((root/'model.mjs').read_bytes()).hexdigest(),'browser':browser.version,'views':{},'errors':errors}
  def view(name,t,d,dist,quality):
   before=q.evaluate('lab.stats.frames');q.locator('#quality').select_option(quality)
   q.evaluate("""([t,d,dist])=>{const cam=lab.camera,target=cam.position.clone().set(...t),dir=cam.position.clone().set(...d).normalize();cam.position.copy(target).addScaledVector(dir,dist);cam.lookAt(target);cam.updateMatrixWorld();lab.refresh()}""",[t,d,dist])
   q.wait_for_function('x=>lab.stats.frames>x',arg=before,timeout=90000);q.wait_for_timeout(180)
   clip=q.locator('#viewport canvas').bounding_box();clip['scale']=1
   data=base64.b64decode(cdp.send('Page.captureScreenshot',{'format':'png','fromSurface':True,'clip':clip})['data'])
   (out/(name+'.png')).write_bytes(data)
   result['views'][name]={'stats':q.evaluate('lab.stats'),'imageSHA':hashlib.sha256(data).hexdigest()}
   print(name,result['views'][name]['stats'],flush=True)
  view('KM1-high',[.30,2.766,.175],[.28,.10,1],1.43,'high')
  view('jack-high',[-1.20,2.856,.07],[-.25,.17,1],.73,'high')
  view('jack-smooth',[-1.20,2.856,.07],[-.25,.17,1],.73,'smooth')
  view('KM3-FR-KT',[3.85,1.79,.12],[.9,.03,1],6.55,'high')
  (out/'live-render.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));browser.close()
finally:srv.shutdown()
