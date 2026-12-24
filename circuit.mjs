// DDL-19 虚拟实训电路；纯逻辑模块，无网络、端口、USB或设备控制。
// 所有 L/R 均为软件面板的左右位置，不是实物压线端子编号。
const phases=['U','V','W'];
const shades=['#e8ab23','#299671','#d55755'];
const MODE_NAMES={delta:'三角形连接',jog:'电动机点动',hold:'接触器自锁',reverse:'相序与反转',contactorInterlock:'接触器互锁',buttonInterlock:'按钮互锁',doubleInterlock:'双重互锁'};
const all=['P.U','P.V','P.W','P.N',...['A','B','C','Z','X','Y'].map(t=>'M.'+t)];
for(let i=1;i<=2;i++)for(const r of ['C','M1','M2','M3','N1','N2','NC'])for(const side of ['L','R'])all.push('K'+i+'.'+r+'.'+side);
for(let i=1;i<=3;i++)for(const r of ['NO','NC'])for(const side of ['L','R'])all.push('B'+i+'.'+r+'.'+side);
export const TERMINAL_IDS=Object.freeze(all);
const ALL=new Set(all);
export function terminalLabel(id){
 const [dev,row,side]=String(id).split('.');
 if(dev==='P')return '虚拟电源 '+row;
 if(dev==='M')return '电机 '+row;
 let name=dev[0]==='K'?('KM'+dev[1]+' '+({C:'线圈',M1:'主触点①',M2:'主触点②',M3:'主触点③',N1:'辅助常开①',N2:'辅助常开②',NC:'辅助常闭'}[row]||row)):('SB'+dev[1]+' '+(row==='NO'?'常开':'常闭'));
 return name+'·'+(side==='L'?'左':'右');
}
class Nets{
 constructor(){this.p=new Map(all.map(x=>[x,x]));}
 root(x){let p=this.p.get(x);if(p===undefined)return undefined;while(p!==this.p.get(p))p=this.p.get(p);this.p.set(x,p);return p;}
 union(a,b){const aa=this.root(a),bb=this.root(b);if(aa!==undefined&&bb!==undefined&&aa!==bb)this.p.set(bb,aa);}
 same(a,b){return ALL.has(a)&&ALL.has(b)&&this.root(a)===this.root(b);}
 groups(){const out=new Map();for(const id of all){const r=this.root(id);if(!out.has(r))out.set(r,[]);out.get(r).push(id);}return [...out.values()].filter(g=>g.length>1);}
}
function wired(w){const g=new Nets();for(const {a,b} of w)g.union(a,b);return g}
function recipe(id){
 const steps=[],topics=[];const hasTwo=id.endsWith('Interlock'), self=(id==='hold'||hasTwo);
 const add=(a,b,note,color='#63a4c5')=>steps.push({a,b,text:note,color});
 const delta=(a,b)=>add('M.'+a,'M.'+b,'建立虚拟三角形的一条首尾连接。','#c69063');
 delta('A','Z');delta('B','X');delta('C','Y');
 if(id==='delta'){
  phases.forEach((p,i)=>add('P.'+p,'M.'+'ABC'[i],'给三角形的一个顶点分配虚拟相位。',shades[i]));
 }else{
  const main=(k,flipped)=>{
   phases.forEach((p,i)=>{
    add('P.'+p,'K'+k+'.M'+(i+1)+'.L','将虚拟相位送到接触器的主触点。',shades[i]);
    add('K'+k+'.M'+(i+1)+'.R','M.'+(flipped?'BAC':'ABC')[i],flipped?'本练习中该支路交换两个相位，观察转向变化。':'主触点闭合时，这一路才连接到电机。',shades[i]);
   });
  };
  main(1,id==='reverse');if(hasTwo)main(2,true);
  if(!self){
   add('P.W','B1.NO.L','虚拟启动按钮采用常开触点。');
   add('B1.NO.R','K1.C.L','按下启动按钮，虚拟线圈获得控制信号。');
   add('K1.C.R','P.N','形成线圈的虚拟控制回路。','#87949d');
  }else if(!hasTwo){
   add('P.W','B2.NC.L','停止按钮在未按下时闭合。');
   add('B2.NC.R','B1.NO.L','让停止按钮同时控制启动和保持两条支路。');
   add('B1.NO.R','K1.C.L','启动按钮向虚拟 KM1 线圈发出启动信号。');
   add('K1.C.R','P.N','形成线圈的虚拟控制回路。','#87949d');
   add('B1.NO.L','K1.N1.L','将辅助常开触点的一侧接到启动按钮前端。','#986eaf');
   add('K1.N1.R','B1.NO.R','将另一侧接回启动按钮后端，形成保持支路。','#986eaf');
  }else{
   add('P.W','B3.NC.L','两条方向支路共用虚拟停止按钮。');
   for(const k of [1,2]){
    const other=3-k;let from='B3.NC.R';
    if(id!=='contactorInterlock'){
     add(from,'B'+other+'.NC.L','对方按钮按下时，本方向的保持回路被切断。');
     from='B'+other+'.NC.R';
    }
    add(from,'B'+k+'.NO.L','将控制信号送到本方向的启动分支。');
    add('B'+k+'.NO.L','K'+k+'.N1.L','本方向的保持触点与启动按钮并联。','#986eaf');
    add('K'+k+'.N1.R','B'+k+'.NO.R','形成同一方向的保持支路。','#986eaf');
    from='B'+k+'.NO.R';
    if(id!=='buttonInterlock'){
     add(from,'K'+other+'.NC.L','对方接触器吸合时，本方向线圈回路断开。');
     from='K'+other+'.NC.R';
    }
    add(from,'K'+k+'.C.L','连接本方向虚拟接触器线圈。');
    add('K'+k+'.C.R','P.N','形成该线圈的虚拟控制回路。','#87949d');
   }
  }
 }
 const descriptions={
 delta:'先认识三个绕组的首尾，再给闭合三角形的三个顶点分配虚拟相位。此题为直接驱动演示。',
 jog:'按住 SB1，KM1 吸合，电机转动；松开 SB1，电机停止。',
 hold:'短按 SB1 后松手，辅助常开触点应保持；按 SB2 后，线圈释放且不能自行重启。',
 reverse:'与点动基准比较：交换两路虚拟相位，按住 SB1 观察电机示意转向改变。',
 contactorInterlock:'SB1 正向、SB2 反向、SB3 停止。方向由对方接触器的常闭辅助触点互锁。',
 buttonInterlock:'SB1 正向、SB2 反向、SB3 停止。相对按钮的常闭触点负责切断原保持回路。',
 doubleInterlock:'按钮与接触器两级互锁；比较单独按、同时按和先停后换向的状态。'
 };
 return {id,title:MODE_NAMES[id],description:descriptions[id],steps,
  buttons:hasTwo?['正向','反向','停止']:id==='hold'?['启动','停止','备用']:id==='delta'?['备用','备用','备用']:['点动','备用','备用'],
  topics:hasTwo?['正反转','互锁']:['三角形',...(id==='hold'?['点动','自锁']:id==='delta'?[]:['点动'])]};
}
export const EXERCISES=Object.freeze(Object.keys(MODE_NAMES).map(recipe));
export const getExercise=id=>EXERCISES.find(e=>e.id===id)||EXERCISES[0];

function liveGraph(w,pressed,coils){
 const g=wired(w);
 for(let i=0;i<3;i++){const row=pressed[i]?'NO':'NC';g.union('B'+(i+1)+'.'+row+'.L','B'+(i+1)+'.'+row+'.R');}
 for(let i=0;i<2;i++){
  const rows=coils[i]?['M1','M2','M3','N1','N2']:['NC'];
  for(const r of rows)g.union('K'+(i+1)+'.'+r+'.L','K'+(i+1)+'.'+r+'.R');
 }
 return g;
}
const sources=['U','V','W','N'];
function potential(g,id){return sources.find(p=>g.same(id,'P.'+p))||null;}
function shorted(g){for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(g.same('P.'+sources[i],'P.'+sources[j]))return [sources[i],sources[j]];return null;}
function rotor(g){
 const h=[...'ABC'].map(p=>potential(g,'M.'+p)),t=[...'XYZ'].map(p=>potential(g,'M.'+p));
 if(h.concat(t).some(p=>!phases.includes(p))||new Set(h).size!==3||new Set(t).size!==3||t.some((p,i)=>p===h[i]))return 0;
 const idx=h.map(p=>phases.indexOf(p));let count=0;
 for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)if(idx[i]>idx[j])count++;
 return count%2?-1:1;
}
const key=id=>id.replace(/\.(L|R)$/,''); // AC coils and dry contact pairs are nonpolar in this virtual model.
function bag(arr){const m=new Map();for(const x of arr)m.set(x,(m.get(x)||0)+1);return m;}
function common(a,b){let n=0;for(const [k,v] of a)n+=Math.min(b.get(k)||0,v);return n;}
// Normalize entire interchangeable rows bijectively, never a single endpoint.
function netKeys(graph){
 const groups=graph.groups(),used=new Set(groups.flat());
 const names=new Map();
 for(const k of ['K1','K2']){
  const aux=(r)=>['L','R'].some(s=>used.has(k+'.'+r+'.'+s));
  if(aux('N2')&&!aux('N1')){names.set(k+'.N2',k+'.N1');names.set(k+'.N1',k+'.N2');}
  const rows=['M1','M2','M3'],matches=rows.map(r=>{
   const attached=phases.filter(p=>['L','R'].some(s=>graph.same(k+'.'+r+'.'+s,'P.'+p)));
   return attached.length===1?phases.indexOf(attached[0])+1:0;
  });
  if(matches.every(Boolean)&&new Set(matches).size===3)rows.forEach((r,i)=>names.set(k+'.'+r,k+'.M'+matches[i]));
 }
 return groups.map(g=>g.map(id=>names.get(key(id))||key(id)).sort());
}
const goalMemo=new Map();
function matcher(w,ex){
 if(!goalMemo.has(ex.id))goalMemo.set(ex.id,netKeys(wired(ex.steps)));
 const wants=goalMemo.get(ex.id);
 const actual=netKeys(wired(w));
 const variant=actual.map(g=>g.join('|')).sort().join('::');
 const expected=wants.map(g=>g.join('|')).sort().join('::');
 const bags=wants.map(bag);let earned=0, foreign=0;
 for(const g of actual){const a=bag(g),n=Math.max(0,...bags.map(b=>common(a,b)));earned+=Math.max(0,n-1);foreign+=g.length-n;}
 const max=wants.reduce((n,g)=>n+g.length-1,0);
 return {complete:variant===expected,score:variant===expected?100:Math.max(0,Math.min(99,Math.round(100*earned/max)-foreign*8)),foreign};
}
function result(ok,message){return {ok,message};}
export class Simulator{
 constructor(exerciseId='delta'){
  this.exercise=getExercise(exerciseId);this.exerciseId=this.exercise.id;this.wires=[];
  this.power=false;this.pressed=[false,false,false];this.coils=[false,false];this.motor=false;this.direction=0;this.fault='';this.time=0;this._dirty=true;this._match=null;
 }
 getState(){return {power:this.power,pressed:[...this.pressed],coils:[...this.coils],motor:this.motor,direction:this.direction,fault:this.fault,time:this.time};}
 connect(a,b,color='#63a4c5'){
  if(this.power)return result(false,'请先关闭虚拟电源，再修改接线。');
  if(!ALL.has(a)||!ALL.has(b))return result(false,'此位置未核验或不属于本虚拟面板。');
  if(a===b)return result(false,'同一插孔不能连接自身。');
  if(this.wires.some(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a)))return result(false,'这两个插孔已经有导线。');
  if(this.wires.length>=96)return result(false,'练习导线已达上限，请先整理接线。');
  const c=typeof color==='string'&&/^#[a-f\d]{6}$/i.test(color)?color:'#63a4c5';
  const trial=[...this.wires,{a,b,color:c}];const sh=shorted(liveGraph(trial,[false,false,false],[false,false]));
  if(sh)return result(false,'导线会把不同虚拟电源端直接连通（'+sh.join(' / ')+'），已拒绝。');
  this.wires=trial;this.fault='';this._dirty=true;this._match=null;return result(true,'导线已接入。');
 }
 remove(i){if(this.power)return result(false,'请先关闭虚拟电源。');if(!Number.isInteger(i)||i<0||i>=this.wires.length)return result(false,'未找到导线。');this.wires.splice(i,1);this.fault='';this._dirty=true;this._match=null;return result(true,'导线已移除。');}
 clear(){this.setPower(false);this.wires=[];this.fault='';this._dirty=true;this._match=null;return this.getState();}
 setPower(on){this._dirty=true;this.power=Boolean(on);this.fault='';if(!this.power){this.coils=[false,false];this.pressed=[false,false,false];this.motor=false;this.direction=0;}return this.step(0);}
 setButton(i,on){if(!Number.isInteger(i)||i<0||i>2)return this.getState();if(this.pressed[i]!==Boolean(on))this._dirty=true;this.pressed[i]=Boolean(on);return this.step(0);}
 trip(reason){this.fault=reason;this.power=false;this.coils=[false,false];this.pressed=[false,false,false];this.direction=0;this.motor=false;return this.getState();}
 step(dt=0){
  if(Number.isFinite(dt)&&dt>0)this.time+=dt;
  if(!this._dirty)return this.getState(); // stable circuit: no per-frame graph rebuild
  this._dirty=false;
  if(!this.power){this.coils=[false,false];this.direction=0;this.motor=false;return this.getState();}
  const seen=new Set();
  for(let iter=0;iter<8;iter++){
   const mask=this.coils.map(Number).join('');
   if(seen.has(mask))return this.trip('虚拟保护：线圈自断或状态反复变化，请检查辅助触点。');
   seen.add(mask);
   const g=liveGraph(this.wires,this.pressed,this.coils);const sh=shorted(g);
   if(sh)return this.trip('虚拟保护：触点闭合造成 '+sh.join(' / ')+' 短接，已断开虚拟电源。');
   const needs=[false,false];
   for(let k=0;k<2;k++){
    const l=potential(g,'K'+(k+1)+'.C.L'),r=potential(g,'K'+(k+1)+'.C.R');
    if(l&&r&&l!==r){if(![l,r].includes('N'))return this.trip('虚拟保护：线圈接入两相；不符合本题相对中性点的控制电源模型。');needs[k]=true;}
   }
   if(needs.every(Boolean))return this.trip('虚拟保护：两个方向的线圈同时请求吸合，未模拟危险动作。');
   if(needs.every((x,i)=>x===this.coils[i])){
    this.direction=rotor(g);this.motor=this.direction!==0;return this.getState();
   }
   this.coils=needs;
  }
  return this.trip('虚拟状态未稳定，已停止模拟。');
 }
 nextHint(){
  if(this.check().complete)return null;
  const g=wired(this.wires);
  return this.exercise.steps.find(s=>!g.same(s.a,s.b))||null;
 }
 check(){
  const m=this._match||(this._match=matcher(this.wires,this.exercise)),issues=[];
  if(m.foreign)issues.push('部分导线把不属于同一目标节点的插孔接在一起，或使用了本题未用端子。');
  if(!m.complete){
   const g=wired(this.wires),first=this.exercise.steps.find(s=>!g.same(s.a,s.b));
   if(first)issues.push('参考接法尚未连通：'+terminalLabel(first.a)+' ↔ '+terminalLabel(first.b)+'。');
   if(!first&&!m.foreign)issues.push('存在目标以外的回路，请检查跨接或按钮旁路。');
  }
  if(this.fault)issues.unshift(this.fault);
  return {score:m.score,complete:m.complete,issues};
 }
}
