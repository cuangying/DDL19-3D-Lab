#!/usr/bin/env python3
"""Read-only CDP layout measurements at requested widths. Profile names describe emulation, not native apps."""
from pathlib import Path
import json,os,sys,time,hashlib,base64,platform,traceback
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[2];OUT=R/'evidence/interactions';OUT.mkdir(parents=True,exist_ok=True)
CH=os.getenv('CHROME','/tmp/ddl19-chromium-npm/chromium')
T=sys.argv[1];base=R.parent/'ddl19-refinement-R2' if T=='r2' else R
src=base/'DDL19-Offline.html'; url=src.as_uri()
snap='--capture' in sys.argv
def rects(p):
 return p.evaluate("""()=>{const $=q=>document.querySelector(q);const rect=e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};const q=['.workspace','.stage','.worksheet','#view','#quality','#expand','#home','#powerBtn','#buttonsBar','#check','#viewport'];const a=Object.fromEntries(q.map(k=>[k,rect($(k))]));const st=a['.stage'],ws=a['.worksheet'];const ctrl=[...document.querySelectorAll('.stagebar button,.stagebar select,.operation button,#buttonsBar button')].filter(e=>e.offsetWidth>0);const clipped=ctrl.filter(e=>{const r=rect(e);return r.x<st.x-1||r.right>st.right+1||r.w<5;}).map(e=>e.id||e.dataset.b||e.textContent.trim());return {inner:[innerWidth,innerHeight],client:[document.documentElement.clientWidth, document.documentElement.clientHeight],screen:[screen.width,screen.height],vvp:visualViewport?[visualViewport.width,visualViewport.height,visualViewport.scale]:null,body:rect(document.body),grid:getComputedStyle($('.workspace')).gridTemplateColumns,stack:ws.y>=st.bottom-1,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,clipped,rects:a,meta:$('meta[name=viewport]')?.content, touch:navigator.maxTouchPoints, courseOptions:$('#exercise').options.length,webgl:window.lab?.stats.webgl,stageFs:Math.round(getComputedStyle($('.stage')).fontSize.slice(0,-2)),rootClass:document.documentElement.className}}""")
U='Mozilla/5.0 (Linux; Android 14; Redmi K90) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36'
WEB='Mozilla/5.0 (Linux; Android 14; Redmi K90 Build/TEST; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/138.0.0.0 Mobile Safari/537.36'
DESKTOP='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36'
# A wide LAYOUT viewport on a physically narrow portrait screen is an explicit hypothesis, independent of any UA.
profiles=[(f'w{w}',w, max(round(w*1.99),640) if w<=768 else 900,w, max(round(w*1.99),640) if w<=768 else 900,w<=768,U if w<=768 else DESKTOP, w<=768) for w in (320,360,393,412,480,768,980,1024,1440)]
profiles += [('wide-portrait',980,1760,393,873,True,U,True),('wide-portrait-desktopUA',980,1760,393,873,True,DESKTOP, True),('wide-portrait-landscape-layout',980,700,393,873,True,U,True),('Android-landscape',873,393,873,393,True,U,None)]
for title,agent in [('webview-UA',WEB),('wechat-UA',WEB+' MicroMessenger/8.0.55'),('qq-UA',WEB+' QQ/9.1.0'),('douyin-UA',WEB+' aweme_340900 AppName/aweme')]:
 profiles.append((title,393,873,393,873,True,agent,True))
# Device pixel ratio is varied independently of CSS width; controls must not classify a high-DPI desktop as a phone.
profiles.extend([('phone-DPR2.75',393,873,393,873,True,U,True),('wide-DPR2.75',980,1760,393,873,True,U,True),('desktop-DPR2',1440,900,1440,900,False,DESKTOP,False)])
if snap:profiles=[('phone',393,873,393,873,True,U,True),('wide-portrait',980,1760,393,873,True,U,True)]
def device(cdp,w,h,sw,sh,mobile,dpr=1):
 cdp.send('Emulation.setDeviceMetricsOverride',dict(width=w,height=h,screenWidth=sw,screenHeight=sh,deviceScaleFactor=dpr,mobile=mobile,screenOrientation=dict(type='portraitPrimary' if sh>=sw else 'landscapePrimary',angle=0 if sh>=sw else 90)))
def main():
 rows=[]; resultsPath=OUT/f'{T}-{"render" if snap else "layouts"}.json';data={'platform':platform.platform(),'route':'file offline','sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'captures':snap,'rasterDPR':'see each profile','limits':'CDP viewport and user agent emulation; no native device claims. Layout matrix disables WebGL for CSS isolation. Render captures use actual WebGL. Forced-wide hypothesis is not data from the Redmi itself.','profiles':rows}
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=CH, args=['--no-sandbox']+(['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if snap else ['--disable-webgl']));data['browserVersion']=b.version
  for key,w,h,sw,sh,touch,ua,stack in profiles:
   dpr=2.75 if 'DPR2.75' in key else 2 if 'DPR2' in key else 1
   ctx=b.new_context(viewport={'width':w,'height':h},screen={'width':sw,'height':sh},is_mobile=touch,has_touch=touch,user_agent=ua,device_scale_factor=dpr,offline=True)
   p=ctx.new_page();cdp=ctx.new_cdp_session(p); errors=[];p.on('pageerror',lambda e:errors.append(str(e)));row={'id':key,'metricsIn':[w,h,sw,sh],'expectedStack':stack,'ua':ua,'rasterDPR':dpr,'pageErrors':errors};rows.append(row)
   try:
    device(cdp,w,h,sw,sh,touch,dpr)
    p.goto(url,wait_until='commit');p.wait_for_function('typeof lab!=="undefined" && document.querySelector("#exercise").options.length===7',timeout=90000);p.wait_for_timeout(220)
    if snap:p.wait_for_function('lab.stats.webgl && lab.stats.frames>0',timeout=90000)
    obs=rects(p);row['observation']=obs;row['result']='PASS' if not errors and (stack is None or obs['stack']==stack) and obs['overflow']<=1 and not obs['clipped'] else 'FAIL'
    if snap:
     fn=OUT/f'{T}-{key}.png'
     cap=cdp.send('Page.captureScreenshot',dict(format='png',fromSurface=True,captureBeyondViewport=False))
     fn.write_bytes(base64.b64decode(cap['data']));row['screenshot']=fn.name
   except Exception:row.update(result='FAIL',exception=traceback.format_exc())
   print(T,key,row['result'],{k:row.get('observation',{}).get(k) for k in ('stack','overflow','clipped','inner','screen')},flush=True)
   resultsPath.write_text(json.dumps(data,ensure_ascii=False,indent=2));ctx.close()
  b.close()
if __name__=='__main__':main()
