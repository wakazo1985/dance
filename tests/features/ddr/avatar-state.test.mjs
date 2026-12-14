import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chart,createSession} from '../../../features/ddr/session.mjs';
import {avatarState} from '../../../features/ddr/avatar-state.mjs';
const avatar=readFileSync(new URL('../../../avatar.js',import.meta.url),'utf8');
const loop=avatar.match(/for\(const e of game\.events\|\|\[\]\)\{if\(e\.id<=seen\)continue;seen=e\.id;event\(controller,e,game\.bpm\)\}/)?.[0];
if(!loop)throw Error('existing event consumer changed');
const consume=new Function('game','seen','controller','event',loop+';return seen;');
for(let s=0;s<3;s++)for(let d=0;d<5;d++)test(s+'/'+d+' stable ids, window, consumer, pause and round',()=>{
 const notes=chart(s,d),g=createSession(s,d,0),got=[];
 let seen=0;const receive=(_,e)=>got.push(e);
 for(let i=0;i<notes.length;i++){
  const n=notes[i];g.press(n.lane,n.t);
  const a=avatarState(g,s,1,n.t);
  assert.equal(a.round,1);assert.equal(a.bpm,[120,150,174][s]);
  assert.equal(a.events.length,Math.min(i+1,32));assert.equal(a.events.at(-1).id,i+1);
  assert.equal(a.events.at(-1).noteId,i);
  seen=consume(a,seen,null,receive);seen=consume(a,seen,null,receive);
 }
 assert.equal(got.length,notes.length);assert.deepEqual(got.map(e=>e.id),notes.map((_,i)=>i+1));
 const t=notes.at(-1).t;g.pause(t);assert.equal(avatarState(g,s,1,t+2).time,t);
 g.resume(t+2);assert.equal(avatarState(g,s,1,t+2).time,t);
 const fresh=createSession(s,d,t+3);fresh.press(notes[0].lane,t+3+notes[0].t);
 const b=avatarState(fresh,s,2,t+3+notes[0].t);
 assert.equal(b.round,2);assert.equal(b.events[0].id,1);
 let reset=[];consume(b,0,null,(_,e)=>reset.push(e.id));assert.deepEqual(reset,[1]);
});
test('out of note order chord preserves event sequence',()=>{
 const n=chart(0,3),i=n.findIndex((x,i)=>i>0&&x.t===n[i-1].t),g=createSession(0,3,0);
 g.press(n[i].lane,n[i].t);g.press(n[i-1].lane,n[i].t);
 const a=avatarState(g,0,1,n[i].t),tail=a.events.slice(-2);
 assert.deepEqual(tail.map(e=>e.noteId),[i,i-1]);assert.equal(tail[1].id,tail[0].id+1);
});
