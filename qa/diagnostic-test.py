from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/ddl19-chromium-npm/chromium'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':393,'height':852},screen={'width':393,'height':852},has_touch=True,is_mobile=True,device_scale_factor=2)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((R/'DDL19-Mobile-Viewport-Diagnostic.html').as_uri());p.wait_for_selector('textarea')
 d=json.loads(p.locator('textarea').input_value());assert d['documentClientWidth']==393 and d['screen']['width']==393 and d['viewportMeta'].startswith('width=device-width')
 p.get_by_role('button',name='刷新数据').click();s=json.loads(p.locator('textarea').input_value());assert s['timestamp']
 p.goto((R/'DDL19-Offline.html').as_uri());p.wait_for_function('window.lab&&lab.model.terminals.size===50')
 p.locator('#help').click();p.locator('#layoutPhone').click();assert p.evaluate("document.documentElement.dataset.ddlLayout==='phone'")
 p.locator('#layoutAuto').click();p.locator('summary').filter(has_text='视口诊断').click();p.locator('button').filter(has_text='刷新数据').click()
 d2=json.loads(p.locator('textarea').input_value());assert d2['responsive']['preference']=='auto'
 assert d2['layout']['workspace']['display']=='flex';assert not errors,errors
 out={'standalone':d,'integrated':d2,'manualTogglePassed':True,'errors':errors,'browserVersion':b.version,'scope':'Actual Chromium offline no-WebGL DOM diagnosis, touch profile emulation only.'}
 (R/'qa/diagnostic-test.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8');print('Diagnostic actual UI and manual fallback PASS')
 b.close()
