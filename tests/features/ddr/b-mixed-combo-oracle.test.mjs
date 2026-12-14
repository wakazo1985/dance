import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from '../../../features/ddr/session.mjs';
import {createRuntime} from '../../../features/ddr/runtime.mjs';

// P01-B-01: independently scheduled expectations, not derived from emitted events.
// Fixed existing chart and timing contract; deterministic clock, not hardware QA.
const bpms=[120,150,174], good=[.22,.18,.15,.12,.1], counts=[48,96,120,204,264];
const keys=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'];
function nextUp(x){const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x);b.setBigUint64(0,b.getBigUint64(0)+1n);return b.getFloat64(0);}
for(let s=0;s<3;s++)for(let d=0;d<5;d++)test(`${s}/${d} mixed: precomputed event order and combo`,()=>{
 const notes=chart(s,d);assert.equal(notes.length,counts[d]);
 // Same mixed scenario as C: every third note is skipped. Independent timeline
 // places MISS at first representable instant beyond the inclusive deadline.
 // At coincident times, expiry precedes hits; notes within each group follow chart order.
 const plan=notes.map((n,id)=>({id,lane:n.lane,grade:id%3===0?3:0,at:id%3===0?nextUp(n.t+good[d]):n.t}))
  .sort((a,b)=>a.at-b.at||b.grade-a.grade||a.id-b.id);
 let combo=0,maxCombo=0,score=0;const expected=plan.map(e=>{
  combo=e.grade===3?0:combo+1;maxCombo=Math.max(maxCombo,combo);score+=e.grade===0?1000:0;
  return {...e,combo,maxCombo,score};
 });
 const context={currentTime:0,createBufferSource(){return {connect(){},start(){},stop(){},disconnect(){}}}};
 const game=createRuntime({context,master:{gain:{value:1}},buffer:{duration:96*60/bpms[s]+1},song:s,difficulty:d});
 assert.equal(game.start(),true);
 // Drive one timestamp group at a time. All expired notes may be emitted in one tick.
 for(let i=0;i<expected.length;){const at=expected[i].at;let j=i;while(j<expected.length&&expected[j].at===at)j++;
  context.currentTime=at;game.tick();
  for(const e of expected.slice(i,j))if(e.grade===0){game.keyDown(keys[e.lane]);game.keyUp(keys[e.lane]);}
  const actual=game.snapshot(),last=expected[j-1];
  assert.deepEqual(actual.events.map(({id,lane,grade})=>({id,lane,grade})),expected.slice(0,j).map(({id,lane,grade})=>({id,lane,grade})),`event prefix at ${at}`);
  assert.deepEqual([actual.combo,actual.maxCombo,actual.score],[last.combo,last.maxCombo,last.score],`state at ${at}`);
  const projected=game.avatarState().events;
  assert.deepEqual(projected.map(({id,noteId,grade})=>({id,noteId,grade})),expected.slice(Math.max(0,j-32),j).map((e,k)=>({id:Math.max(0,j-32)+k+1,noteId:e.id,grade:e.grade})));
  i=j;
 }
 context.currentTime=2.5+96*60/bpms[s]+2;game.tick();
 const a=game.snapshot();assert.equal(a.state,'ended');assert.equal(a.events.length,notes.length);
 assert.deepEqual(a.counts,[notes.length-Math.ceil(notes.length/3),0,0,Math.ceil(notes.length/3)]);
 assert.deepEqual([a.combo,a.maxCombo,a.score],[combo,maxCombo,score]);
});
