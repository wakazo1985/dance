import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from '../../../features/ddr/session.mjs';
import {createRuntime} from '../../../features/ddr/runtime.mjs';

// P01-B-01: live offset changes, all existing charts, monotonic simulated audio clock.
const keys=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'];
const aliases=['KeyD','KeyF','KeyJ','KeyK'];
for(let song=0;song<3;song++)for(let d=0;d<5;d++)test(`${song}/${d} live offset and input aliases`,()=>{
 const context={currentTime:0,createBufferSource(){return {connect(){},start(){},stop(){},disconnect(){}}}};
 const game=createRuntime({context,master:{gain:{value:1}},buffer:{duration:96*60/[120,150,174][song]+1},song,difficulty:d});
 const notes=chart(song,d);game.start();
 let group=-1,previous=-1,offset=0;
 for(const [i,n] of notes.entries()){
  if(n.t!==previous){group++;offset=group%2===0?20:-20;game.setOffset(offset);
   const at=n.t+offset/1000;assert.ok(at>=context.currentTime);context.currentTime=at;previous=n.t;}
  let e;
  if(i%3===0){e=game.pointerDown(i,n.lane);assert.equal(game.pointerDown(i,n.lane),null);game.pointerUp(i);}
  else {const code=(i%3===1?keys:aliases)[n.lane];e=game.keyDown(code);assert.equal(game.keyDown(code,true),null);game.keyUp(code);}
  assert.equal(e?.id,i);assert.equal(e?.grade,0);
  const state=game.snapshot();assert.equal(state.combo,i+1);assert.equal(state.score,(i+1)*1000);
 }
 const state=game.snapshot();assert.deepEqual(state.counts,[notes.length,0,0,0]);assert.equal(state.maxCombo,notes.length);
 assert.deepEqual(state.events.map(e=>e.id),notes.map((_,i)=>i));
});
