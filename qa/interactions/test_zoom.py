#!/usr/bin/env python3
"""Controlled desktop-fit and cropped-wide response. No own-site visits or production modifications."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import re,json,os,sys,traceback,hashlib
R=Path(__file__).resolve().parents[2];base=R.parent/'ddl19-refinement-R2' if sys.argv[1]=='r2' else R
d=R/'evidence/interactions';d.mkdir(exist_ok=True,parents=True);src=base/'DDL19-Offline.html';original=src.read_text()
url='http://ddl19-qa.invalid/local'
def obs(p):
 return p.evaluate("""()=>{const j=k=>{let x=document.querySelector(k).getBoundingClientRect();return [x.x,x.y,x.width,x.height]};return {inner:innerWidth,client:document.documentElement.clientWidth,screen:[screen.width,screen.height],visual:[visualViewport.width,visualViewport.height,visualViewport.scale],bodyZoom:Number(getComputedStyle(document.body).zoom)||1,bodyWidth:j('body')[2],ws:j('.worksheet'),stage:j('.stage'),stack:j('.worksheet')[1]>=j('.stage')[1]+j('.stage')[3]-1,layout:document.documentElement.dataset.ddlLayout||'R2',overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
ex=os.getenv('CHROME','/tmp/ddl19-chromium-npm/chromium')
data={'baselineInputSHA256':hashlib.sha256(src.read_bytes()).hexdigest(),'method':'Linux Chromium CDP actual page pinch. For fit-only test, in-memory local response strips viewport meta to model a browser ignoring the author’s viewport. No change to delivered source. For cropped-wide, keep original meta and override layout width=980, screen width=393. No native Redmi claim.','cases':[]}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=ex,args=['--no-sandbox','--disable-webgl']);data['browserVersion']=b.version
 for mode in ['desktop-fit','cropped-wide']:
  fit=mode=='desktop-fit';w,h=(393,873) if fit else (980,1760)
  ctx=b.new_context(viewport={'width':w,'height':h},screen={'width':393,'height':873},has_touch=True,is_mobile=True,device_scale_factor=1)
  p=ctx.new_page();c=ctx.new_cdp_session(p);c.send('Emulation.setDeviceMetricsOverride',dict(width=w,height=h,screenWidth=393,screenHeight=873,deviceScaleFactor=1,mobile=True,screenOrientation=dict(type='portraitPrimary',angle=0)))
  pattern=r'<meta\b(?=[^>]*\bname=["\']viewport["\'])[^>]*>'
  blob,n=original,0
  if fit:blob,n=re.subn(pattern,'<!-- deliberately ignored in this test profile -->',original,flags=re.I);assert n==1,n
  p.route(url,lambda route:route.fulfill(status=200,content_type='text/html; charset=utf-8',body=blob))
  r={'mode':mode,'removedViewportTagsInMemory':n};data['cases'].append(r)
  try:
   p.goto(url,wait_until='commit');p.wait_for_function('typeof lab!=="undefined"');p.wait_for_timeout(450)
   a=obs(p);r['before']=a;assert abs(a['visual'][2]-(393/980 if fit else 1))<.025,(mode,a)
   # No canvas under origin; HTML surface for browser pinch. Gesture x/y are in viewport coordinates.
   # Two independent genuine touch contacts (Playwright CDP); header/worksheet, never the 3D canvas.
   x1,x2,dx=(300,550,16) if fit else (110,230,3)
   touches=lambda k:[{'id':0,'x':x1-k*dx,'y':20},{'id':1,'x':x2+k*dx,'y':20}]
   c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':touches(0)})
   for step in range(1,12):c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':touches(step)})
   c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   p.wait_for_function('visualViewport.scale>'+str(a['visual'][2]*1.15),timeout=6500);p.wait_for_timeout(200)
   z=obs(p);r['zoomed']=z;assert z['stack']==a['stack'] and abs(z['bodyZoom']-a['bodyZoom'])<.02,(mode,a,z)
   assert abs(z['bodyWidth']-a['bodyWidth'])<=2,(mode,a,z)
   if sys.argv[1]!='r2':
    assert z['stack'] and a['stack'],(mode,z)
    # Restore initial browser scale for a separate hit test (no circuit or UI state mutation).
    c.send('Emulation.setPageScaleFactor',{'pageScaleFactor':a['visual'][2]});p.wait_for_timeout(200)
    def tap(sel):
     info=p.locator(sel).evaluate("""e=>{e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});let x=e.getBoundingClientRect();let q=document.elementFromPoint(x.x+x.width/2,x.y+x.height/2);return [x.x+x.width/2,x.y+x.height/2,!!q&&(q===e||e.contains(q))]}""");assert info[2],(sel,info);p.touchscreen.tap(*info[:2])
    tap('#terminalPick');p.wait_for_function("document.querySelector('#modal').open")
    dr=p.locator('#modal').bounding_box();r['pickerBox']=dr;assert dr['x']>=-1 and dr['x']+dr['width']<=393/a['visual'][2]+2,dr
    taps=p.evaluate('lab.sim.exercise.steps.slice(0,1).map(({a,b})=>[a,b])[0]')
    for code in taps:tap('[data-term="'+code+'"]')
    got=p.evaluate('lab.sim.wires.map(w=>[w.a,w.b])');assert len(got)==1 and set(got[0])==set(taps),got
    tap('#undo');assert p.evaluate('lab.sim.wires.length')==0
    r['actualUIWire']={'selected':taps,'saved':got,'countAfterUndo':0}
   r['result']='PASS'
  except Exception:r['result']='FAIL';r['error']=traceback.format_exc()
  finally:ctx.close()
  print(mode,r['result'],r.get('before',{}).get('visual'),r.get('zoomed',{}).get('visual'),r.get('error','')[-250:],flush=True)
  (d/(sys.argv[1]+'-accessibility-zoom.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 b.close()
