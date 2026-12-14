import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chart,createSession} from '../../../features/ddr/session.mjs';
// Use the real existing avatar event loop; no renderer is claimed.
const avatar=readFileSync(new URL('../../../avatar.js',import.meta.url),'utf8');
const loop=avatar.match(/for\(const e of game\.events\|\|\[\]\)\{if\(e\.id<=seen\)continue;seen=e\.id;event\(controller,e,game\.bpm\)\}/)?.[0];
if(!loop)throw Error('existing event consumer changed; review fixture');
const consume=new Function('game','seen','controller','event',loop+';return seen;');
// Isolated candidate adapter: preserve note id, expose chronological 1-based event id.
// Input must be full append-only session event list, not a trimmed ring.
const candidate=events=>events.map((e,i)=>({...e,noteId:e.id,id:i+1}));
for(let s=0;s<3;s++)for(let d=0;d<5;d++){
 test(s+'/'+d+' late render: expired MISS before new hit',()=>{
  const n=chart(s,d),g=createSession(s,d,0);
  const first=n[0],second=n.find(x=>x.t>first.t+[.22,.18,.15,.12,.1][d]);
  g.press(second.lane,second.t);
  const a=g.snapshot();
  assert.equal(a.combo,1);assert.deepEqual(a.events.map(e=>[e.id,e.grade]),[[0,3],[1,0]]);
 });
 test(s+'/'+d+' existing consumer integration baseline and candidate',()=>{
  const n=chart(s,d),g=createSession(s,d,0);
  g.press(n[0].lane,n[0].t);g.press(n[1].lane,n[1].t);
  const raw=g.snapshot().events,got=[];
  consume({events:raw,bpm:120},0,null,(_,e)=>got.push(e.id));
  // Document known interface mismatch, not an acceptance test of raw output.
  assert.deepEqual(got,[1]);
  const fixed=[];const events=candidate(raw);
  let seen=consume({events:events.slice(0,1),bpm:120},0,null,(_,e)=>fixed.push(e.noteId));
  seen=consume({events,bpm:120},seen,null,(_,e)=>fixed.push(e.noteId));
  assert.deepEqual(fixed,[0,1]);assert.equal(seen,2);
 });
}
