#!/usr/bin/env python3
"""Offline real DOM/canvas pointer check. Read model coordinates but NEVER set selection or run electrical operations through JS.
python qa/mobile-port-picking.py path/to/DDL19-Offline.html output-directory --chrome /path/to/chromium [--profile mouse|touch] [--q smooth,high,ultra]
"""
import argparse, datetime, hashlib, json, os, platform
from pathlib import Path
from playwright.sync_api import sync_playwright
a=argparse.ArgumentParser();a.add_argument('html',type=Path);a.add_argument('output',type=Path);a.add_argument('--chrome');a.add_argument('--profile',choices=['mouse','touch'],default='mouse');a.add_argument('--q',default='smooth,high,ultra');a=a.parse_args()
file=a.html.resolve();dst=a.output;dst.mkdir(exist_ok=True,parents=True)
dig=lambda:hashlib.sha256(file.read_bytes()).hexdigest()
touch=a.profile=='touch'; init=dig();sizes={'width':393 if touch else 1280,'height':852 if touch else 900}
r={'method':'real CDP mouse/touch events; actual per-terminal 3D pointer picking. Read-only projection lab.terminalScreen used to find coordinates. Validates distinct visible human labels. File route offline and network blocked. No real device claims.','startedUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'platform':platform.platform(),'profile':a.profile,'htmlSha256':init,'viewport':sizes,'qualities':{},'errors':[],'externalRequests':[]}
out=dst/('3d-port-picking-'+a.profile+'.json')
def save():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
def tap_xy(p,x,y):
 if touch:p.touchscreen.tap(x,y)
 else:p.mouse.click(x,y)
def button(p,sel):
 e=p.locator(sel);e.scroll_into_view_if_needed()
 if touch:e.tap()
 else:e.click()
try:
 with sync_playwright() as pl:
  launch={'args':['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']}
  if a.chrome:launch['executable_path']=a.chrome
  b=pl.chromium.launch(**launch);r['browserVersion']=b.version
  ctx=b.new_context(viewport=sizes,screen=sizes,is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1,offline=True)
  p=ctx.new_page();p.on('pageerror',lambda e:r['errors'].append(str(e)));p.on('request',lambda req:r['externalRequests'].append(req.url) if req.url.startswith(('http://','https://')) else None)
  p.goto(file.as_uri(),wait_until='domcontentloaded');p.wait_for_function('window.lab?.stats.frames>0&&lab.stats.webgl',timeout=90000)
  p.set_default_timeout(15000)
  r['renderer']=p.evaluate("""()=>{const gl=document.querySelector('#viewport canvas').getContext('webgl2');const ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null}""")
  ids=p.evaluate('[...lab.model.terminals.keys()]');assert len(ids)==len(set(ids))==50
  button(p,'#examMode');button(p,'#terminalPick')
  labels=p.evaluate("""Object.fromEntries([...document.querySelectorAll('.termMenu button[data-term]')].map(b=>[b.dataset.term,[...b.childNodes].find(n=>n.nodeType===3).textContent]))""")
  assert len(set(labels.values()))==50 and set(labels)==set(ids);button(p,'#closeModal')
  for q in a.q.split(','):
   p.locator('#quality').select_option(q);rows=r['qualities'][q]=[]
   for group in ['P','K1','K2','B1','B2','B3','M']:
    p.locator('#view').select_option(group)
    for i in (x for x in ids if x.split('.')[0]==group):
     p.locator('#viewport canvas').evaluate("e=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
     proj=p.evaluate('id=>lab.terminalScreen(id)',i)
     x,y=proj['x'],proj['y'];under=p.evaluate("([x,y])=>document.elementFromPoint(x,y)?.tagName",[x,y])
     tap_xy(p,x,y);sel=p.locator('#selected').inner_text();expected=labels[i]
     ok=bool(proj['visible'] and sel.startswith('已选 '+expected+'。'))
     rows.append(dict(id=i,x=x,y=y,renderedTarget=under,expected=expected,selected=sel,passed=ok))
     if touch:
      can=p.locator('#selected button')
      if can.count():button(p,'#selected button')
     else:p.keyboard.press('Escape')
     if not ok or len(rows) % 10 == 0:save()
   print(a.profile,q,sum(row['passed'] for row in rows),'/50',flush=True);save()
  ctx.close();b.close()
except Exception as ex:r['errors'].append(repr(ex))
r['pass']=len(r['qualities'])==len(a.q.split(',')) and all(len(rows)==50 and all(row['passed'] for row in rows) for rows in r['qualities'].values()) and not r['errors'] and not r['externalRequests'] and dig()==init
r['endUTC']=datetime.datetime.now(datetime.timezone.utc).isoformat();save()
if not r['pass']:print('FAIL',r['errors'],str([row['id'] for rows in r['qualities'].values() for row in rows if not row['passed']])[:500])
raise SystemExit(0 if r['pass'] else 1)
