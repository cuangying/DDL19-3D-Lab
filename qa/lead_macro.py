"""Actual offline user-input wire test and locked macro render comparison; no simulator mutation."""
import base64,json,os,hashlib,time
from pathlib import Path
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1]
B=R.parent/'ddl19-refinement-20261230'
OUT=R/'evidence'/'lead-macro';OUT.mkdir(exist_ok=True,parents=True)
chromium=os.environ.get('CHROME','/tmp/ddl19-chromium-npm/chromium')
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def get_state(p):
 return p.evaluate("""()=>({wire:lab.sim.wires,stats:lab.stats,model:lab.model.terminals.size})""")
def click(p,s):
 # Actual mouse click after scroll and occlusion check; avoid SwiftShader stability wait stalls.
 p.wait_for_selector(s,state='visible',timeout=45000)
 xy=p.evaluate("""s=>{let e=document.querySelector(s);e.scrollIntoView({block:'center',inline:'nearest'});let r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,visible:e.contains(document.elementFromPoint(x,y))}}""",s)
 assert xy['visible'],(s,xy);p.mouse.click(xy['x'],xy['y'])
def wire(p,a,b):
 click(p,'#terminalPick');click(p,'[data-term="'+a+'"]');click(p,'[data-term="'+b+'"]')
 p.wait_for_function("lab.sim.wires.length===1",timeout=30000)
def capture(p,cdp,f):
 p.wait_for_timeout(170)
 rect=p.locator('#viewport canvas').bounding_box();rect['scale']=1
 data=base64.b64decode(cdp.send('Page.captureScreenshot',{'format':'png','clip':rect,'fromSurface':True})['data'])
 f.write_bytes(data)
def main():
 result={'method':'Frozen actual offline files, Chromium SwiftShader, mouse UI click endpoints; camera transforms adjusted only for matching captures; no direct sim or model state modification.','cases':[]}
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=chromium,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  for phase,root in [('R1',B),('R2',R)]:
   f=root/'DDL19-Offline.html';p=b.new_page(viewport={'width':1360,'height':1080},device_scale_factor=1);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(f.as_uri(),wait_until='commit');p.wait_for_function("window.lab&&lab.stats.frames>0",timeout=90000);p.locator('#quality').select_option('high')
   # Use existing delta exercise default; M.A/M.Z is one reference link.
   a,bid='M.A','M.Z';wire(p,a,bid);st=get_state(p);assert len(st['wire'])==1 and set([st['wire'][0]['a'],st['wire'][0]['b']])=={a,bid}
   style=p.add_style_tag(content='#viewport{position:fixed!important;left:0!important;top:0!important;width:1024px!important;height:576px!important;min-height:0!important;max-height:none!important;z-index:2147483000!important;visibility:visible!important;box-sizing:content-box!important;overflow:hidden!important;margin:0!important;padding:0!important} #viewport>*:not(canvas){display:none!important} #viewport canvas{width:1024px!important;height:576px!important;display:block!important}')
   p.wait_for_timeout(300);before=p.evaluate('lab.stats.frames')
   camera=p.evaluate("""()=>{let c=lab.camera;const a=lab.model.terminals.get('M.A').position,b=lab.model.terminals.get('M.Z').position;const center=a.clone().lerp(b,.5);center.y+=.11;center.z+=.055;c.position.copy(center).add(new c.position.constructor(.32,1.18,1.2));c.lookAt(center);c.updateMatrixWorld();c.updateProjectionMatrix();lab.refresh();return {position:c.position.toArray(),quaternion:c.quaternion.toArray(),aspect:c.aspect,fov:c.fov,target:center.toArray()}}""")
   p.wait_for_function('f=>lab.stats.frames>f',arg=before,timeout=60000)
   capture(p,p.context.new_cdp_session(p),OUT/(phase+'-wire.png'));print(phase,'capture done',flush=True)
   rec={'phase':phase,'sha256':sha(f),'camera':camera,'state':st,'pageErrors':errors}
   if phase=='R2':
    data=p.evaluate("""()=>{const wire=lab.scene.getObjectByName('仿真导线｜M.A→M.Z')||lab.scene.getObjectByName('仿真导线｜M.Z→M.A');const pos=wire.geometry.attributes.position.array,norm=wire.geometry.attributes.normal.array;const ends=[Array.from(pos.slice(-6,-3)),Array.from(pos.slice(-3))];const exp=[wire.userData.anchorA,wire.userData.anchorB];return {ends,expected:exp,anchorError:Math.max(...ends.flatMap((v,i)=>v.map((x,j)=>Math.abs(x-exp[i][j])))),vertices:pos.length/3,triangles:wire.geometry.index.count/3,finite:Array.from(norm).every(Number.isFinite),uuid:wire.uuid}}""")
    assert data['anchorError']<1e-6 and data['finite'],data;rec['mesh']=data
    style.evaluate('e=>e.remove()')
    p.wait_for_timeout(150);click(p,'#home')
    click(p,'#terminalPick');click(p,'[data-term="M.B"]');p.keyboard.press('Escape')
    assert p.evaluate("""()=>lab.scene.getObjectByName('仿真导线｜M.A→M.Z').uuid""")==data['uuid']
    click(p,'#undo');assert p.evaluate('lab.sim.wires.length')==0;rec['undo']=True;rec['cacheIdentityPreserved']=True
   result['cases'].append(rec);(OUT/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));p.close()
  b.close()
 assert result['cases'][0]['camera']==result['cases'][1]['camera'],result['cases']
 (OUT/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print('Two macro captures and endpoint geometry/undo PASS')
if __name__=='__main__':main()
