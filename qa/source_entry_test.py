from pathlib import Path
import json,hashlib,os
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1]
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*_): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Q,directory=str(R)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/ddl19-chromium-npm/chromium'),args=['--no-sandbox','--disable-webgl'])
  p=b.new_page(viewport={'width':1440,'height':900});errors=[];requests=[];failed=[]
  p.on('pageerror',lambda e:errors.append(str(e)));p.on('request',lambda r:requests.append(r.url));p.on('requestfailed',lambda r:failed.append(r.url))
  base=f'http://127.0.0.1:{server.server_port}'
  p.goto(base+'/index.html?layout=phone');p.wait_for_function('window.lab&&lab.model.terminals.size===50')
  assert p.evaluate("document.documentElement.dataset.ddlLayout==='phone'")
  assert p.evaluate("getComputedStyle(document.querySelector('.workspace')).flexDirection==='column'")
  assert any('/style.css?v=2.0.1' in x for x in requests) and any('/app.mjs?v=2.0.1' in x for x in requests)
  p.goto(base+'/index.html?layout=auto');p.wait_for_function('window.lab&&lab.model.terminals.size===50')
  assert p.evaluate("getComputedStyle(document.querySelector('.workspace')).display==='grid'")
  assert not errors and not failed and all(r.startswith(base+'/') for r in requests),(errors,failed,requests)
  source={'requests':[x.replace(base,'http://localhost') for x in requests],'failed':failed,'errors':errors,'manualQuery':True,'autoDesktop':True}
  requests.clear()
  p.goto((R/'DDL19-Offline.html').as_uri());p.wait_for_function('window.lab&&lab.model.terminals.size===50');assert not any(r.startswith(('http:','https:')) for r in requests)
  p.locator('#help').click();p.locator('#layoutPhone').click();assert p.evaluate("document.documentElement.dataset.ddlLayout==='phone'")
  p.locator('#layoutAuto').click();assert p.evaluate("getComputedStyle(document.querySelector('.workspace')).display==='grid'")
  assert not errors and not failed
  (R/'qa/source-entry-test.json').write_text(json.dumps({'source':source,'offlineNoHTTP':True,'offlineManualToggle':True,'offlineSHA256':hashlib.sha256((R/'DDL19-Offline.html').read_bytes()).hexdigest(),'browserVersion':b.version,'scope':'actual Chromium, no WebGL fallback to isolate source cache/query and layout preference behavior'},ensure_ascii=False,indent=2),encoding='utf-8')
  print('HTTP versioned assets/source query and offline fallback manual UI PASS')
  b.close()
finally:server.shutdown()
