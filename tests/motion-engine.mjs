import assert from 'node:assert/strict';
import {MotionEngine,resolveRow} from '../motion-engine.js';
let now=0,clock=0,w;
const a=new MotionEngine({now:()=>now,workerFactory:()=>w={messages:[],postMessage(m){this.messages.push(m)},terminate(){},emit(m){this.onmessage({data:m})}}});
const spec={context:[],target:[],tokens:6,joints:2,start:1,duration:.6,until:2,clock:()=>clock};
const result=id=>({type:'result',id,tokens:6,frames:18,poses:new Float32Array(18*2*7),contacts:Array.from({length:18},()=>[1,0,0,1])});
a.init({},'test');w.emit({type:'ready',backend:'wasm',warmupMs:100});assert.equal(a.state,'ready');
a.request(spec);let id=a.pending.id;a.cancel();w.emit(result(id));assert.equal(a.segment,null);
a.request(spec);id=a.pending.id;clock=.8;w.emit(result(id));assert(a.sample(1.1));assert.equal(a.sample(1.61),null);assert.equal(a.sample(.9),null);
a.cancel();a.request(spec);id=a.pending.id;clock=1.2;w.emit(result(id));assert.equal(a.segment,null);
a.request(spec);id=a.pending.id;a.cancel();a.request(spec);w.emit(result(id));assert(a.pending);assert.notEqual(a.pending.id,id);
a.cancel();w.emit(result(a.pending.id));assert.equal(a.segment,null);
a.request(spec);a.init({},'test');assert.equal(a.pending,null);w.emit({type:'ready'});a.request(spec);w.emit({...result(a.pending.id),poses:new Float32Array(1)});assert.equal(a.state,'failed');
for(let l=0;l<4;l++)for(let r=l+1;r<4;r++){
  const e={noteTime:4,t:4.02,lane:l,grade:0},f={noteTime:4,t:4.05,lane:r,grade:1};
  assert.deepEqual(resolveRow(resolveRow(null,e),f),resolveRow(resolveRow(null,f),e));
  assert.deepEqual(resolveRow(resolveRow(null,e),f).lanes,[l,r]);
  assert(resolveRow(resolveRow(null,e),{...f,grade:3}).miss);
}
console.log('PASS worker protocol state tests (mock worker), all six chord pairs, MISS priority and stale-result rejection');
