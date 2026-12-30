// V2.0 R2 visual-only independent Geometry Lock / regression. Uses real vendored Three.js geometry,
// world transforms and Raycaster. Only the canvas label painter is no-op (no GPU or visual claim).
// Run: node qa/geometry-lock.mjs /path/to/frozen-v1.0.1 /path/to/v2 > qa/geometry-lock-results.json
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const baseline=path.resolve(process.argv[2]||path.join(here,'../../ddl19-refinement-20261230'));
const candidate=path.resolve(process.argv[3]||path.join(here,'..'));
const baselineIsR1=fs.existsSync(path.join(baseline,'model.mjs'))&&fs.readFileSync(path.join(baseline,'model.mjs'),'utf8').includes('function setDetail(');
const EPS=1e-8, failures=[], checks=[];
const record=(id,ok,detail)=>{checks.push({id,pass:!!ok,detail});if(!ok)failures.push({id,detail})};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const maxDiff=(a,b)=>a.length===b.length?Math.max(0,...a.map((x,i)=>Number.isFinite(x)&&Number.isFinite(b[i])?Math.abs(x-b[i]):Infinity)):Infinity;
const arr=v=>v.toArray();
const sha=(p)=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
// Stub Canvas2D painting only. The real geometries/scene objects remain unchanged.
// Font shapes/pixels/UVs/textures/rendering/interaction are NOT tested by this script.
globalThis.document={createElement(tag){if(tag==='canvas')return {width:0,height:0,getContext(){return new Proxy({measureText(t){return {width:String(t).length}},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}},{get(o,k){return k in o?o[k]:(()=>{})}})}};throw Error('Unexpected document element '+tag)}};
const load=(dir,name)=>import(pathToFileURL(path.join(dir,name)).href);
const immutable=['circuit.mjs','circuit.test.mjs','extensions.mjs','extension.test.mjs','vendor/three.module.js','vendor/three.core.js','vendor/OrbitControls.js','vendor/GLTFExporter.js'];
const watched=['model.mjs','app.mjs','DDL19-Lab.glb','DDL19-Offline.html',...immutable];
const hashWatch=()=>Object.fromEntries(watched.map(name=>[name,{baseline:{sha256:sha(path.join(baseline,name)),bytes:fs.statSync(path.join(baseline,name)).size},candidate:{sha256:sha(path.join(candidate,name)),bytes:fs.statSync(path.join(candidate,name)).size}}]));
const initialArtifacts=hashWatch();
for(const rel of immutable){const b=sha(path.join(baseline,rel)),c=sha(path.join(candidate,rel));record('immutable:'+rel,b===c,{baselineSHA256:b,candidateSHA256:c})}

function extractOne(source,marker){const lines=source.split('\n');return lines.find(l=>l.startsWith(marker))||null}
function extractChoose(source){const a=source.indexOf('function choose(id)');const b=source.indexOf('\nfunction setButton(',a);return a>=0&&b>=0?source.slice(a,b):null}
if(baselineIsR1){
 const l=fs.readFileSync(path.join(baseline,'app.mjs'),'utf8'),r=fs.readFileSync(path.join(candidate,'app.mjs'),'utf8');
 const markers=['function setButton(','function releaseButtons(','function reset(','function requestReset(','function record(','function wireDlg(','$(\'powerBtn\').onclick','$(\'undo\').onclick','$(\'clear\').onclick','$(\'check\').onclick','$(\'random\').onclick','$(\'exercise\').onchange'];
 const same=markers.map(m=>({marker:m,preserved:!!extractOne(l,m)&&extractOne(l,m)===extractOne(r,m)}));
 same.push({marker:'function choose(id) entirety',preserved:!!extractChoose(l)&&extractChoose(l)===extractChoose(r)});
 record('R1 operation handlers preserved (source exact)',same.every(x=>x.preserved),same);
}
const [bt,ct]=await Promise.all([load(baseline,'circuit.mjs'),load(candidate,'circuit.mjs')]);
record('seven exercises unchanged',bt.EXERCISES.length===7&&ct.EXERCISES.length===7&&equal(bt.EXERCISES,ct.EXERCISES),ct.EXERCISES.map(e=>({id:e.id,title:e.title,steps:e.steps.length})));
record('ordered 50 logic IDs unchanged',bt.TERMINAL_IDS.length===50&&equal(bt.TERMINAL_IDS,ct.TERMINAL_IDS),ct.TERMINAL_IDS);

function objs(root,pred){const out=[];root.traverse(o=>{if(pred(o))out.push(o)});return out}
function matrix(o){o.updateWorldMatrix(true,false);return {local:o.matrix.toArray(),world:o.matrixWorld.toArray(),position:arr(o.getWorldPosition(new o.position.constructor()))}}
function plainBounds(T,o){const b=new T.Box3().setFromObject(o);return {min:arr(b.min),max:arr(b.max),size:arr(b.getSize(new T.Vector3()))}}
function visibleThroughParents(o){for(let n=o;n;n=n.parent)if(!n.visible)return false;return true}
function metric(T,root){let nodes=0,meshes=0,triangles=0,visibleMeshes=0,visibleTriangles=0,colors=new Set();root.traverse(o=>{nodes++;if(o.isMesh){meshes++;const t=(o.geometry.index?.count||o.geometry.attributes.position?.count||0)/3;triangles+=t;if(visibleThroughParents(o)&&o.material?.visible!==false){visibleMeshes++;visibleTriangles+=t;colors.add(o.material.uuid)}}});return {nodes,meshes,visibleMeshes,triangles,visibleTriangles,visibleMaterials:colors.size,bounds:plainBounds(T,root)}}
function fingerprints(T,lab){
 const results={};const v=new T.Vector3();
 const round=x=>Math.round(x*1e8); // signed zero canonical, 1e-8 illustrative units
 for(const [key,parent] of Object.entries(lab.components)){
  const triangles=[];
  parent.traverse(o=>{if(!o.isMesh||!visibleThroughParents(o)||o.material?.visible===false)return;
   const g=o.geometry,p=g.attributes.position,idx=g.index;const pts=[];
   for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);pts.push(arr(v).map(round).join(','))}
   for(let j=0;j<(idx?.count||p.count);j+=3){const k=[0,1,2].map(n=>pts[idx?idx.getX(j+n):j+n]);triangles.push(k.sort().join('/'))}
  });
  triangles.sort();results[key]={triangles:triangles.length,sha256:crypto.createHash('sha256').update(triangles.join('\n')).digest('hex')};
 }
 return results;
}
function snapshot(T,lab){
 lab.root.updateMatrixWorld(true);
 const triangleFingerprints=fingerprints(T,lab);
 const groups={};
 const add=(key,o)=>{if(o)groups[key]=matrix(o)};
 add('root',lab.root);
 for(const [id,o] of Object.entries(lab.components))add('component:'+id,o);
 add('rotor',lab.rotor);
 const mp=objs(lab.components.motor,o=>o.isGroup&&o.name.includes('电机端子盒'));
 if(mp.length===1)add('motor terminal plate',mp[0]);
 const rc=objs(lab.components.ddl19,o=>o.isGroup&&/^KM[12] 接触器外形/.test(o.name));
 for(const o of rc)add('contactor body:'+o.name.split(' ')[0],o);
 const terminals={};
 for(const [id,t] of lab.terminals){terminals[id]={anchor:arr(t.position),hit:matrix(t.mesh),bounds:plainBounds(T,t.mesh),label:t.label,module:t.module,color:t.color,physicalNote:t.physicalNote,terminalId:t.mesh.userData.terminalId,virtualId:t.mesh.userData.virtualId,hitMaterialVisible:t.mesh.material?.visible};}
 const buttons={};
 for(const [id,o] of lab.buttons){buttons[id]={...matrix(o),bounds:plainBounds(T,o),buttonId:o.userData.buttonId};}
 const statePivots=objs(lab.root,o=>/^虚拟触点示教片｜/.test(o.name));
 // Contact names intentionally repeat NO indications; stable keys by name then local vertical row.
 statePivots.sort((a,b)=>a.name.localeCompare(b.name)||b.position.y-a.position.y||a.position.x-b.position.x||a.position.z-b.position.z);
 const seen={};const pulses=[];
 for(const p of statePivots){const k=p.name+' #'+(seen[p.name]=(seen[p.name]||0)+1);const blades=objs(p,o=>o.name==='仿真分合指示');pulses.push({k,p,blades});}
 const meshSignatures=objs(lab.root,o=>o.isMesh&&visibleThroughParents(o)&&o.material?.visible!==false).map(o=>{
   const a=o.geometry.attributes.position; const p=new Float32Array(a.count*3);
   for(let i=0;i<a.count;i++){p[i*3]=a.getX(i);p[i*3+1]=a.getY(i);p[i*3+2]=a.getZ(i);}
   return [o.name||'',a.count,crypto.createHash('sha256').update(Buffer.from(p.buffer)).digest('hex')].join('|')
 }).sort();
 const contactState={}; // each position and rotation; compare at rest
 for(const {k,p,blades} of pulses)contactState[k]={pivot:matrix(p),blade:blades.length===1?matrix(blades[0]):null,bladeCount:blades.length};
 const powerLamps=objs(lab.components.power,o=>o.name==='状态指示灯').sort((a,b)=>b.position.y-a.position.y||a.position.x-b.position.x);
 const coilLamps=objs(lab.components.ddl19,o=>o.name==='状态指示灯').sort((a,b)=>a.position.x-b.position.x);
 const passiveLamps=objs(lab.components.ddl19a,o=>o.name==='状态指示灯').sort((a,b)=>a.position.x-b.position.x);
 const slides=objs(lab.components.ddl19,o=>o.name==='吸合指示滑块').sort((a,b)=>b.getWorldPosition(new T.Vector3()).y-a.getWorldPosition(new T.Vector3()).y);
 const visualStates=[]; // 32 arbitrary visualization states (not circuit states)
 for(let n=0;n<32;n++){
   const coils=[Boolean(n&1),Boolean(n&2)],pressed=[Boolean(n&4),Boolean(n&8),Boolean(n&16)];
   lab.update({power:!!n,coils,pressed,motor:false,direction:0},0);lab.root.updateMatrixWorld(true);
   const contacts=pulses.map(({k,p,blades})=>({k,local:arr(p.rotation).slice(0,3),bladeWorld:blades.length===1?matrix(blades[0]).world:null,closed:Math.abs(p.rotation.z)<EPS}));
   const caps=[...lab.buttons.entries()].map(([id,o])=>({id,world:matrix(o).world}));
   const expected=contacts.map(x=>{const match=x.k.match(/｜(KM|SB)(\d) (常开|常闭)/);if(!match)return false;const actual=(match[1]==='KM'?coils:pressed)[Number(match[2])-1];return x.closed===(match[3]==='常闭'?!actual:actual)});
   visualStates.push({coils,pressed,contacts,caps,powerLamps:powerLamps.map(o=>o.material.emissiveIntensity),coilLamps:coilLamps.map(o=>o.material.emissiveIntensity),passiveLamps:passiveLamps.map(o=>o.material.emissiveIntensity),slideCenters:slides.map(o=>arr(o.getWorldPosition(new T.Vector3()))),expectedOK:expected.every(Boolean),closedCount:contacts.filter(x=>x.closed).length});
 }
 lab.update({power:false,coils:[false,false],pressed:[false,false,false],motor:false,direction:0},0);
 let rotationTrace=[];
 for(const [motor,direction,dt] of [[true,1,.04],[true,1,.06],[false,0,.05],[true,-1,.04],[false,0,.2]]){
   lab.update({motor,direction,power:motor,coils:[false,false],pressed:[false,false,false]},dt);rotationTrace.push(lab.rotor.rotation.x);
 }
 lab.root.updateMatrixWorld(true);
 return {groups,terminals,buttons,meshSignatures,triangleFingerprints,contactState,visualStates,rotationTrace,stats:metric(T,lab.root),
   componentStats:Object.fromEntries(Object.entries(lab.components).map(([key,o])=>[key,metric(T,o)])),focus:lab.focus,
   allTerminalUserData:objs(lab.root,o=>o.userData.terminalId).map(o=>o.userData.terminalId),
   allButtonUserData:objs(lab.root,o=>o.userData.buttonId).map(o=>o.userData.buttonId)};
}
async function make(dir){
 const T=await load(dir,'vendor/three.module.js');const {buildLab}=await load(dir,'model.mjs');const scene=new T.Scene();const lab=buildLab(T,scene);
 const snap=snapshot(T,lab);return {T,lab,snap};
}
let b,c;
try{b=await make(baseline);c=await make(candidate)}catch(e){record('model build',false,String(e?.stack||e));console.log(JSON.stringify({method:'Three.js runtime model (no visual output)',checks,failures},null,2));process.exit(1)}
record('model build',true,'Real Three.js buildLab completed twice.');
// R1 visual-only starting point; strict groups/anchors are always compared.
// Original geometry was intentionally refined in R1, so compare actual world-space
// triangle multiset only as a strict gate when starting from R1.
const structuralComparison={};
for(const k of Object.keys(b.snap.triangleFingerprints))structuralComparison[k]={baseline:b.snap.triangleFingerprints[k],candidate:c.snap.triangleFingerprints[k],identical:equal(b.snap.triangleFingerprints[k],c.snap.triangleFingerprints[k])};
if(baselineIsR1)record('R1→R2 actual triangle fingerprints measured (authorized local geometry changes)',Object.keys(structuralComparison).length===5&&Object.values(structuralComparison).every(x=>x.baseline.triangles>0&&x.candidate.triangles>0),{comparison:structuralComparison,note:'Positive evidence of measured changes, NOT a claim that full visible geometry stayed identical. Protected object transforms are gated separately; local bevel, handle, jack, contactor and passive internal shapes are authorized.'});
const bs=b.snap,cs=c.snap;
record('protected group keys',equal(Object.keys(bs.groups).sort(),Object.keys(cs.groups).sort())&&Object.keys(bs.groups).length===10,{baseline:Object.keys(bs.groups),candidate:Object.keys(cs.groups)});
const groupDiff={};
for(const [key,v] of Object.entries(bs.groups)){
 const w=cs.groups[key],local=w?maxDiff(v.local,w.local):null,world=w?maxDiff(v.world,w.world):null;
 groupDiff[key]={localMaxAbs:local,worldMaxAbs:world,baselineOrigin:v.position,candidateOrigin:w?.position};
 record('group:'+key,!!w&&local<=EPS&&world<=EPS,groupDiff[key]);
}
record('50 model IDs match circuit ID set',equal(Object.keys(cs.terminals).sort(),ct.TERMINAL_IDS.slice().sort())&&Object.keys(cs.terminals).length===50&&equal(Object.keys(bs.terminals).sort(),Object.keys(cs.terminals).sort()),Object.keys(cs.terminals));
record('no unlisted pick proxies / terminalId',equal(cs.allTerminalUserData.slice().sort(),ct.TERMINAL_IDS.slice().sort()),cs.allTerminalUserData);
record('3 model button IDs',equal(Object.keys(cs.buttons).sort(),['B1','B2','B3'])&&equal(cs.allButtonUserData.slice().sort(),['B1','B2','B3']),cs.allButtonUserData);
let maxAnchor=0,maxHit=0;
for(const [id,v] of Object.entries(bs.terminals)){
 const w=cs.terminals[id];
 const anchor=w?maxDiff(v.anchor,w.anchor):null,hit=w?maxDiff(v.hit.world,w.hit.world):null;
 if(w){maxAnchor=Math.max(maxAnchor,anchor);maxHit=Math.max(maxHit,hit);}
 const metadata=['label','module','color','physicalNote','terminalId','virtualId','hitMaterialVisible'];
 const changed=metadata.filter(k=>v[k]!==w?.[k]);
 const bbox=w?Math.max(maxDiff(v.bounds.min,w.bounds.min),maxDiff(v.bounds.max,w.bounds.max)):null;
 record('terminal:'+id,!!w&&anchor<=EPS&&hit<=EPS&&bbox<=EPS&&changed.length===0,{baselineAnchor:v.anchor,candidateAnchor:w?.anchor,anchorMaxAbs:anchor,hitMatrixMaxAbs:hit,hitBoundsMaxAbs:bbox,metadataChanged:changed});
}
record('terminal maximum differences',maxAnchor<=EPS&&maxHit<=EPS,{maxAnchor,maxHit,units:'model units (illustrative, NOT mm)'});
for(const [id,v] of Object.entries(bs.buttons)){
 const w=cs.buttons[id],d=w?maxDiff(v.world,w.world):null;
 // Button cap may be refined, but center/world transform remains locked.
 record('button:'+id,!!w&&d<=EPS&&w.buttonId===id,{baselineCenter:v.position,candidateCenter:w?.position,worldMaxAbs:d,baselineBounds:v.bounds,candidateBounds:w?.bounds});
}
record('18 moving contact pivots',Object.keys(bs.contactState).length===18&&equal(Object.keys(bs.contactState),Object.keys(cs.contactState)),Object.keys(cs.contactState));
for(const [id,v] of Object.entries(bs.contactState)){
 const w=cs.contactState[id],diff=w?maxDiff(v.pivot.world,w.pivot.world):null,bladeDiff=w&&w.blade&&v.blade?maxDiff(v.blade.world,w.blade.world):null;
 record('contact:'+id,!!w&&w.bladeCount===1&&diff<=EPS&&bladeDiff!==null&&bladeDiff<=EPS,{pivotMaxAbs:diff,bladeMaxAbs:bladeDiff});
}
for(let i=0;i<32;i++){
 const bi=bs.visualStates[i],ci=cs.visualStates[i];
 const contactDiff=bi.contacts.map((x,j)=>{const y=ci.contacts[j];return !y||x.k!==y.k||x.closed!==y.closed||!x.bladeWorld||!y.bladeWorld?Infinity:Math.max(maxDiff(x.local,y.local),maxDiff(x.bladeWorld,y.bladeWorld))});
 const capDiff=bi.caps.map(x=>{const y=ci.caps.find(y=>x.id===y.id);return y?maxDiff(x.world,y.world):Infinity});
 const diff=Math.max(0,...contactDiff,...capDiff);record('render-fixture-state:'+i,bi.expectedOK&&ci.expectedOK&&diff<=EPS,{coils:ci.coils,pressed:ci.pressed,closedContactCount:ci.closedCount,maxDiff:diff});
}
function verifyIndicators(s){
 const off=s.visualStates[0],activePower=s.visualStates[4];
 const pCount=activePower.powerLamps.filter((x,i)=>x>off.powerLamps[i]).length;
 const coilOK=s.visualStates.every((v,i)=>v.coilLamps.length===2&&v.coilLamps.every((x,k)=>v.coils[k]?(x>off.coilLamps[k]):(x===off.coilLamps[k])));
 const stablePassive=s.visualStates.every(v=>equal(v.passiveLamps,off.passiveLamps));
 const slideOK=s.visualStates.every(v=>v.slideCenters.length===2&&v.slideCenters.every((p,k)=>v.coils[k]?(p[1]<off.slideCenters[k][1]):(maxDiff(p,off.slideCenters[k])<=EPS)));
 return {poweredLampCount:pCount,totalPowerLamps:off.powerLamps.length,coilOK,passiveStable:stablePassive,passiveLampCount:off.passiveLamps.length,slideOK,off:{power:off.powerLamps,coil:off.coilLamps,slides:off.slideCenters}};
}
const ib=verifyIndicators(bs),ic=verifyIndicators(cs);
record('indicator and contactor slide state coupling',ib.poweredLampCount===3&&ic.poweredLampCount===3&&ib.coilOK&&ic.coilOK&&ic.passiveStable&&ic.slideOK,{baseline:ib,candidate:ic});
record('rotor direction / coast state',maxDiff(bs.rotationTrace,cs.rotationTrace)<=EPS&&cs.rotationTrace[0]>0&&cs.rotationTrace[1]>cs.rotationTrace[0]&&cs.rotationTrace[1]===cs.rotationTrace[2]&&cs.rotationTrace[3]<cs.rotationTrace[2]&&cs.rotationTrace[4]===cs.rotationTrace[3],{baseline:bs.rotationTrace,candidate:cs.rotationTrace});
record('fixed focus centers',equal(bs.focus,cs.focus),{baseline:bs.focus,candidate:cs.focus});
// V2 plate interference repair: use actual mesh world bounds of face and backing
// from stage-2 model materials. Positive clearance = no overlap in X, negative = overlap.
function plateClearance(obj){
 // Find actual large primary plate/backing mesh by its spatial extent, independent
 // of material name. Rounded edges and chamfers are included in true world AABB.
 const {T,lab}=obj;
 function get(type){const results={},selected={};
  for(const k of ['power','ddl19','ddl19a']){
   const group=lab.components[k],matches=[];
   for(const mesh of group.children.filter(o=>o.isMesh)){
    mesh.geometry.computeBoundingBox();
    mesh.updateMatrix();const local=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix),size=local.getSize(new T.Vector3()),center=local.getCenter(new T.Vector3());
    if(size.x<2.1||size.y<2.7||Math.abs(center.x)>.2||Math.abs(center.y)>.2||local.max.z>.018)continue;
    const isBacking=local.min.z<-.15&&size.z>.12&&size.z<.3;
    const isFace=local.min.z>-.15&&local.min.z<-.03&&size.z>.035&&size.z<.15;
    if(type==='face'?isFace:isBacking)matches.push({mesh,local});
   }
   if(matches.length!==1)return {error:'expected one actual board mesh',device:k,matchCount:matches.length,candidates:matches.map(x=>x.mesh.name)};
   results[k]=plainBounds(T,matches[0].mesh);selected[k]=matches[0].mesh.name;
  }
  return {boards:results,selected,powerToDDL19:results.ddl19.min[0]-results.power.max[0],ddl19ToDDL19A:results.ddl19a.min[0]-results.ddl19.max[0]};
 }
 return {face:get('face'),backing:get('backing')};
}
const bc=plateClearance(b),cc=plateClearance(c);
const sameClearance=['face','backing'].every(k=>['powerToDDL19','ddl19ToDDL19A'].every(q=>Math.abs(bc[k][q]-cc[k][q])<=EPS));
record('local panel clearance repair independently measured',cc.face.powerToDDL19>=0&&cc.backing.powerToDDL19>=0&&cc.face.ddl19ToDDL19A>=0&&cc.backing.ddl19ToDDL19A>=0,{baseline:bc,candidate:cc,fromR1:baselineIsR1,sameClearance,units:'illustrative model units'});

// Replicate V1.0.1 app's fit & occlusion gate with real Three.js CPU raycasting.
// This is regression of geometry sight lines, NOT an actual browser click test.
function rayProbe(T,lab){
 const groups=new Map(),ray=new T.Raycaster(),selectable=[],idByObj=new Map(),termSet=new Set();
 function index(o,id,terminal){selectable.push(o);o.traverse(n=>{idByObj.set(n,id);if(terminal)termSet.add(n)})}
 for(const [id,t] of lab.terminals){const k=id.split('.')[0];if(!groups.has(k))groups.set(k,[]);groups.get(k).push(id);index(t.mesh,id,true);}
 for(const [id,o] of lab.buttons)index(o,'button:'+id,false);
 const camera=new T.PerspectiveCamera(36,1,.025,150),results=[];
 const modes=[['wide',1.65],['narrow',.8]];
 for(const [profile,aspect] of modes)for(const zoom of ['focused','overview']){
  camera.aspect=aspect;camera.updateProjectionMatrix();
  function fit(k){
   const full=zoom==='overview'||!groups.has(k);
   let center=new T.Vector3(0,1.66,.62),bw=11.5,bh=5.4;
   if(!full){const bounds=new T.Box3();for(const id of groups.get(k))bounds.expandByPoint(lab.terminals.get(id).position);center=bounds.getCenter(new T.Vector3());const s=bounds.getSize(new T.Vector3());bw=Math.max(1.5,s.x+.9);bh=Math.max(1.15,s.y+1.25);if(k==='M'){bw=Math.max(2,bw);bh=Math.max(1.8,bh)}}
   const d=1.04*Math.max(bh/(2*Math.tan(camera.fov*Math.PI/360)),bw/(aspect*2*Math.tan(camera.fov*Math.PI/360)))+(full?.85:.5);
   const dir=!full&&k==='M'?new T.Vector3(.01,1,.75).normalize():new T.Vector3(.105,.21,1).normalize();
   camera.position.copy(center).addScaledVector(dir,d);camera.lookAt(center);camera.updateMatrixWorld(true);
  }
  function check(id,k,pos){
   fit(k);const p=pos.clone().project(camera);let hit=null,occlusion=null,raw=null;
   const visible=Math.abs(p.x)<=1&&Math.abs(p.y)<=1&&p.z>=-1&&p.z<=1;
   if(visible){
    ray.setFromCamera(new T.Vector2(p.x,p.y),camera);
    const candidate=ray.intersectObjects(selectable,true)[0];
    if(candidate){raw=idByObj.get(candidate.object)||null;const occ=ray.intersectObject(lab.root,true).find(h=>{const o=h.object;if(!visibleThroughParents(o)||termSet.has(o))return false;const m=Array.isArray(o.material)?o.material:[o.material];return m.some(x=>x&&x.visible!==false&&!x.transparent)});
     if(occ&&occ.distance<candidate.distance-.015)occlusion=occ.object.name;else hit=raw;}
   }
   results.push({profile,zoom,id,projected:arr(p),visible,hit,raw,occlusion,pass:hit===id});
  }
  lab.update({motor:false,coils:[false,false],pressed:[false,false,false]},0);lab.root.updateMatrixWorld(true);
  for(const [id,t] of lab.terminals)check(id,id.split('.')[0],t.position);
  for(const [id,o] of lab.buttons)check('button:'+id,id,o.getWorldPosition(new T.Vector3()));
 }
 return results;
}
const br=rayProbe(b.T,b.lab),cr=rayProbe(c.T,c.lab);
const rayKey=r=>[r.profile,r.zoom,r.id].join('|');
const brBy=new Map(br.map(r=>[rayKey(r),r])),crBy=new Map(cr.map(r=>[rayKey(r),r]));
const regressions=br.filter(r=>r.pass&&!crBy.get(rayKey(r))?.pass).map(r=>({baseline:r,candidate:crBy.get(rayKey(r))||null}));
const improvements=cr.filter(r=>r.pass&&!brBy.get(rayKey(r))?.pass);
const inherited=cr.filter(r=>!r.pass&&!brBy.get(rayKey(r))?.pass);
record('no new geometric pickup occlusion',regressions.length===0,{viewsPerModel:br.length,baselinePass:br.filter(r=>r.pass).length,candidatePass:cr.filter(r=>r.pass).length,regressions,improvements,inherited});
const focusFailure=cr.filter(r=>r.zoom==='focused'&&!r.pass);
const quality=[];
if(typeof c.lab.setDetail==='function'){
 for(const mode of ['smooth','high','ultra','smooth','high']){
  c.lab.setDetail(mode);c.lab.update({power:false,pressed:[false,false,false],coils:[false,false],motor:false,direction:0},0);c.lab.root.updateMatrixWorld(true);
  const t=[...c.lab.terminals].map(([id,e])=>({id,anchor:maxDiff(arr(e.position),cs.terminals[id].anchor),hit:maxDiff(matrix(e.mesh).world,cs.terminals[id].hit.world),ancestorVisible:visibleThroughParents(e.mesh)}));
  const b=[...c.lab.buttons].map(([id,e])=>({id,diff:maxDiff(matrix(e).world,cs.buttons[id].world),ancestorVisible:visibleThroughParents(e)}));
  const p=objs(c.lab.root,o=>/^虚拟触点示教片｜/.test(o.name)).map(o=>({name:o.name,ancestorVisible:visibleThroughParents(o),blade:objs(o,o=>o.name==='仿真分合指示').every(visibleThroughParents)}));
  const visibleStats=metric(c.T,c.lab.root);
  quality.push({mode,terminalOK:t.length===50&&t.every(x=>x.anchor<=EPS&&x.hit<=EPS&&x.ancestorVisible),buttonOK:b.length===3&&b.every(x=>x.diff<=EPS&&x.ancestorVisible),contactsOK:p.length===18&&p.every(x=>x.ancestorVisible&&x.blade),visibleMeshCount:visibleStats.visibleMeshes,visibleTriangles:visibleStats.visibleTriangles});
 }
}
record('quality switching preserves 50 terminal anchors and all button/contact accessibility',quality.length===5&&quality.every(x=>x.terminalOK&&x.buttonOK&&x.contactsOK)&&quality[0].visibleMeshCount<quality[1].visibleMeshCount&&quality[3].visibleMeshCount===quality[0].visibleMeshCount&&quality[4].visibleMeshCount===quality[1].visibleMeshCount,quality);
// Read exact unmodified app hit function. Run with real T.Raycaster and small
// mocked renderer bounds; a synthetic occluder is inserted only in this disposable scene.
// This is a CPU unit fixture, NOT an actual pointer event or visual output.
function hiddenPickFixture(obj,dir){
 const {T,lab}=obj,source=fs.readFileSync(path.join(dir,'app.mjs'),'utf8'),start=source.indexOf('function hit(x,y)'),end=source.indexOf('\nfunction projected(',start);
 if(start<0||end<0)throw Error('app.hit boundary not found');
 const actual=source.slice(start,end),ndc=new T.Vector2(),ray=new T.Raycaster(),camera=new T.PerspectiveCamera(36,1,.025,150),drawables=[],terminalByObject=new Map(),buttonByObject=new Map(),renderer={domElement:{getBoundingClientRect:()=>({left:0,top:0,width:800,height:800})}};
 for(const [id,t] of lab.terminals){drawables.push(t.mesh);t.mesh.traverse(o=>terminalByObject.set(o,id))}
 for(const [id,t] of lab.buttons){drawables.push(t);t.traverse(o=>buttonByObject.set(o,id))}
 const hit=new Function('renderer','contextLost','ndc','ray','camera','drawables','labModel','terminalByObject','buttonByObject',actual+'; return hit;')(renderer,false,ndc,ray,camera,drawables,lab,terminalByObject,buttonByObject);
 const id='P.U',anchor=lab.terminals.get(id).position.clone();
 camera.position.copy(anchor).add(new T.Vector3(0,.5,3));camera.lookAt(anchor);camera.updateMatrixWorld(true);
 lab.root.updateMatrixWorld(true);const before=hit(400,400);
 const parent=new T.Group();const mesh=new T.Mesh(new T.BoxGeometry(.28,.28,.28),new T.MeshBasicMaterial({color:0x804020}));
 mesh.position.copy(camera.position.clone().lerp(anchor,.5));parent.add(mesh);lab.root.add(parent);parent.visible=false;lab.root.updateMatrixWorld(true);
 const hidden=hit(400,400);parent.visible=true;lab.root.updateMatrixWorld(true);const visible=hit(400,400);
 parent.remove(mesh);lab.root.remove(parent);mesh.geometry.dispose();mesh.material.dispose();lab.root.updateMatrixWorld(true);
 const after=hit(400,400);
 return {id,before,hidden,visible,after,hiddenChildVisible:mesh.visible,actualAppHitSHA256:crypto.createHash('sha256').update(actual).digest('hex')};
}
try{
 const hiddenB=hiddenPickFixture(b,baseline),hiddenC=hiddenPickFixture(c,candidate);
 record('actual app.hit hidden ancestor / visible occluder fixture',hiddenC.before?.term==='P.U'&&hiddenC.hidden?.term==='P.U'&&hiddenC.visible===null&&hiddenC.after?.term==='P.U'&&(!baselineIsR1||(hiddenB.hidden?.term==='P.U'&&hiddenB.visible===null)),{baseline:hiddenB,candidate:hiddenC,method:'actual app hit source; CPU Raycaster; parent hidden vs visible in transient scene'});
}catch(e){record('actual app.hit hidden ancestor / visible occluder fixture',false,String(e?.stack||e))}
// Independently run the exact production buildWires/buildLeadGeometry with real
// Simulator connections; intercept only CatmullRomCurve3 construction to measure
// the centerline. This does not simulate clicks or WebGL frames.
function wireFixture(obj,dir,circuit,{isR2,allQualities}){
 const {T,lab}=obj,source=fs.readFileSync(path.join(dir,'app.mjs'),'utf8');
 const start=source.indexOf(isR2?'function buildLeadGeometry(':'function buildWires('),end=source.indexOf('\nfunction toast(',start);
 const qStart=source.indexOf('const QUALITY='),qEnd=source.indexOf(';',qStart);
 if(start<0||end<0||qStart<0||qEnd<0)throw Error('Cannot locate production wire or quality source');
 const qualitySource=source.slice(qStart,qEnd+1),actual=source.slice(start,end),paths=[],wireLayer=new T.Group();
 class TraceCurve extends T.CatmullRomCurve3{
  constructor(points,...rest){super(points,...rest);paths.push({points:points.map(v=>arr(v)),closed:this.closed,curveType:this.curveType})}
 }
 const THREE={...T,CatmullRomCurve3:TraceCurve};
 const cases=[],routeFingerprints={};
 for(const ex of circuit.EXERCISES){
  const sim=new circuit.Simulator(ex.id);for(const step of ex.steps){const result=sim.connect(step.a,step.b,step.color);if(!result.ok)throw Error('Reference wire API failed '+ex.id)}
  const f=new Function('THREE','sim','terms','wireLayer','renderer',qualitySource+'; let quality="high",wireSignature="",needsRender=false;'+actual+';return {buildWires,setQuality(q){quality=q}};')(THREE,sim,lab.terminals,wireLayer,null);
  for(const q of allQualities?['smooth','high','ultra']:['high']){
   f.setQuality(q);paths.length=0;f.buildWires();const ws=sim.wires,wireMeshes=wireLayer.children;
   const route=paths.map(x=>x);let routeOK=route.length===ws.length,maxCapDiff=0,metaOK=true,finite=true,triangles=0;
   const exactGeometryFixtures=[];
   for(let i=0;i<ws.length;i++){
    const {a,b}=ws[i],p=lab.terminals.get(a).position.toArray(),v=lab.terminals.get(b).position.toArray(),m=wireMeshes[i],r=route[i];if(!m||!r){routeOK=false;continue}
    routeOK=routeOK&&r.points.length===5&&maxDiff(r.points[0],p)<=EPS&&maxDiff(r.points[4],v)<=EPS&&r.curveType==='centripetal'&&!r.closed;
    const g=m.geometry,attr=g.getAttribute('position'),normal=g.getAttribute('normal'),indices=g.index;
    triangles+=(indices?.count||attr.count)/3;
    if(isR2){
      const aCap=[attr.getX(attr.count-2),attr.getY(attr.count-2),attr.getZ(attr.count-2)],bCap=[attr.getX(attr.count-1),attr.getY(attr.count-1),attr.getZ(attr.count-1)];
      maxCapDiff=Math.max(maxCapDiff,maxDiff(aCap,p),maxDiff(bCap,v));
      metaOK=metaOK&&m.userData.a===a&&m.userData.b===b&&equal(m.userData.anchorA,p)&&equal(m.userData.anchorB,v)&&g.getAttribute('color')?.count===attr.count;
    }
    finite=finite&&!!indices&&!!normal&&Array.from(attr.array).every(Number.isFinite)&&Array.from(normal.array).every(Number.isFinite)&&indices.array.every(j=>j>=0&&j<attr.count);
    exactGeometryFixtures.push(m);
   }
   routeFingerprints[ex.id+':'+q]=crypto.createHash('sha256').update(JSON.stringify(route)).digest('hex');
   let cacheOK=true;
   if(isR2){paths.length=0;f.buildWires();cacheOK=paths.length===0&&exactGeometryFixtures.every((o,i)=>wireLayer.children[i]===o)}
   cases.push({exercise:ex.id,quality:q,wireCount:ws.length,meshCount:wireMeshes.length,routeOK,maxCapDiff,metaOK,finite,cacheOK,triangles});
  }
  const beforeClear=wireLayer.children.slice();let disposedGeometry=0,disposedMaterial=0;
  for(const m of beforeClear){m.geometry.addEventListener('dispose',()=>disposedGeometry++);m.material.addEventListener('dispose',()=>disposedMaterial++)}
  sim.clear();f.buildWires();
  if(wireLayer.children.length||disposedGeometry!==beforeClear.length||disposedMaterial!==beforeClear.length)throw Error('Clear/rebuild disposal regression '+ex.id);
 }
 return {cases,routeFingerprints,sourceSHA256:crypto.createHash('sha256').update(actual).digest('hex')};
}
if(baselineIsR1){
 try{
  const wb=wireFixture(b,baseline,bt,{isR2:false,allQualities:false}),wc=wireFixture(c,candidate,ct,{isR2:true,allQualities:true});
  const expected=bt.EXERCISES.reduce((n,e)=>n+e.steps.length,0);let routeSame=true;
  for(const row of wc.cases)routeSame=routeSame&&wc.routeFingerprints[row.exercise+':'+row.quality]===wb.routeFingerprints[row.exercise+':high'];
  record('R1→R2 production wire centerline and caps / cache / clear fixtures',wb.cases.length===7&&wc.cases.length===21&&wc.cases.reduce((n,x)=>n+x.wireCount,0)===3*expected&&routeSame&&wc.cases.every(x=>x.routeOK&&x.wireCount===x.meshCount&&x.maxCapDiff<=1e-6&&x.metaOK&&x.finite&&x.cacheOK),{baseline:wb,candidate:wc,routeSame,totalR2WireInstances:wc.cases.reduce((n,x)=>n+x.wireCount,0),scope:'exact app geometry functions; source Simulator.connect for reference wires; static CPU geometry, no DOM mouse events; FLOAT32 vertex quantization <=1e-6 model units'});
 }catch(e){record('R1→R2 production wire centerline and caps / cache / clear fixtures',false,String(e?.stack||e))}
}
// Absolute reachability is reported; existing baseline occlusions are not a new regression.
const reachability={status:focusFailure.length?'PARTIAL: some focus-center sight lines occluded (existing or regression; see no-new-occlusion gate)':'all focus-center probes pass',focusFailure};

// A saved GLB intentionally excludes terminal hit proxies. Check header, protected hierarchy/shape.
function glb(dir,T){const buf=fs.readFileSync(path.join(dir,'DDL19-Lab.glb'));
 if(buf.toString('ascii',0,4)!=='glTF'||buf.readUInt32LE(4)!==2||buf.readUInt32LE(8)!==buf.length||buf.toString('ascii',16,20)!=='JSON')throw Error('Malformed GLB');
 const j=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)));
 const jsonChunk=buf.readUInt32LE(12),binStart=20+jsonChunk+8;
 const meshesWithNodes=j.nodes.filter(n=>Number.isInteger(n.mesh));
 const triangles=meshesWithNodes.reduce((n,node)=>n+j.meshes[node.mesh].primitives.reduce((k,p)=>k+(j.accessors[p.indices]?.count||j.accessors[p.attributes.POSITION].count)/3,0),0);
 const meshSignatures=meshesWithNodes.flatMap(node=>j.meshes[node.mesh].primitives.map(p=>{
  const acc=j.accessors[p.attributes.POSITION],bv=j.bufferViews[acc.bufferView],offset=binStart+(bv.byteOffset||0)+(acc.byteOffset||0),step=bv.byteStride||12;
  if(acc.type!=='VEC3'||acc.componentType!==5126||acc.sparse)throw Error('Unexpected POSITION accessor shape'); const copy=Buffer.alloc(acc.count*12);
  for(let i=0;i<acc.count;i++)buf.copy(copy,i*12,offset+i*step,offset+i*step+12);
  return [node.name||'',acc.count,crypto.createHash('sha256').update(copy).digest('hex')].join('|')
 })).sort();
 // Independently reconstruct GLB hierarchy; compare every visible triangle in
 // world coordinates, not only local POSITION arrays. Component labels may change,
 // but the protected group identities remain parseable.
 const triBy={bench:[],power:[],ddl19:[],ddl19a:[],motor:[]};
 const rootIndices=j.scenes[j.scene||0].nodes;
 const round=x=>Math.round(x*1e8);const v=new T.Vector3();
 const componentName=n=>{const s=n.name||'';return /^THETDY-6C｜实训台外框/.test(s)?'bench':/^DDL-01｜/.test(s)?'power':/^DDL-19｜/.test(s)?'ddl19':/^DDL-19A｜/.test(s)?'ddl19a':/^WDJ26｜/.test(s)?'motor':null};
 function accessor(index){
  const ac=j.accessors[index],bv=j.bufferViews[ac.bufferView];const bytes={5121:1,5123:2,5125:4,5126:4}[ac.componentType],n=ac.type==='VEC3'?3:ac.type==='SCALAR'?1:0,offset=binStart+(bv.byteOffset||0)+(ac.byteOffset||0),stride=bv.byteStride||bytes*n;
  if(!bytes||!n||ac.sparse)throw Error('Unexpected GLB accessor');
  function get(i,k=0){const p=offset+i*stride+k*bytes;return ac.componentType===5121?buf.readUInt8(p):ac.componentType===5123?buf.readUInt16LE(p):ac.componentType===5125?buf.readUInt32LE(p):buf.readFloatLE(p)}
  return {count:ac.count,get};
 }
 function walk(index,parent,key){
  const n=j.nodes[index],local=n.matrix?new T.Matrix4().fromArray(n.matrix):new T.Matrix4().compose(new T.Vector3(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),new T.Vector3(...(n.scale||[1,1,1])));
  const world=parent.clone().multiply(local),device=componentName(n)||key;
  if(device&&Number.isInteger(n.mesh))for(const p of j.meshes[n.mesh].primitives){
   if(p.mode!==undefined&&p.mode!==4)throw Error('Nontriangle GLB primitive');
   const xyz=accessor(p.attributes.POSITION),idx=p.indices===undefined?null:accessor(p.indices),pts=[];
   for(let i=0;i<xyz.count;i++){v.set(xyz.get(i,0),xyz.get(i,1),xyz.get(i,2)).applyMatrix4(world);pts.push(arr(v).map(round).join(','))}
   for(let i=0;i<(idx?.count||xyz.count);i+=3){const row=[0,1,2].map(k=>pts[idx?idx.get(i+k):i+k]);triBy[device].push(row.sort().join('/'))}
  }
  for(const child of n.children||[])walk(child,world,device);
 }
 for(const n of rootIndices)walk(n,new T.Matrix4(),null);
 const triangleFingerprints=Object.fromEntries(Object.entries(triBy).map(([k,tri])=>{tri.sort();return [k,{triangles:tri.length,sha256:crypto.createHash('sha256').update(tri.join('\n')).digest('hex')}]}));
 return {visibleMeshNodes:meshesWithNodes.length,triangles,meshSignatures,triangleFingerprints,file:sha(path.join(dir,'DDL19-Lab.glb')),bytes:buf.length,nodes:j.nodes.length,meshes:j.meshes.length,materials:j.materials.length,images:j.images?.length||0,namedProtected:j.nodes.filter(n=>/THETDY-6C|DDL-01｜|DDL-19｜|DDL-19A｜|WDJ26｜|电机端子盒|转轴·仿真旋转|KM[12] 接触器外形|虚拟触点示教片｜|操作按钮 SB/.test(n.name||'')).map(({name,matrix,translation,rotation,scale})=>({name,matrix,translation,rotation,scale})),hiddenTerminalProxies:j.nodes.filter(n=>n.extras?.terminalId).length};
}
let bg,cg;try{bg=glb(baseline,b.T);cg=glb(candidate,c.T);record('GLB header and no hidden terminal proxies',bg.hiddenTerminalProxies===0&&cg.hiddenTerminalProxies===0,{baseline:{...bg,namedProtected:undefined,meshSignatures:undefined},candidate:{...cg,namedProtected:undefined,meshSignatures:undefined}});record('GLB mesh node count / triangle count matches procedural geometry',cg.visibleMeshNodes===cs.stats.visibleMeshes&&cg.triangles===cs.stats.visibleTriangles,{baselineGLBMeshNodes:bg.visibleMeshNodes,baselineProceduralMeshNodes:bs.stats.visibleMeshes,baselineGLBTriangles:bg.triangles,baselineProceduralVisibleTriangles:bs.stats.visibleTriangles,candidateGLBMeshNodes:cg.visibleMeshNodes,candidateProceduralMeshNodes:cs.stats.visibleMeshes,candidateGLBTriangles:cg.triangles,candidateProceduralVisibleTriangles:cs.stats.visibleTriangles});
 const sourceUnmatched=cs.meshSignatures.filter((x,i)=>x!==cg.meshSignatures[i]);const baselineUnmatched=bs.meshSignatures.filter((x,i)=>x!==bg.meshSignatures[i]);
 record('GLB POSITION digest multiset matches procedural mesh geometry',equal(cs.meshSignatures,cg.meshSignatures),{baselineUnmatched:baselineUnmatched.length,candidateUnmatched:sourceUnmatched.length,examples:sourceUnmatched.slice(0,8)});
 record('GLB full world triangle fingerprints match procedural mesh geometry',equal(cs.triangleFingerprints,cg.triangleFingerprints),{baselineMatch:equal(bs.triangleFingerprints,bg.triangleFingerprints),candidateProcedural:cs.triangleFingerprints,candidateGLB:cg.triangleFingerprints});
 const canonicalNodes=arr=>arr.map(n=>({...n,name:n.name.startsWith('DDL-19A｜')?'DDL-19A｜(visual label may be updated)':n.name})).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
 record('GLB protected nodes transforms',bg.namedProtected.length===31&&cg.namedProtected.length===31&&equal(canonicalNodes(bg.namedProtected),canonicalNodes(cg.namedProtected)),{baseline:bg.namedProtected,candidate:cg.namedProtected,note:'DDL-19A display label may change while its transform remains locked'});}catch(e){record('GLB decode',false,String(e));}

// Regression test suite is unmodified. Run it as installed built-in Node tests.
const tests=spawnSync(process.execPath,['--test','circuit.test.mjs','extension.test.mjs'],{cwd:candidate,encoding:'utf8'});
const output=tests.stdout+tests.stderr;
const testPass=/(?:ℹ|#) pass 46\b/.test(output)&&/(?:ℹ|#) fail 0\b/.test(output)&&tests.status===0;
record('existing 46 tests',testPass,{exitCode:tests.status,summary:output.split('\n').filter(x=>/ℹ (tests|pass|fail|cancelled|skipped|todo|duration_ms)|Single-endpoint substitutions/.test(x)),raw:output});
const finalArtifacts=hashWatch();const artifactHashes=Object.fromEntries(['model.mjs','app.mjs','DDL19-Lab.glb','DDL19-Offline.html'].map(name=>[name,finalArtifacts[name]]));
const drift=watched.filter(name=>!equal(finalArtifacts[name],initialArtifacts[name]));
record('frozen artifacts unchanged during complete QA run',drift.length===0,{changed:drift,initial:initialArtifacts,final:finalArtifacts});
const result={baseline,candidate,artifactHashes,method:'real vendored Three.js geometry runtime in Node; Canvas2D print painter stub; world triangle hashes ignore materials; fixed old camera CPU raycasting; actual app.hit source hidden-ancestor fixture; no browser pointer or real device claim',node:process.version,eps:EPS,pass:failures.length===0,
 totalChecks:checks.length,passed:checks.length-failures.length,failed:failures.length,failures,checks,reachability,structuralComparison,statistics:{baseline:bs.stats,candidate:cs.stats,baselineComponents:bs.componentStats,candidateComponents:cs.componentStats},contactCounts:{baseline:Object.keys(bs.contactState).length,candidate:Object.keys(cs.contactState).length},rayResults:{baseline:br,candidate:cr},glb:{baseline:bg?{...bg,meshSignatures:undefined}:null,candidate:cg?{...cg,meshSignatures:undefined}:null}};
console.log(JSON.stringify(result,null,2));process.exitCode=failures.length?1:0;
