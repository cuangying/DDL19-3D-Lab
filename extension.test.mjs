import test from 'node:test';
import assert from 'node:assert/strict';
import {DelayRelay,ThreeLampBranches} from './extensions.mjs';

test('常态常闭、常开断开',()=>{const t=new DelayRelay();assert.equal(t.snapshot().noClosed,false);assert.equal(t.snapshot().ncClosed,true);});
test('延时阈值之前不动作，达到时转换触点',()=>{const t=new DelayRelay(2);t.setInput(true);t.advance(1.9);assert.equal(t.done,false);t.advance(.1);assert.equal(t.done,true);assert.equal(t.snapshot().ncClosed,false);assert.equal(t.snapshot().lamp,true);});
test('输入保持不重复复位，释放后立即恢复',()=>{const t=new DelayRelay(1);t.setInput(true);t.advance(.8);t.setInput(true);t.advance(.25);assert.equal(t.done,true);t.setInput(false);assert.equal(t.elapsed,0);assert.equal(t.done,false);});
test('计时中释放再输入从零开始',()=>{const t=new DelayRelay(5);t.setInput(true);t.advance(3);t.setInput(false);t.advance(30);t.setInput(true);t.advance(3);assert.equal(t.done,false);});
test('拒绝无效延时和运行时重设',()=>{const t=new DelayRelay(3);assert.equal(t.setDelay(-1),false);assert.equal(t.setDelay(NaN),false);t.setInput(true);assert.equal(t.setDelay(1),false);t.advance(NaN);assert.equal(t.elapsed,0);});
test('三条支路：全部相/开关/总电源布尔组合',()=>{const m=new ThreeLampBranches();for(let n=0;n<128;n++){m.setSource(n&64);for(let i=0;i<3;i++){m.setPhase(i,n&(1<<i));m.setBranch(i,n&(8<<i));}assert.deepEqual(m.snapshot(),[0,1,2].map(i=>!!((n&64)&&(n&(1<<i))&&(n&(8<<i)))));}});
test('状态观测不能篡改灯本身，非整数相号不接受',()=>{const m=new ThreeLampBranches();m.setSource(true);m.snapshot()[0]=false;assert.deepEqual(m.snapshot(),[true,true,true]);assert.equal(m.setPhase(3,false),false);assert.equal(m.setBranch(-1,false),false);});
