import fs from 'node:fs';import * as T from '../../vendor/three.module.js';import {buildLab} from '../../model.mjs';
// Node-only geometry verification (actual mesh, stubbed canvas).
globalThis.document={createElement(){return {width:0,height:0,getContext(){return new Proxy({},{get:(_,key)=>()=>{},set:()=>true})}}}};
const m=buildLab(T,new T.Scene());const ctl=m.components.ddl19,ext=m.components.ddl19a;
const relay=(root,k)=>root.children.find(o=>o.name.startsWith('KM'+k+' 接触器外形'));
const ray=new T.Raycaster();const firstLocal=(obj,x,y)=>{let o=obj.localToWorld(new T.Vector3(x,y,.8)),dest=obj.localToWorld(new T.Vector3(x,y,-.8));ray.set(o,dest.sub(o).normalize());const h=ray.intersectObject(obj,true).find(i=>i.object.material?.visible!==false);return h?{z:obj.worldToLocal(h.point.clone()).z,material:h.object.material?.color?.getHexString(),name:h.object.name}:null;};
function stats(){let n=0,t=0;m.root.traverseVisible(x=>{if(x.isMesh&&x.material?.visible!==false){n++;t+=(x.geometry.index?.count||x.geometry.attributes.position.count)/3}});return {n,t}}
const rec={contacts:[],geometry:{},checks:{}};for(const k of [1,2]){
 const r=relay(ctl,k),face=firstLocal(r,0,0),holes=[];
 for(const x of [-.105,.105])for(const y of [-.289,.289])holes.push({x,y,center:firstLocal(r,x,y),metal:firstLocal(r,x+.019,y+.016)});
 rec.contacts.push({k,face,holes});
}
rec.checks.wellsRecessed=rec.contacts.every(r=>r.face&&r.holes.every(h=>h.center&&h.metal&&r.face.z-h.center.z>.035&&r.face.z-h.metal.z>.035));
rec.checks.crossCutDepth=rec.contacts.every(r=>r.holes.every(h=>h.metal.z-h.center.z>.002));
const km3=relay(ext,3),box=new T.Box3().setFromObject(km3,true);const local=ext.worldToLocal(box.min.clone()),right=ext.worldToLocal(box.max.clone());const leftGap=local.x-(-.39+.131*.67),rightGap=(.39-.131*.67)-right.x;
rec.geometry.km3={protectedScale:km3.scale.toArray(),localMin:local.toArray(),localMax:right.toArray(),leftGap,rightGap};
rec.checks.km3Clearance=km3.scale.x===.49&&leftGap>.06&&rightGap>.06;
rec.geometry.high=stats();m.setDetail('smooth');rec.geometry.smooth=stats();m.setDetail('high');rec.geometry.restored=stats();rec.checks.lowDetailRestores=JSON.stringify(rec.geometry.high)===JSON.stringify(rec.geometry.restored)&&rec.geometry.smooth.t<rec.geometry.high.t;
rec.pass=Object.values(rec.checks).every(Boolean);
fs.writeFileSync(new URL('mechanical-probe.json',import.meta.url),JSON.stringify(rec,null,2));console.log(JSON.stringify({checks:rec.checks,contacts:rec.contacts.map(q=>({face:q.face.z,center:q.holes[0].center.z,metal:q.holes[0].metal.z})),geometry:rec.geometry},null,2));if(!rec.pass)process.exit(1);
