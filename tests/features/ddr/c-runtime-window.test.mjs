import test from 'node:test';
import assert from 'node:assert/strict';
import {createRuntime} from '../../../features/ddr/runtime.mjs';
import {chart,songs,lead} from '../../../features/ddr/session.mjs';
function setup(song,difficulty){
 const context={currentTime:0,createBufferSource(){return {connect(){},start(){},stop(){},disconnect(){}}}};
 const game=createRuntime({context,master:{gain:{value:1}},buffer:{duration:96*60/songs[song]+1},song,difficulty});
 return {context,game};
}
const keys=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'];
for(let song=0;song<3;song++)for(let d=0;d<5;d++)test(`${song}/${d} runtime uses existing 32-event window and stable ids`,()=>{
 const {context,game}=setup(song,d),notes=chart(song,d);let seen=0;const received=[];
 assert.deepEqual(game.avatarState(),{state:'idle',time:0,lead,bpm:songs[song],round:0,events:[]});
 game.start();
 for(const [i,n] of notes.entries()){
  context.currentTime=n.t;game.keyDown(keys[n.lane]);game.keyUp(keys[n.lane]);
  const a=game.avatarState(),first=Math.max(0,i+1-32);
  assert.equal(a.events.length,Math.min(i+1,32));assert.equal(a.events[0].id,first+1);assert.equal(a.events.at(-1).id,i+1);
  assert.equal(a.events.at(-1).noteId,i);assert.equal(a.round,1);
  for(const e of a.events){if(e.id<=seen)continue;seen=e.id;received.push(e.noteId)}
 }
 assert.deepEqual(received,notes.map((_,i)=>i));
 assert.equal(game.snapshot().events.length,notes.length);
 const frozen=game.avatarState();game.pause();context.currentTime+=2;assert.equal(game.avatarState().time,frozen.time);game.resume();assert.equal(game.avatarState().round,1);
 game.stop();game.start();assert.equal(game.avatarState().round,2);assert.deepEqual(game.avatarState().events,[]);
});
