import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {buildLab} from './model.mjs';
import {EXERCISES,Simulator,terminalLabel} from './circuit.mjs';
import {mountExtensions} from './extensions.mjs';
import {setLayoutPreference,getLayoutDiagnostics} from './responsive.mjs';
import {mountViewportDiagnostic} from './diagnostic.mjs';

const $=id=>document.getElementById(id);
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
function addOption(select,value,label){const op=el('option','',label);op.value=value;select.append(op)}
function icon(id){const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),u=document.createElementNS(ns,'use');u.setAttribute('href','#ico-'+id);s.append(u);return s}
let mode='guide',sim=new Simulator(EXERCISES[0].id),selected=null,shownResult=null,toastTimer,modalView='',ext=null;
const view=$('viewport'), scene=new THREE.Scene(), background=0xe9efeb;
scene.background=new THREE.Color(background);
const light=new THREE.HemisphereLight(0xfffdf8,0xa4adb2,.76);scene.add(light);
const sun=new THREE.DirectionalLight(0xfff5e8,2.35);sun.position.set(-6,9,6);scene.add(sun);sun.castShadow=true;sun.shadow.camera.left=-6.3;sun.shadow.camera.right=6.3;sun.shadow.camera.top=6;sun.shadow.camera.bottom=-6;sun.shadow.camera.near=.5;sun.shadow.camera.far=30;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.012;sun.shadow.bias=-.00011;sun.shadow.radius=2;
const fill=new THREE.DirectionalLight(0xe7efff,.68);fill.position.set(5,3,4);scene.add(fill);
const labModel=buildLab(THREE,scene),terms=labModel.terminals,groups=new Map();
for(const id of terms.keys()){const k=id.split('.')[0];if(!groups.has(k))groups.set(k,[]);groups.get(k).push(id)}
const groupName=k=>k==='P'?'三相电源':k==='M'?'电动机':k[0]==='K'?'接触器 KM'+k[1]:'按钮 SB'+k[1];
const clr=id=>{const v=terms.get(id)?.color;if(v===undefined)return '#4e8672';try{return '#'+new THREE.Color(v).getHexString()}catch{return '#4e8672'}};
const camera=new THREE.PerspectiveCamera(36,1,.025,150),target=new THREE.Vector3(0,1.66,.62),cameraDir=new THREE.Vector3(.105,.21,1).normalize();
let renderer=null,controls=null,frameHandle=0,needsRender=true,renderedFrames=0,contextLost=false,focusedModule='',onlyOnceError=false;
const QUALITY={smooth:{dpr:1,pixels:850000,wireRadial:5,wireFactor:.7,fps:24,environment:false,shadow:false},high:{dpr:1.5,pixels:1800000,wireRadial:8,wireFactor:1,fps:31,environment:true,shadow:true},ultra:{dpr:2,pixels:3200000,wireRadial:10,wireFactor:1.35,fps:45,environment:true,shadow:true}};
let wireSignature=null;
let quality=matchMedia('(pointer:coarse)').matches||innerWidth<760?'smooth':'high',environmentTex=null;
// Locally generated neutral workshop reflection field (no external image or estimated physical light values).
function makeEnvironment(){
  // Soft-edged virtual lightboxes rather than painted highlights. Procedural linear HDR reflection field.
  const w=256,h=128,data=new Float32Array(w*h*4);
  const smooth=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  const band=(x,a,b,f)=>smooth(a-f,a+f,x)*(1-smooth(b-f,b+f,x));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const v=y/(h-1),u=x/w,sky=Math.max(0,1-v),lightbox=band(v,.115,.235,.018)*(band(u,.065,.31,.026)+band(u,.53,.765,.026))*3.25;
    const side=band(u,.36,.43,.012)*band(v,.29,.64,.03)*1.76;
    const top=Math.exp(-Math.pow((v-.075)/.05,2))*.52;
    const c=.11+.32*sky+lightbox+side+top,i=(y*w+x)*4;
    data[i]=c*1.018;data[i+1]=c;data[i+2]=c*.982;data[i+3]=1;
  }
  const t=new THREE.DataTexture(data,w,h,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.LinearSRGBColorSpace;t.needsUpdate=true;return t;
}
function sizeRenderer(){if(!renderer)return;const q=QUALITY[quality],w=Math.max(view.clientWidth,1),h=Math.max(view.clientHeight,1);renderer.setPixelRatio(Math.min(quality==='ultra'?Math.max(1.6,devicePixelRatio||1):devicePixelRatio||1,q.dpr,Math.sqrt(q.pixels/(w*h))));renderer.setSize(w,h,false);}
function applyQuality(next,redraw=true){if(!QUALITY[next])return;quality=next;$('quality').value=quality;const q=QUALITY[quality];if(renderer){if(q.environment&&!environmentTex){try{environmentTex=makeEnvironment()}catch(e){console.warn('Reflection field unavailable',e)}}scene.environment=q.environment?environmentTex:null;scene.environmentIntensity=.55;renderer.shadowMap.enabled=q.shadow;const shadowSize=quality==='ultra'?1536:768;if(sun.shadow.mapSize.x!==shadowSize){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(shadowSize,shadowSize);}renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;labModel.root.traverse(o=>{if(o.isMesh&&!o.userData.terminalId&&o.material?.visible!==false&&!o.material?.transparent){o.castShadow=q.shadow&&!o.material?.map;o.receiveShadow=q.shadow;o.material.needsUpdate=true;}});labModel.setDetail?.(quality);sizeRenderer();}if(redraw){buildWires();needsRender=true;}}
const wireLayer=new THREE.Group();scene.add(wireLayer);const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),tmpVec=new THREE.Vector3();let hint=null,previewOn=true,ghost=null;
const pinNodes=[$('pinA'),$('pinB')],pinIds=[null,null];
function ring(color){const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d');ctx.strokeStyle='#ffffff';ctx.lineWidth=16;ctx.beginPath();ctx.arc(48,48,32,0,Math.PI*2);ctx.stroke();ctx.strokeStyle=color;ctx.lineWidth=8;ctx.stroke();const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,depthTest:false,toneMapped:false});const sprite=new THREE.Sprite(m);sprite.visible=false;sprite.renderOrder=50;scene.add(sprite);return sprite}
const rings=[ring('#257555'),ring('#d79828')];
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'default'});renderer.setClearColor(background);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;renderer.domElement.setAttribute('aria-label','可旋转的三维虚拟实训台，点击两个插孔接线');view.prepend(renderer.domElement);controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.minDistance=1.8;controls.maxDistance=79;controls.maxPolarAngle=Math.PI*.91;controls.zoomSpeed=.83;controls.panSpeed=.8;controls.rotateSpeed=.65;controls.addEventListener('change',()=>{needsRender=true});$('loadState').hidden=true;applyQuality(quality,false)}
catch(e){$('loadState').textContent='此浏览器未能启动三维图形。仍可通过「选插孔」完成电路练习。';view.querySelector('.camtip').hidden=true}
// Camera framing uses the same R2 presets, but resize is not a Home command.
let fitBounds=null,lastViewW=0,lastViewH=0,lastViewDpr=0,resizeFrame=0;
function fittedDistance(bw,bh,pad,aspect){
 const t=2*Math.tan(camera.fov*Math.PI/360);
 return 1.04*Math.max(bh/t,bw/(aspect*t))+pad;
}
function fit(k=''){if(!renderer)return;const w=Math.max(view.clientWidth,1),h=Math.max(view.clientHeight,1),asp=w/h;camera.aspect=asp;camera.updateProjectionMatrix();const deviceFocus={panel19:[.30,1.79,.06,4.65,4.32],panel19a:[3.85,1.79,.06,2.62,4.32],panel01:[-3.55,1.94,.06,3.46,3.42],motorBody:[2.93,.58,1.55,2.6,1.9],km1Detail:[.30,2.766,.16,1.04,1.02],km2Detail:[.30,1.588,.16,1.04,1.02],km3Detail:[3.846,2.67,.13,.94,.98],jackDetail:[-1.20,2.856,.05,.55,.57]};const full=!k||(!groups.has(k)&&!deviceFocus[k]);let center=target.clone(),bw=11.5,bh=5.4;
 if(deviceFocus[k]){const [x,y,z,w,h]=deviceFocus[k];center.set(x,y,z);bw=w;bh=h;}
 if(!full&&groups.has(k)){const box=new THREE.Box3();for(const id of groups.get(k))box.expandByPoint(terms.get(id).position);center=box.getCenter(new THREE.Vector3());const size=box.getSize(new THREE.Vector3());bw=Math.max(1.5,size.x+.9);bh=Math.max(1.15,size.y+1.25);if(k==='M'){bw=Math.max(2,bw);bh=Math.max(1.8,bh)}}
 const pad=full?.85:.5,dist=fittedDistance(bw,bh,pad,asp);fitBounds={bw,bh,pad,dist};
 const dir=k==='M'?new THREE.Vector3(.01,1,.75).normalize():k==='motorBody'?new THREE.Vector3(.36,.56,1).normalize():k==='B3'?new THREE.Vector3(-.72,.16,1).normalize():k==='panel19a'?new THREE.Vector3(.53,.12,1).normalize():k==='km3Detail'?new THREE.Vector3(.22,.10,1).normalize():k.endsWith('Detail')?new THREE.Vector3(.21,.10,1).normalize():cameraDir;
 controls.minDistance=k.endsWith('Detail')?.54:full?1.8:.9;camera.position.copy(center).addScaledVector(dir,dist);controls.target.copy(center);controls.update();camera.updateMatrixWorld();focusedModule=k||'';needsRender=true}
function onResize(){
 if(!renderer)return;
 // Local CSS pixels, not screen pixels or the visual viewport (pinch zoom).
 const w=view.clientWidth,h=view.clientHeight,dpr=window.devicePixelRatio||1;
 if(!w||!h||(w===lastViewW&&h===lastViewH&&dpr===lastViewDpr))return;
 lastViewW=w;lastViewH=h;lastViewDpr=dpr;
 sizeRenderer();
 if(!fitBounds){fit(focusedModule);return;}
 const asp=w/h;
 if(Math.abs(asp-camera.aspect)>1e-9){
  const {bw,bh,pad,dist}=fitBounds,next=fittedDistance(bw,bh,pad,asp);
  // Preserve orbit, panned target and the student's zoom relative to the preset.
  const offset=camera.position.clone().sub(controls.target);
  if(offset.lengthSq()>0)offset.setLength(THREE.MathUtils.clamp(offset.length()*next/dist,controls.minDistance,controls.maxDistance));
  camera.position.copy(controls.target).add(offset);fitBounds.dist=next;
  camera.aspect=asp;camera.updateProjectionMatrix();controls.update();camera.updateMatrixWorld();
 }
 needsRender=true;
}
function queueViewResize(){if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;onResize()})}
if(renderer){
 if(typeof ResizeObserver==='function')new ResizeObserver(onResize).observe(view); // box is laid out; backing-store updates do not resize its parent
 else setInterval(()=>{if(!document.hidden)onResize()},500); // container-only resize on older WebViews
 for(const event of ['resize','orientationchange','pageshow','ddl-layout-change'])window.addEventListener(event,queueViewResize);
 window.visualViewport?.addEventListener('resize',queueViewResize);
 document.addEventListener('fullscreenchange',queueViewResize);
 document.addEventListener('webkitfullscreenchange',queueViewResize);
 onResize();
}
const drawables=[];const terminalByObject=new Map(),buttonByObject=new Map();
function indexObject(obj,map,key){if(!obj)return;drawables.push(obj);obj.traverse(n=>map.set(n,key))}
for(const [id,t] of terms)indexObject(t.mesh,terminalByObject,id);
for(const [id,b] of labModel.buttons)indexObject(b,buttonByObject,id);
function hit(x,y){if(!renderer||contextLost)return null;const r=renderer.domElement.getBoundingClientRect();ndc.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
 // A selectable proxy must not be behind opaque physical geometry.
 // Test only the lab model on actual pointer interaction, never per frame.
 const candidate=ray.intersectObjects(drawables,true)[0];if(!candidate)return null;
 const occluder=ray.intersectObject(labModel.root,true).find(h=>{const o=h.object;for(let n=o;n;n=n.parent)if(!n.visible)return false;if(terminalByObject.has(o))return false;const m=Array.isArray(o.material)?o.material:[o.material];return m.some(x=>x&&x.visible!==false&&!x.transparent)});
 if(occluder&&occluder.distance<candidate.distance-.015)return null;
 let o=candidate.object;while(o){if(terminalByObject.has(o))return {term:terminalByObject.get(o)};if(buttonByObject.has(o))return {btn:parseInt(buttonByObject.get(o).slice(1),10)-1};o=o.parent}return null}
function projected(id){if(!terms.has(id)||!renderer)return null;const pos=tmpVec.copy(terms.get(id).position).project(camera),r=renderer.domElement.getBoundingClientRect();return {x:r.left+(pos.x*.5+.5)*r.width,y:r.top+(-pos.y*.5+.5)*r.height,visible:Math.abs(pos.x)<=1&&Math.abs(pos.y)<=1&&pos.z>=-1&&pos.z<=1}}
function updatePins(){if(!renderer)return;const r=view.getBoundingClientRect(),w=view.clientWidth,h=view.clientHeight;if(!r.width||!r.height||!w||!h)return;
 // Raycast/terminalScreen use viewport coordinates. CSS transforms below use container-local pixels.
 const sx=w/r.width,sy=h/r.height;for(let i=0;i<2;i++){const id=pinIds[i],q=id?projected(id):null,node=pinNodes[i],s=rings[i];if(!q||!q.visible||contextLost){node.style.display='none';s.visible=false;continue}
 let y=(q.y-r.top)*sy-(i===0?24:0),x=(q.x-r.left)*sx+9;if(i===1&&pinIds[0]&&(projected(pinIds[0])?.y-q.y)*sy<9)y+=2;
 node.style.display='block';node.style.transform='translate('+Math.round(Math.max(2,Math.min(x,w-46)))+'px,'+Math.round(Math.max(2,Math.min(y,h-20)))+'px)';s.position.copy(terms.get(id).position);const dist=s.position.distanceTo(camera.position),sz=2*dist*Math.tan(camera.fov*Math.PI/360)*28/h;s.scale.set(sz,sz,1);s.visible=true}
}
function pin(which,id,txt){pinIds[which]=terms.has(id)?id:null;pinNodes[which].textContent=txt||'';needsRender=true}
function wireColor(a,b){const s=sim.exercise.steps.find(w=>(w.a===a&&w.b===b)||(w.a===b&&w.b===a));if(s&&mode==='guide')return s.color;return ['#487eae','#a66ea1','#438b72','#bd8159','#6f83a4'][sim.wires.length%5]}
function preview(){
 if(ghost){scene.remove(ghost);ghost.geometry.dispose();ghost.material.dispose();ghost=null}
 const btn=$('previewWire');btn.setAttribute('aria-pressed',String(previewOn));btn.disabled=!hint;btn.textContent='本步虚线 · '+(previewOn?'开':'关');
 if(!previewOn||mode!=='guide'||!hint||sim.power||!terms.has(hint.a)||!terms.has(hint.b))return;
 const p=terms.get(hint.a).position.clone(),q=terms.get(hint.b).position.clone(),d=p.distanceTo(q);
 const u=p.clone(),v=q.clone(),mid=p.clone().lerp(q,.5);
 u.z+=.18;v.z+=.18;if(hint.a.startsWith('M.'))u.y+=.21;if(hint.b.startsWith('M.'))v.y+=.21;
 mid.z+=.29+Math.min(.8,d*.12);mid.y-=Math.min(.38,d*.08);
 const curve=new THREE.CatmullRomCurve3([p,u,mid,v,q],false,'centripetal');
 const g=new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)),mat=new THREE.LineDashedMaterial({color:0x16664f,dashSize:.105,gapSize:.068,opacity:.95,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
 ghost=new THREE.Line(g,mat);ghost.computeLineDistances();ghost.renderOrder=45;ghost.name='当步虚线预览（非接线）';scene.add(ghost);needsRender=true}
$('previewWire').onclick=()=>{previewOn=!previewOn;preview();needsRender=true};
// One watertight variable-radius tube per visual lead. The centerline and its endpoints retain R1 geometry.
function buildLeadGeometry(path,qualityOpt){
 const len=path.getLength(),plug=Math.min(.245,len*.30),radial=qualityOpt.wireRadial,
 segments=Math.max(14,Math.min(64,Math.ceil(len*9*qualityOpt.wireFactor)));
 // Arc-length ring positions ensure plug details do not disappear on long cables.
 const stops=new Set(Array.from({length:segments+1},(_,j)=>j/segments));
 const profile=radial<=5?[[0,.036,.75],[.07,.052,1],[.36,.056,1],[.57,.050,1],[.76,.039,.83],[1,.027,1]]:
 [[0,.035,.72],[.06,.050,.90],[.13,.056,1],[.38,.056,1],[.43,.052,.9],[.50,.048,1],[.56,.045,.90],[.59,.045,.90],[.62,.049,1],[.66,.045,.9],[.70,.041,.88],[.73,.045,1],[.77,.041,.9],[.80,.037,.87],[.84,.041,1],[.88,.037,.9],[.93,.032,1],[1,.027,1]];
 for(const [f] of profile){const u=f*plug/len;stops.add(u);stops.add(1-u);}
 const sample=[...stops].sort((a,b)=>a-b).filter((u,i,arr)=>!i||u-arr[i-1]>1e-6);
 function radiusAt(u){const f=Math.min(u,1-u)*len/plug;if(f>=1)return [.027,1];let i=1;while(i<profile.length-1&&profile[i][0]<f)i++;const a=profile[i-1],b=profile[i],t=(f-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
 const pos=[],colors=[],idx=[],normal=new THREE.Vector3(),binormal=new THREE.Vector3(),prev=new THREE.Vector3(),axis=new THREE.Vector3(),pt=new THREE.Vector3(),rpt=new THREE.Vector3(),rot=new THREE.Quaternion();
 sample.forEach((u,j)=>{
   path.getPointAt(u,pt);path.getTangentAt(u,axis).normalize();
   if(j===0){normal.set(Math.abs(axis.y)<.8?0:1,Math.abs(axis.y)<.8?1:0,0);normal.addScaledVector(axis,-normal.dot(axis)).normalize();}
   else{rot.setFromUnitVectors(prev,axis);normal.applyQuaternion(rot).addScaledVector(axis,-normal.dot(axis)).normalize();}
   binormal.crossVectors(axis,normal).normalize();prev.copy(axis);
   const [r,shade]=radiusAt(u);
   for(let k=0;k<radial;k++){const a=k/radial*Math.PI*2;rpt.copy(pt).addScaledVector(normal,r*Math.cos(a)).addScaledVector(binormal,r*Math.sin(a));pos.push(rpt.x,rpt.y,rpt.z);colors.push(shade,shade,shade);}
 });
 for(let j=0;j<sample.length-1;j++)for(let k=0;k<radial;k++){const a=j*radial+k,b=j*radial+(k+1)%radial,c=(j+1)*radial+k,d=(j+1)*radial+(k+1)%radial;idx.push(a,b,c,b,d,c);}
 const first=pos.length/3;path.getPointAt(0,pt);pos.push(pt.x,pt.y,pt.z);colors.push(.72,.72,.72);
 const last=pos.length/3;path.getPointAt(1,pt);pos.push(pt.x,pt.y,pt.z);colors.push(.72,.72,.72);
 const end=(sample.length-1)*radial;
 for(let k=0;k<radial;k++){let n=(k+1)%radial;idx.push(first,n,k,last,end+k,end+n);}
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geom.setIndex(idx);geom.computeVertexNormals();geom.computeBoundingSphere();return geom;
}
function buildWires(){
 const signature=JSON.stringify([quality,sim.wires.map(({a,b,color})=>[a,b,color])]);if(signature===wireSignature)return;wireSignature=signature;
 while(wireLayer.children.length){const c=wireLayer.children[0];wireLayer.remove(c);c.geometry.dispose();c.material.dispose()}
 for(let i=0;i<sim.wires.length;i++){
  const {a,b,color}=sim.wires[i];if(!terms.has(a)||!terms.has(b))continue;
  const p=terms.get(a).position.clone(),q=terms.get(b).position.clone(),d=p.distanceTo(q),depth=Math.min(1.05,.23+d*.12)+(i%4)*.045;
  const mid=p.clone().lerp(q,.5);mid.z+=depth;mid.y-=Math.min(.45,d*.085);
  const v1=p.clone();v1.z+=a.startsWith('M.')?.08:.21;v1.y+=a.startsWith('M.')?.22:0;
  const v2=q.clone();v2.z+=b.startsWith('M.')?.08:.21;v2.y+=b.startsWith('M.')?.22:0;
  const path=new THREE.CatmullRomCurve3([p,v1,mid,v2,q],false,'centripetal'),geom=buildLeadGeometry(path,QUALITY[quality]),mat=new THREE.MeshStandardMaterial({color,vertexColors:true,roughness:.42,metalness:0});
  const wire=new THREE.Mesh(geom,mat);wire.name='仿真导线｜'+a+'→'+b;wire.userData={a,b,anchorA:p.toArray(),anchorB:q.toArray()};wire.castShadow=quality==='ultra';wire.receiveShadow=QUALITY[quality].shadow;wireLayer.add(wire);
 }
 if(renderer&&QUALITY[quality].shadow)renderer.shadowMap.needsUpdate=true;
 needsRender=true;
}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2350)}
function clearFeedback(){shownResult=null;$('result').hidden=true;$('result').replaceChildren()}
function feedback(t,pass=false){const f=$('result');f.hidden=false;f.classList.toggle('good',pass);f.textContent=t}
function showSelection(){const n=$('selected');n.replaceChildren();if(selected){n.append('已选 '+terminalLabel(selected)+'。再选另一端。');const b=el('button','','取消');b.onclick=()=>{selected=null;refresh();if(modalView==='terms')drawTermMenu()};n.append(b)}else n.textContent=sim.power?'虚拟电源已打开；接线前请先断电。':'点两个插孔接一根导线，也可用插孔列表。'}
function endpoint(id){const n=el('span','endpoint'),i=el('i');i.style.backgroundColor=clr(id);n.append(i,terminalLabel(id));return n}
function updateState(s=sim.getState()){labModel.update(s,0);$('powerBadge').textContent=s.power?'● 模拟送电':'● 虚拟断电';$('powerBadge').classList.toggle('on',s.power);$('powerBtn').classList.toggle('on',s.power);$('powerBtn').querySelector('span').textContent=s.power?'模拟断电':'模拟送电';$('powerBtn').setAttribute('aria-pressed',String(s.power));
 for(const [id,txt,val] of [['k1state','KM1 '+(s.coils[0]?'吸合':'释放'),s.coils[0]],['k2state','KM2 '+(s.coils[1]?'吸合':'释放'),s.coils[1]],['motorstate',s.motor?'电机'+(s.direction<0?'反转':'正转'):'电机停止',s.motor]]){const n=$(id);n.classList.toggle('on',!!val);n.replaceChildren(el('i'),txt)}
 for(const b of document.querySelectorAll('.push')){const i=Number(b.dataset.b),lbl=sim.exercise.buttons?.[i];b.replaceChildren(el('i'),'SB'+(i+1)+(lbl&&lbl!=='备用'?' '+lbl:''));b.setAttribute('aria-label','SB'+(i+1)+' '+(lbl||'按钮')+'，按住后松开');b.setAttribute('aria-pressed',String(!!s.pressed[i]));b.classList.toggle('pressed',!!s.pressed[i])}
 if(s.fault)feedback(s.fault);showSelection();$('undo').disabled=s.power||sim.wires.length===0;$('terminalPick').disabled=s.power;$('clear').disabled=!sim.wires.length;needsRender=true}
function refresh(){const ex=sim.exercise,check=sim.check();hint=mode==='guide'?sim.nextHint():null;$('exercise').value=ex.id;$('description').textContent=ex.description;$('modeLabel').textContent=mode==='exam'?'独立考试工作单':'引导工作单';$('guideMode').classList.toggle('active',mode==='guide');$('examMode').classList.toggle('active',mode==='exam');$('guideMode').setAttribute('aria-pressed',String(mode==='guide'));$('examMode').setAttribute('aria-pressed',String(mode==='exam'));$('random').hidden=mode!=='exam';$('check').querySelector('span').textContent=mode==='exam'?'提交评分':'检查接线';$('guideBox').hidden=mode==='exam';$('wireCount').textContent=sim.wires.length+' 根';$('progressText').textContent=mode==='exam'?'独立接线 · 提交后显示成绩':'参考拓扑完成度 '+check.score+'%';$('progress').style.width=(mode==='exam'?0:check.score)+'%';$('endpoints').replaceChildren();
 if(mode==='guide'){if(hint){$('stepNum').textContent='第 '+(ex.steps.indexOf(hint)+1)+' / '+ex.steps.length+' 步';$('guideText').textContent=hint.text;$('endpoints').append(endpoint(hint.a),el('span','between','↔'),endpoint(hint.b))}else{$('stepNum').textContent=check.complete?'接线就绪':'待复核';$('guideText').textContent=check.complete?'参考拓扑已完成。可检查接线，再观察虚拟送电后的状态。':'所有参考连接均可达，但存在多余连通。请检查接线。'}}
 if(selected){pin(0,selected,'已选');if(hint&&(hint.a===selected||hint.b===selected))pin(1,hint.a===selected?hint.b:hint.a,'另一端');else pin(1,null)}else{pin(0,hint?.a,'① 起点');pin(1,hint?.b,'② 终点')}
 updateState();buildWires();preview();needsRender=true}
function choose(id){if(sim.power){toast('请先模拟断电。');return}if(!terms.has(id)){toast('该实物位置待核验，不参与虚拟接线。');return}
 if(selected===id){selected=null;refresh();toast('已取消选择');return}
 if(!selected){selected=id;refresh();return}
 const a=selected,r=sim.connect(a,id,wireColor(a,id));selected=null;clearFeedback();refresh();if(!r.ok){feedback(r.message);toast(r.message)}else toast('已接入第 '+sim.wires.length+' 根导线')}
function setButton(i,on){if(!Number.isInteger(i)||i<0||i>2)return;if(on&&!sim.power){toast('当前虚拟断电。');return}const s=sim.setButton(i,on);updateState(s);if(s.fault)toast(s.fault)}
function releaseButtons(){for(let i=0;i<3;i++)if(sim.pressed[i])setButton(i,false)}
const activePointers=new Map(),held=new Map();
function release(pid){if(held.has(pid)){const i=held.get(pid);held.delete(pid);if(![...held.values()].includes(i))setButton(i,false)}if(controls&&!held.size)controls.enabled=true}
function pushDown(ev,i,elem){if(!sim.power)return;ev.preventDefault();if(!held.has(ev.pointerId)){held.set(ev.pointerId,i);setButton(i,true);try{elem.setPointerCapture(ev.pointerId)}catch{}}}
for(const b of document.querySelectorAll('.push')){const i=Number(b.dataset.b);b.addEventListener('pointerdown',e=>{if(e.button===0)pushDown(e,i,b)});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>release(e.pointerId));b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();setButton(i,true)}});b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();setButton(i,false)}});b.addEventListener('blur',()=>{if(sim.pressed[i])setButton(i,false)})}
if(renderer){const c=renderer.domElement;
 c.addEventListener('pointerdown',e=>{if(e.button!==0||contextLost)return;const p={x:e.clientX,y:e.clientY,drag:false,multi:false,button:false};activePointers.set(e.pointerId,p);if(activePointers.size>1)for(const q of activePointers.values())q.multi=true;if(!p.multi&&sim.power){const h=hit(e.clientX,e.clientY);if(h&&h.btn!=null){p.button=true;controls.enabled=false;pushDown(e,h.btn,c)}}},{capture:true});
 c.addEventListener('pointermove',e=>{const p=activePointers.get(e.pointerId);if(p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>7)p.drag=true});
 c.addEventListener('pointerup',e=>{const p=activePointers.get(e.pointerId);release(e.pointerId);activePointers.delete(e.pointerId);if(!p||p.multi||p.drag||p.button||e.button!==0||Math.hypot(e.clientX-p.x,e.clientY-p.y)>7)return;
 const h=hit(e.clientX,e.clientY);if(h?.term)choose(h.term);else if(h?.btn!=null)toast('虚拟断电。接线检查后可模拟送电。')},{capture:true});
 for(const n of ['pointercancel','lostpointercapture'])c.addEventListener(n,e=>{release(e.pointerId);activePointers.delete(e.pointerId)});
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;sim.setPower(false);releaseButtons();refresh();$('loadState').hidden=false;$('loadState').textContent='图形上下文已暂停，已模拟断电；仍可使用插孔列表。'});c.addEventListener('webglcontextrestored',()=>{contextLost=false;$('loadState').hidden=true;renderer.shadowMap.needsUpdate=true;onResize();needsRender=true})
}
window.addEventListener('pointerup',e=>release(e.pointerId));window.addEventListener('pointercancel',e=>release(e.pointerId));window.addEventListener('blur',()=>{held.clear();activePointers.clear();if(controls)controls.enabled=true;releaseButtons()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){held.clear();activePointers.clear();if(controls)controls.enabled=true;releaseButtons();sim.setPower(false);refresh()}else needsRender=true});
function openDlg(title,kind){modalView=kind;$('dialogTitle').textContent=title;$('dialogBody').replaceChildren();if(!$('modal').open)$('modal').showModal();return $('dialogBody')}
function closeDlg(){if($('modal').open)$('modal').close();modalView=''}
$('closeModal').onclick=closeDlg;$('modal').addEventListener('close',()=>{modalView=''});$('modal').addEventListener('click',e=>{if(e.target===$('modal')){const r=$('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDlg()}});
function confirmDlg(title,message,fn){const body=openDlg(title,'confirm');body.append(el('p','',message));const bar=el('div','dlgBtns'),cancel=el('button','secondary','取消'),ok=el('button','primary','确认');cancel.onclick=closeDlg;ok.onclick=()=>{closeDlg();fn()};bar.append(cancel,ok);body.append(bar)}
function reset(exid,md){releaseButtons();sim.setPower(false);sim=new Simulator(exid);mode=md;selected=null;clearFeedback();refresh();toast(mode==='exam'?'已开始独立考试，接线提示已隐藏。':'已切换到 '+sim.exercise.title)}
function requestReset(exid,md){if(exid===sim.exercise.id&&md===mode)return;const dirty=sim.wires.length>0||sim.power;$('exercise').value=sim.exercise.id;if(dirty)confirmDlg('重新开始本题？','切换课题或模式会模拟断电并清空当前接线；错题记录保留。',()=>reset(exid,md));else reset(exid,md)}
for(let i=0;i<EXERCISES.length;i++)addOption($('exercise'),EXERCISES[i].id,String(i+1).padStart(2,'0')+' · '+EXERCISES[i].title);
$('exercise').onchange=()=>requestReset($('exercise').value,mode);$('guideMode').onclick=()=>requestReset(sim.exercise.id,'guide');$('examMode').onclick=()=>requestReset(sim.exercise.id,'exam');
$('random').onclick=()=>{const a=EXERCISES.filter(x=>x.id!==sim.exercise.id);requestReset(a[Math.floor(Math.random()*a.length)]?.id||sim.exercise.id,'exam')};
$('powerBtn').onclick=()=>{selected=null;clearFeedback();const s=sim.setPower(!sim.power);refresh();if(s.fault)toast(s.fault);else toast(s.power?'虚拟电源已打开。':'已模拟断电。')};
$('undo').onclick=()=>{const r=sim.remove(sim.wires.length-1);if(r.ok){selected=null;clearFeedback();refresh()}toast(r.message)};
$('clear').onclick=()=>{if(!sim.wires.length)return;confirmDlg('清空本题导线？','将断开虚拟电源并移除本题的全部导线。',()=>{sim.clear();selected=null;clearFeedback();refresh();toast('已清空本题。')})};
const STORE='ddl19:mistakes:v1';
let memory=[];try{const parsed=JSON.parse(localStorage.getItem(STORE)||'[]');if(Array.isArray(parsed))memory=parsed.filter(x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&Array.isArray(x.issues)).slice(0,50)}catch{}
function record(r){memory.unshift({id:sim.exercise.id,title:sim.exercise.title,score:r.score,issues:r.issues.slice(0,3),at:Date.now()});memory.length=Math.min(memory.length,50);try{localStorage.setItem(STORE,JSON.stringify(memory))}catch{}}
$('check').onclick=()=>{const r=sim.check();shownResult=r;const msg=(mode==='exam'?'考试得分 ':'接线评分 ')+r.score+' / 100。'+(r.complete?'拓扑检查通过。请实际操作虚拟按钮观察状态。':r.issues.join(' '));feedback(msg,r.complete&&!sim.fault);if(mode==='exam'&&!r.complete)record(r);toast(r.complete?'接线拓扑通过':'已给出错误原因')};
$('mistakes').onclick=()=>{const body=openDlg('我的错题本','mistakes');body.append(el('p','noticeLine',memory.length?'本机最近 '+memory.length+' 次未满分的提交。':'还没有错题。独立考试的未满分提交会记录在此设备。'));for(const row of memory){const area=el('div','helpBox');area.append(el('b','',row.title+' · '+row.score+' 分'),el('p','',row.issues.join(' ')));const redo=el('button','choice','重做此题');redo.onclick=()=>{closeDlg();if(sim.wires.length||sim.power)confirmDlg('重做错题？','将清空当前接线并重新开始所选考试。',()=>reset(row.id,'exam'));else reset(row.id,'exam')};area.append(redo);body.append(area)}};
function wireDlg(){const body=openDlg('导线清单 · '+sim.wires.length+' 根','wires');if(!sim.wires.length)body.append(el('p','','尚未接线。'));sim.wires.forEach((w,i)=>{const row=el('div','dlrow'),txt=el('span','',''+(i+1)+'. '+terminalLabel(w.a)+' ↔ '+terminalLabel(w.b)),btn=el('button','','移除');btn.disabled=sim.power;btn.onclick=()=>{sim.remove(i);selected=null;clearFeedback();refresh();wireDlg()};row.append(txt,btn);body.append(row)})}
$('wireList').onclick=wireDlg;
let filterGroup='',filterText='';
function drawTermMenu(){const pre=$('dialogBody').scrollTop,body=openDlg('选择虚拟插孔','terms');const info=el('p','noticeLine',selected?'起点：'+terminalLabel(selected)+'。请选择另一端。':'选择本根导线的第一个插孔。');body.append(info);const fl=el('div','filterline'),sg=el('select');sg.id='termGroup';sg.setAttribute('aria-label','筛选器件');addOption(sg,'','全部器件');for(const k of groups.keys())addOption(sg,k,groupName(k));sg.value=filterGroup;const inp=el('input');inp.type='search';inp.id='termSearch';inp.placeholder='搜索名称或虚拟编号';inp.setAttribute('aria-label','搜索虚拟插孔');inp.value=filterText;fl.append(sg,inp);body.append(fl);const content=el('div');body.append(content);
 function filter(){filterGroup=sg.value;filterText=inp.value;content.replaceChildren();let any=false;for(const [k,ids] of groups){if(filterGroup&&filterGroup!==k)continue;const matches=ids.filter(id=>(terminalLabel(id)+' '+id).toLowerCase().includes(filterText.toLowerCase()));if(!matches.length)continue;any=true;content.append(el('h3','',groupName(k)));const grid=el('div','termMenu');for(const id of matches){const b=el('button',id===selected?'sel':mode==='guide'&&hint&&(id===hint.a||id===hint.b)?'suggested':''),i=el('i');i.style.backgroundColor=clr(id);b.dataset.term=id;b.append(i,terminalLabel(id),el('small','',id+' · 仿真编号'));b.onclick=()=>{const had=selected;choose(id);if(!had||selected){drawTermMenu()}else{closeDlg()}};grid.append(b)}content.append(grid)}if(!any)content.append(el('p','','没有匹配的插孔。'))}
 sg.onchange=filter;inp.oninput=filter;filter();body.scrollTop=pre}
$('terminalPick').onclick=()=>{filterText='';filterGroup='';drawTermMenu()};
$('help').onclick=()=>{const body=openDlg('怎样使用这台虚拟工位','help');
 const compatibility=el('div','helpBox'),layoutState=el('p','noticeLine'),auto=el('button','choice','自动适配'),mobile=el('button','choice','强制手机单列'),diag=el('div','helpBox');
 auto.id='layoutAuto';mobile.id='layoutPhone';auto.type='button';mobile.type='button';
 const update=()=>{const d=getLayoutDiagnostics();const forced=d.preference==='phone';auto.setAttribute('aria-pressed',String(!forced));mobile.setAttribute('aria-pressed',String(forced));layoutState.textContent=forced?'已选择手机单列（可随时恢复自动）。':'已选择自动适配。若系统浏览器仍显示电脑布局，请点强制手机单列。';};
 auto.onclick=()=>{setLayoutPreference('auto');update()};mobile.onclick=()=>{setLayoutPreference('phone');update()};
 compatibility.append(el('b','','手机布局兼容'),layoutState,auto,mobile);body.append(compatibility);
 update();
 const details=el('details','helpBox');details.append(el('summary','','视口诊断 · 复制给老师或开发者'),diag);body.append(details);
 mountViewportDiagnostic(diag,()=>({responsive:getLayoutDiagnostics(),camera:renderer?{aspect:camera.aspect,position:camera.position.toArray(),drawingBuffer:renderer.getDrawingBufferSize(new THREE.Vector2()).toArray(),quality,webgl:!contextLost}:null}));
for(const [h,t] of [['01 · 看清实训台','拖动背景旋转，滚轮或双指捏合缩放，右键拖动或双指平移。用「整台视图」菜单聚焦器件或整块面板，房屋图标回到总览。可切换流畅、高清、极致三档画质；DDL-19A 仅供外观观察。'],['02 · 练习接线','在虚拟断电状态，依次点两个插孔，生成一根可见导线。屏幕小时用「选插孔」按器件操作。引导模式高亮当前两端；考试隐藏提示。'],['03 · 观察动作','检查接线后打开虚拟电源。按住 SB 按钮，观察 KM 吸合和电机转动；松开再比较点动和自锁。改线前先模拟断电。'],['04 · 照片与边界','电机端子按照片显示为上 A、B、C，下 Z、X、Y。L/R 是软件左右位置，不是实物端子编号。DDL-19A 已依新增照片精修，仅展示外观，内部通断及尺寸未核验，不开放接线。'],['仅供虚拟教学','本程序不连接任何设备，不替代验电、实物检查和老师现场核验。模型动作、颜色和考试分数都不作为真实高压接线许可。']]){const p=el('div','helpBox');p.append(el('b','',h),el('p','',t));body.append(p)}};
for(const k of groups.keys())addOption($('view'),k,groupName(k));for(const [key,label] of [['panel01','DDL-01 面板'],['panel19','DDL-19 面板'],['panel19a','DDL-19A 外观·待核验'],['motorBody','电机外观'],['km1Detail','KM1 外壳特写'],['km2Detail','KM2 外壳特写'],['km3Detail','KM3 外壳特写·待核验'],['jackDetail','插孔特写']])addOption($('view'),key,label);$('view').onchange=()=>fit($('view').value);$('home').onclick=()=>{$('view').value='';fit('')};$('quality').onchange=()=>applyQuality($('quality').value);$('quality').value=quality;
$('expand').onclick=()=>{document.body.classList.toggle('focused');$('expand').setAttribute('aria-label',document.body.classList.contains('focused')?'退出专注视图':'专注视图');onResize();window.scrollTo({top:0,behavior:'instant'})};window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').open){if(document.body.classList.contains('focused'))$('expand').click();else if(selected){selected=null;refresh()}}});
$('extension-panel').addEventListener('toggle',()=>{if($('extension-panel').open){if(!ext)ext=mountExtensions($('extensions'));else ext.refresh?.()}else{ext?.dispose?.();ext=null;$('extensions').replaceChildren()}});
let last=performance.now(),lastDraw=0;
function frame(t){frameHandle=requestAnimationFrame(frame);if(document.hidden||!renderer||contextLost)return;const dt=Math.min(.07,Math.max(0,(t-last)*.001));last=t;const active=sim.motor;
 if(active&&t-lastDraw<1000/QUALITY[quality].fps)return;if(!needsRender&&!active)return;
 // Circuit topology only changes on UI edges; do not rebuild/solve it per frame.
 const state=sim.getState();labModel.update(state,active?Math.min(.09,Math.max(.001,(t-lastDraw)*.001)):0);updatePins();renderer.render(scene,camera);renderedFrames++;lastDraw=t;needsRender=false}
refresh();if(renderer){onResize();frameHandle=requestAnimationFrame(frame)}
window.lab={get sim(){return sim},get exerciseId(){return sim.exercise.id},get mode(){return mode},get checked(){return shownResult},get stats(){return {frames:renderedFrames,calls:renderer?.info.render.calls||0,triangles:renderer?.info.render.triangles||0,terminals:terms.size,quality,pixelRatio:renderer?.getPixelRatio()||0,drawingBuffer:renderer?renderer.getDrawingBufferSize(new THREE.Vector2()).toArray():null,webgl:!!renderer&&!contextLost,contextLost}},terminalScreen:projected,scene,camera,model:labModel,choose,refresh,fit};
