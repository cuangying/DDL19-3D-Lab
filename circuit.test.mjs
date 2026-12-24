// node --test circuit.test.mjs — pure virtual networks, no device I/O.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Simulator,EXERCISES,TERMINAL_IDS,terminalLabel} from './circuit.mjs';
const make=(id,map=s=>s,omit=()=>false)=>{const s=new Simulator(id);for(const step of s.exercise.steps.filter(x=>!omit(x))){const t=map({...step});assert.equal(s.connect(t.a,t.b,t.color).ok,true,JSON.stringify(t));}return s;};
test('50 visual-terminal IDs unique; six motor IDs not inferred from color alone',()=>{
 assert.equal(TERMINAL_IDS.length,50);assert.equal(new Set(TERMINAL_IDS).size,50);
 assert.deepEqual(TERMINAL_IDS.slice(4,10),['M.A','M.B','M.C','M.Z','M.X','M.Y']);
 for(const id of TERMINAL_IDS)assert.equal(terminalLabel(id).includes('undefined'),false,id);
});
for(const ex of EXERCISES){
 test(ex.title+' reference topology, each incomplete prefix, all reversed-polarity leads, and reset',()=>{
  const s=new Simulator(ex.id);
  assert.equal(s.check().score,0);assert.equal(s.check().complete,false);
  for(const step of ex.steps){assert.ok(s.nextHint());assert.ok(!s.check().complete);assert.ok(s.connect(step.b,step.a,step.color).ok);}
  assert.deepEqual(s.check(),{score:100,complete:true,issues:[]});
  assert.equal(s.nextHint(),null);s.setPower(true);assert.equal(s.fault,'');assert.ok(s.power);
  s.clear();assert.equal(s.wires.length,0);assert.ok(!s.motor&&!s.power);assert.deepEqual(s.pressed,[false,false,false]);
 });
 test(ex.title+' essential-wire deletion never scores complete',()=>{
  const s=make(ex.id);
  for(let i=0;i<ex.steps.length;i++){const t=make(ex.id);t.remove(i);assert.ok(!t.check().complete);assert.ok(t.check().score<100);}
 });
}
test('delta three bridges and phase connection run immediately; removing any feed leaves motor stopped',()=>{
 const s=make('delta');s.setPower(true);assert.equal(s.direction,1);assert.ok(s.motor);s.setPower(false);assert.ok(!s.motor);
 for(const n of ['P.U','P.V','P.W']){const t=make('delta',x=>x,x=>x.a===n);assert.ok(!t.setPower(true).motor);}
});
test('missing bridge is not mistaken for complete powered delta',()=>{
 const s=make('delta',x=>x,x=>x.a==='M.A'&&x.b==='M.Z');assert.ok(!s.setPower(true).motor);
});
test('jog requires hold-to-run then immediate release; a second press works',()=>{
 const s=make('jog');assert.ok(!s.setPower(true).motor);
 for(let i=0;i<3;i++){assert.equal(s.setButton(0,true).direction,1);assert.ok(s.coils[0]);
 assert.equal(s.setButton(0,false).direction,0);assert.ok(!s.coils[0]);}
});
test('latch survives release, stops with B2, no spontaneous hold or restart after power loss',()=>{
 const s=make('hold');s.setPower(true);assert.equal(s.motor,false);s.setButton(0,true);s.setButton(0,false);assert.deepEqual(s.coils,[true,false]);s.step(30);assert.ok(s.motor);
 s.setButton(1,true);assert.ok(!s.motor);s.setButton(1,false);assert.ok(!s.motor);
 s.setButton(0,true);s.setButton(0,false);s.setPower(false);s.setPower(true);assert.ok(!s.motor);assert.deepEqual(s.coils,[false,false]);
});
test('holding STOP cuts START and holding branches',()=>{
 const s=make('hold');s.setPower(true);s.setButton(1,true);s.setButton(0,true);assert.ok(!s.motor);s.setButton(0,false);s.setButton(1,false);assert.ok(!s.motor);
});
test('missing latch return causes true point action despite selected hold exercise',()=>{
 const s=make('hold',x=>x,x=>x.a==='K1.N1.R');s.setPower(true);s.setButton(0,true);assert.ok(s.motor);s.setButton(0,false);assert.ok(!s.motor);assert.ok(!s.check().complete);
});
test('replacing target control wire with coil bypass changes dynamics and score',()=>{
 const s=make('jog',x=>x,x=>x.a==='B1.NO.R');assert.ok(s.connect('P.W','K1.C.L').ok);s.setPower(true);assert.ok(s.motor);assert.ok(!s.check().complete);
});
test('alternative legal branch tree scored by electrical nets',()=>{
 const s=make('hold',x=>x.a==='K1.N1.R'&&x.b==='B1.NO.R'?{...x,b:'K1.C.L'}:x);
 assert.ok(s.check().complete);s.setPower(true);s.setButton(0,true);s.setButton(0,false);assert.ok(s.motor);
});
test('nonpolar dry-contact/AC-coil orientation interchange does not reduce score',()=>{
 const flip=id=>/^K1\.(M2|N1|C)\.[LR]$/.test(id)||/^B2\.NC\.[LR]$/.test(id)?id.slice(0,-1)+(id.endsWith('L')?'R':'L'):id;
 const s=make('hold',x=>({...x,a:flip(x.a),b:flip(x.b)}));
 assert.equal(s.check().score,100);s.setPower(true);s.setButton(0,true);s.setButton(0,false);assert.equal(s.direction,1);
});
test('partial graph never marked complete with foreign unused terminals',()=>{
 const s=make('hold');s.connect('K2.C.L','B3.NO.L');assert.ok(!s.check().complete);assert.ok(s.check().issues.length);
});
test('refuse virtual edits when circuit on; bad endpoints/dup/same/ground-short never mutate',()=>{
 const s=new Simulator('delta');for(const [a,b]of [['bad','P.U'],['P.U','P.U'],['P.W','P.N'],['P.U','P.V']])assert.ok(!s.connect(a,b).ok);
 assert.equal(s.wires.length,0);s.connect('M.A','M.Z');assert.ok(!s.connect('M.Z','M.A').ok);assert.equal(s.wires.length,1);
 s.setPower(true);assert.ok(!s.connect('M.B','M.X').ok);assert.ok(!s.remove(0).ok);s.setPower(false);assert.ok(s.remove(0).ok);
});
test('transitive phase short through closed NC blocked before connection is committed',()=>{
 const s=new Simulator('jog');s.connect('P.U','B2.NC.L');assert.ok(!s.connect('B2.NC.R','P.V').ok);assert.equal(s.wires.length,1);
});
test('latent phase short on B1 press trips virtual supply; no continuing motion or coils',()=>{
 const s=new Simulator('jog');s.connect('P.U','B1.NO.L');s.connect('B1.NO.R','P.V');s.setPower(true);assert.ok(s.power);s.setButton(0,true);
 assert.ok(!s.power&&!s.motor);assert.ok(s.fault.includes('短接'));assert.deepEqual(s.coils,[false,false]);
});
test('380-equivalent across 220-equivalent coil trips virtual model instead of starting',()=>{
 const s=new Simulator('jog');s.connect('P.U','K1.C.L');s.connect('P.V','K1.C.R');s.setPower(true);assert.ok(!s.power);assert.ok(s.fault.includes('两相'));
});
test('opposing coil requests trip before any main contacts close',()=>{
 const s=new Simulator('contactorInterlock');for(const k of [1,2]){s.connect('P.W','K'+k+'.C.L');s.connect('P.N','K'+k+'.C.R');}s.setPower(true);assert.ok(!s.power);assert.ok(s.fault.includes('同时'));
});
test('self-interrupting coil flags oscillation',()=>{
 const s=new Simulator('jog');s.connect('P.U','K1.NC.L');s.connect('K1.NC.R','K1.C.L');s.connect('K1.C.R','P.N');s.setPower(true);
 assert.ok(!s.power);assert.ok(s.fault.includes('自断'));
});
test('phase reversal changes only direction when commanded',()=>{
 const a=make('jog'),b=make('reverse');for(const s of[a,b]){s.setPower(true);assert.equal(s.direction,0);s.setButton(0,true);}assert.equal(a.direction,-b.direction);
});
test('contactor interlock keeps commanded direction until STOP, then allows other direction',()=>{
 const s=make('contactorInterlock');s.setPower(true);s.setButton(0,true);s.setButton(0,false);s.setButton(1,true);assert.equal(s.direction,1);s.setButton(1,false);s.setButton(2,true);assert.equal(s.direction,0);s.setButton(2,false);s.setButton(1,true);assert.equal(s.direction,-1);s.setButton(1,false);assert.equal(s.direction,-1);
});
for(const id of ['buttonInterlock','doubleInterlock']){
 test(id+' direct change, self-latch, both pressed breaks control, STOP opens both',()=>{
  const s=make(id);s.setPower(true);s.setButton(0,true);s.setButton(0,false);assert.equal(s.direction,1);
  s.setButton(1,true);assert.equal(s.direction,-1);s.setButton(0,true);assert.equal(s.direction,0);
  s.setButton(0,false);assert.equal(s.direction,-1);s.setButton(1,false);assert.equal(s.direction,-1);
  s.setButton(2,true);assert.equal(s.direction,0);s.setButton(2,false);assert.equal(s.direction,0);
 });
}
test('whole interchangeable auxiliary NO row or three main poles can be permuted legitimately',()=>{
 const rename=id=>id.replace('K1.N1.','K1.N2.').replace(/K1\.M([123])\./,(_,i)=>'K1.M'+({'1':'3','2':'1','3':'2'}[i])+'.');
 const s=make('hold',x=>({...x,a:rename(x.a),b:rename(x.b)}));
 assert.equal(s.check().score,100);s.setPower(true);s.setButton(0,true);s.setButton(0,false);assert.ok(s.motor);s.setButton(1,true);assert.ok(!s.motor);
});
test('mixing terminal halves of different auxiliary rows cannot counterfeit self-hold',()=>{
 const s=make('hold',x=>({...x,a:x.a==='K1.N1.R'?'K1.N2.R':x.a}));
 assert.ok(s.check().score<100);s.setPower(true);s.setButton(0,true);s.setButton(0,false);assert.ok(!s.motor);
});
test('stable 600 simulated ticks and OFF/ON changes do not mutate the wiring or lose the latch',()=>{
 const s=make('hold');let before=JSON.stringify(s.wires);s.setPower(true);s.setButton(0,true);s.setButton(0,false);
 for(let i=0;i<600;i++)s.step(1/60);assert.ok(s.coils[0]&&s.motor);assert.equal(JSON.stringify(s.wires),before);assert.ok(Math.abs(s.time-10)<1e-8);
 s.setPower(false);s.setPower(true);assert.ok(!s.motor);assert.equal(s.check().score,100);
});
test('all single-endpoint substitutions: a 100-point accepted net must retain reference switching trace', t=>{
 const trace=s=>{const list=[];const rec=()=>list.push([s.power,s.coils.join(','),s.direction,Boolean(s.fault)].join('/'));
  s.setPower(true);rec();
  for(const [i,v] of [[0,1],[0,0],[1,1],[1,0],[2,1],[2,0],[1,1],[0,1],[0,0],[1,0],[2,1],[2,0],[0,1],[0,0]]){s.setButton(i,v);rec();}
  s.setPower(false);rec();s.setPower(true);rec();return list.join(';');};
 let variants=0,equivalents=0;
 for(const ex of EXERCISES){const ref=trace(make(ex.id));
  for(let j=0;j<ex.steps.length;j++)for(const end of ['a','b'])for(const x of TERMINAL_IDS){
   const source=ex.steps[j];if(source[end]===x||source[end==='a'?'b':'a']===x)continue;
   variants++;const sim=new Simulator(ex.id);
   // Faster exhaustive grading path: prepopulate a new OFF simulator's candidate
   // wire list before its first read, independent of connect()'s short rejection.
   sim.wires=ex.steps.map(({a,b,color},i)=>i===j?{a,b,color,[end]:x}:{a,b,color});
   if(sim.check().complete){equivalents++;assert.equal(trace(sim),ref,ex.id+' endpoint '+end+' #'+j+' → '+x);}
  }
 }
 t.diagnostic('Single-endpoint substitutions: '+variants+'; topologically equivalent 100-point states: '+equivalents+'.');
});
