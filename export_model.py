"""Optional internal/local Chromium GLB export via the provided page."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
import argparse,struct,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
p=argparse.ArgumentParser();p.add_argument('--chromium',required=True);a=p.parse_args()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=a.chromium,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=browser.new_page(accept_downloads=True)
  page.goto(f'http://127.0.0.1:{server.server_port}/EXPORT_MODEL.html')
  page.wait_for_function('typeof window.doExport==="function"')
  with page.expect_download(timeout=90000) as dl:page.click('#export')
  dest=root/'DDL19-Lab.glb';dl.value.save_as(str(dest));browser.close()
 data=dest.read_bytes();magic,v,n=struct.unpack_from('<4sII',data)
 assert magic==b'glTF' and v==2 and n==len(data)
 size,kind=struct.unpack_from('<I4s',data,12);assert kind==b'JSON'
 obj=json.loads(data[20:20+size]);assert len(obj['meshes'])>0
 print('GLB VALID',len(data),'bytes',len(obj.get('nodes',[])),'nodes',len(obj['meshes']),'meshes',len(obj.get('materials',[])),'materials',len(obj.get('images',[])),'images')
finally:server.shutdown()
