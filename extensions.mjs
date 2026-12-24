/* DDL-19 扩展实验：独立原理演示，不是实物接线图。MIT: Three.js see vendor/LICENSE. */
import * as T from './vendor/three.module.js';

export class DelayRelay {
  constructor(delay=3){ this.input=false; this.elapsed=0; this.delay=3; this.setDelay(delay); }
  setDelay(s){ if(this.input || !Number.isFinite(s) || s<1 || s>10) return false; this.delay=s; return true; }
  setInput(on){ this.input=Boolean(on); if(!this.input) this.elapsed=0; }
  advance(dt){ if(this.input && Number.isFinite(dt) && dt>0) this.elapsed=Math.min(this.delay,this.elapsed+dt); }
  get done(){return this.input && this.elapsed>=this.delay;}
  snapshot(){return {input:this.input, delay:this.delay, elapsed:this.elapsed, noClosed:this.done, ncClosed:!this.done, lamp:this.done};}
}
export class ThreeLampBranches {
  constructor(){this.source=false;this.phases=[true,true,true];this.branches=[true,true,true];}
  setSource(on){this.source=Boolean(on);}
  setPhase(i,on){if(!Number.isInteger(i)||i<0||i>2)return false;this.phases[i]=Boolean(on);return true;}
  setBranch(i,on){if(!Number.isInteger(i)||i<0||i>2)return false;this.branches[i]=Boolean(on);return true;}
  snapshot(){return this.phases.map((p,i)=>Boolean(this.source&&p&&this.branches[i]));}
}

function miniRenderer(host){
  const sc=new T.Scene(), cam=new T.OrthographicCamera(-4.7,4.7,2.0,-2.0,.1,60);
  sc.background=new T.Color(0x172a2e);
  cam.position.set(1.55,6.9,11);cam.lookAt(0,.5,0);
  const r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  r.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.4)); r.outputColorSpace=T.SRGBColorSpace;
  r.domElement.setAttribute('role','img');r.domElement.setAttribute('aria-label','独立原理模型');host.append(r.domElement);
  sc.add(new T.HemisphereLight(0xedfffc,0x84918e,2));
  const sun=new T.DirectionalLight(0xffedd1,2.2);sun.position.set(-3,6,5);sc.add(sun);
  function mat(c,m=0,r=.6){return new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});}
  function mesh(g,m,p,x,y,z){const i=new T.Mesh(g,m);p.add(i);i.position.set(x,y,z);return i;}
  function box(p,x,y,z,w,h,d,c){return mesh(new T.BoxGeometry(w,h,d),mat(c),p,x,y,z);}
  function cyl(p,x,y,z,rad,h,c){return mesh(new T.CylinderGeometry(rad,rad,h,28),mat(c,.38),p,x,y,z);}
  function bulb(p,x,y,z,size,glow){
    const base=cyl(p,x,y,z,.32*size,.12*size,0x496061);
    cyl(p,x,y+.12*size,z,.23*size,.22*size,0x879592);
    for(let i=0;i<3;i++)cyl(p,x,y+(.045+i*.06)*size,z,.25*size,.024*size,0x566765);
    const sphere=mesh(new T.SphereGeometry(.34*size,22,14),mat(0x414f50,.06,.32),p,x,y+.47*size,z);
    sphere.scale.y=1.12;
    return on=>{sphere.material.color.setHex(on?0xfff4d5:0x52636a);sphere.material.emissive.setHex(on?glow:0);sphere.material.emissiveIntensity=on?.88:0;};
  }
  const timer=new T.Group(), lamp=new T.Group();sc.add(timer,lamp);
  const panelColor=0xdce1d7,brass=0xbb995e;
  for(const p of [timer,lamp]){
    box(p,0,.02,0,6.6,.26,2.65,0x273b3e);box(p,0,.18,0,6.48,.12,2.54,panelColor);
    for(const x of [-2.98,2.98])for(const z of [-1.02,1.02])cyl(p,x,.26,z,.055,.04,0x82908a);
  }
  // Dial: top face, twelve index marks, moving time needle.
  const dial=new T.Group();timer.add(dial);dial.position.set(-1.95,.29,-.05);
  cyl(dial,0,.04,0,.88,.11,0x33494d);cyl(dial,0,.12,0,.78,.08,0xf2eddb);
  const phi=f=>(-135+270*f)*Math.PI/180;
  for(let i=0;i<=10;i++){const a=phi(i/10),tick=box(dial,Math.sin(a)*.64,.175,-Math.cos(a)*.64,.036,.025,i%5===0?.16:.094,0x294b4a);tick.rotation.y=-a;}
  const needle=new T.Group();dial.add(needle);needle.position.y=.2;
  box(needle,0,0,-.27,.05,.03,.54,0xe36d47);cyl(dial,0,.22,0,.098,.07,0x384e4c);
  // Two throws of a simplified mechanical changeover indicator, not wiring terminals.
  const pivot=-.65, armLength=1.43,angle=.18, py=.58, z=.22;
  box(timer,.03,.29,z,2.1,.08,.76,0x455858);
  const armGroup=new T.Group();timer.add(armGroup);armGroup.position.set(pivot,py,z);
  box(armGroup,armLength/2,0,0,armLength,.075,.13,brass);
  for(const sign of [-1,1])box(timer,pivot+armLength*Math.cos(angle)+.07,py+sign*armLength*Math.sin(angle),z,.18,.07,.24,0x8e7249);
  mesh(new T.SphereGeometry(.10,14,10),mat(brass,.5),timer,pivot,py,z);
  const relayLamp=bulb(timer,2.0,.32,0,1.12,0xffae49);
  const bulbs=[], colors=[0xe2af3e,0x469772,0xc76355];
  for(let i=0;i<3;i++){const x=(i-1)*1.85; box(lamp,x,.28,.09,1.38,.07,1.75,0xbfcbc3);box(lamp,x,.331,.76,1.04,.04,.11,colors[i]);bulbs.push(bulb(lamp,x,.36,0,1.45,0xffb85e));}
  function size(){const w=host.clientWidth,h=host.clientHeight;if(w<=0||h<=0)return false;r.setSize(w,h,false);const k=w/h;let cw=3.95,ch=cw/k;if(ch<1.56){ch=1.56;cw=ch*k;}cam.left=-cw;cam.right=cw;cam.top=ch;cam.bottom=-ch;cam.updateProjectionMatrix();return true;}
  return {size,draw(mode,state){timer.visible=mode==='timer';lamp.visible=!timer.visible;if(timer.visible){needle.rotation.y=-phi(state.elapsed/state.delay);armGroup.rotation.z=state.noClosed?angle:-angle;relayLamp(state.lamp);}else state.forEach((on,i)=>bulbs[i](on));r.render(sc,cam);},
    dispose(){const gs=new Set(),ms=new Set();sc.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());r.dispose();r.domElement.remove();}};
}

export function mountExtensions(container){
  if(!container)throw new TypeError('缺少扩展模块容器');
  const root=document.createElement('section');root.className='ddl-ext';
  root.innerHTML=`<div class="ex-heading"><span>拓展观察台</span><strong>原理演示</strong><small>独立虚拟模块，不对应实物端子</small></div>
    <div class="ex-tabs" aria-label="原理演示类型"><button type="button" data-mode="timer">通电延时</button><button type="button" data-mode="lamp">三相灯泡</button></div>
    <div class="ex-model"></div>
    <div class="ex-ui" data-view="timer"><p>给虚拟线圈一个持续输入。未到设定时间就释放，计时会清零；计满后，延时触点才换位。</p><div class="ex-controls"><label>设定延时 <select class="ex-delay" aria-label="设定延时"><option value="1">1 秒</option><option value="3" selected>3 秒</option><option value="5">5 秒</option><option value="10">10 秒</option></select></label><button type="button" class="ex-start">施加输入</button><button type="button" class="ex-stop">释放输入</button></div>
    <div class="ex-meter"><i></i></div><div class="ex-read"></div><div class="ex-signal" role="status"></div></div>
    <div class="ex-ui" data-view="lamp" hidden><p>三条独立灯支路，共用理想回路。任一灯亮起，都需要总电源开启、对应模拟相存在，且本支路闭合。点击其中一项，观察哪盏灯改变。</p><div class="ex-controls"><button type="button" class="ex-power"></button><button type="button" class="ex-reset">恢复各支路</button></div><div class="ex-lamps"></div><div class="ex-lampread" role="status"></div></div>
    <small class="ex-note">仅模拟逻辑状态，不仿真电压、保护整定、真实灯组拓扑或接线步骤。</small>`;
  container.append(root);
  const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
  const timer=new DelayRelay(), lamps=new ThreeLampBranches(), host=q('.ex-model');
  let renderer=null, unavailable=false, mode='timer', frame=0,last=0,gone=false,onScreen=true;
  const labels=['第一相','第二相','第三相'];
  q('.ex-lamps').innerHTML=labels.map((label,i)=>`<div><b>${label}</b><button type="button" data-phase="${i}"></button><button type="button" data-branch="${i}"></button></div>`).join('');
  function visible(){return !gone&&!document.hidden&&onScreen&&host.getClientRects().length&&host.clientWidth>0;}
  function draw(resize=false){if(!visible())return;if(!renderer&&!unavailable){try{renderer=miniRenderer(host);renderer.size();}catch{unavailable=true;host.textContent='当前浏览器未提供三维显示，下面的原理实验仍然可用。';}}if(renderer){if(resize)renderer.size(); renderer.draw(mode,mode==='timer'?timer.snapshot():lamps.snapshot());}}
  function paint(resize=false){
    qa('button[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    qa('[data-view]').forEach(el=>{el.hidden=el.dataset.view!==mode;});
    if(mode==='timer'){
      const s=timer.snapshot();q('.ex-start').disabled=s.input;q('.ex-stop').disabled=!s.input;q('.ex-delay').disabled=s.input;
      q('.ex-read').textContent=`${s.elapsed.toFixed(1)} / ${s.delay} 秒 · ${s.input?(s.noClosed?'延时到达':'正在计时'):'输入已释放'}`;
      q('.ex-meter i').style.width=(s.elapsed/s.delay*100)+'%';
      const signal=`延时常开：${s.noClosed?'闭合':'断开'}　延时常闭：${s.ncClosed?'闭合':'断开'}　指示灯：${s.lamp?'亮':'灭'}`;
      if(q('.ex-signal').textContent!==signal)q('.ex-signal').textContent=signal;
    }else{
      q('.ex-power').textContent=lamps.source?'断开虚拟电源':'接通虚拟电源';q('.ex-power').setAttribute('aria-pressed',String(lamps.source));
      qa('[data-phase]').forEach((b,i)=>{b.textContent=lamps.phases[i]?'模拟相：有':'模拟相：缺失';b.setAttribute('aria-pressed',String(lamps.phases[i]));b.setAttribute('aria-label',labels[i]+' '+b.textContent);});
      qa('[data-branch]').forEach((b,i)=>{b.textContent=lamps.branches[i]?'支路：闭合':'支路：断开';b.setAttribute('aria-pressed',String(lamps.branches[i]));b.setAttribute('aria-label',labels[i]+' '+b.textContent);});
      const state=lamps.snapshot();q('.ex-lampread').textContent=state.map((on,i)=>`第${'一二三'[i]}灯：${on?'亮':'灭'}`).join('　');
    }
    draw(resize);
  }
  function stopFrame(){cancelAnimationFrame(frame);frame=0;last=0;}
  function loop(ts){frame=0;if(!visible()||mode!=='timer'||!timer.input||timer.done){last=0;return;}
    if(last===0){last=ts;} if(ts-last>=75){timer.advance((ts-last)/1000);last=ts;paint();}if(!timer.done)frame=requestAnimationFrame(loop);else last=0;}
  function kick(resize=false){paint(resize);if(visible()&&mode==='timer'&&timer.input&&!timer.done&&!frame)frame=requestAnimationFrame(loop);}
  root.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.mode){if(mode!==b.dataset.mode){stopFrame();timer.setInput(false);mode=b.dataset.mode;}}
    else if(b.matches('.ex-start')){timer.setInput(true);}
    else if(b.matches('.ex-stop')){stopFrame();timer.setInput(false);}
    else if(b.matches('.ex-power'))lamps.setSource(!lamps.source);
    else if(b.matches('.ex-reset')){for(let i=0;i<3;i++){lamps.setPhase(i,true);lamps.setBranch(i,true);}}
    else if(b.dataset.phase!==undefined){const i=+b.dataset.phase;lamps.setPhase(i,!lamps.phases[i]);}
    else if(b.dataset.branch!==undefined){const i=+b.dataset.branch;lamps.setBranch(i,!lamps.branches[i]);}
    kick();});
  q('.ex-delay').addEventListener('change',()=>{timer.setDelay(+q('.ex-delay').value);kick();});
  const ro=globalThis.ResizeObserver?new ResizeObserver(()=>{if(!visible())stopFrame();else kick(true);}):null;ro?.observe(host);
  const io=globalThis.IntersectionObserver?new IntersectionObserver(e=>{onScreen=e[0].isIntersecting;if(!onScreen)stopFrame();else kick(true);}):null;io?.observe(host);
  const cv=()=>{if(document.hidden)stopFrame();else kick(true);};document.addEventListener('visibilitychange',cv);
  const wr=()=>kick(true);window.addEventListener('resize',wr);kick(true);
  return {refresh:()=>kick(true),dispose(){gone=true;stopFrame();io?.disconnect();ro?.disconnect();document.removeEventListener('visibilitychange',cv);window.removeEventListener('resize',wr);renderer?.dispose();root.remove();}};
}
