import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,createSession} from '../../../features/ddr/session.mjs';
const lengths=[48,96,120,204,264], windows=[.22,.18,.15,.12,.1], bpm=[120,150,174];
const end=s=>2.5+96*60/bpm[s]+2;
// First IEEE-754 representable instant strictly after the inclusive deadline.
function nextUp(x){const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x);b.setBigUint64(0,b.getBigUint64(0)+1n);return b.getFloat64(0);}
function expect(g,expected){const a=g.snapshot(),counts=[0,0,0,0];let score=0,combo=0,maxCombo=0;for(const e of expected){counts[e.grade]++;score+=[1000,700,300,0][e.grade];combo=e.grade===3?0:combo+1;maxCombo=Math.max(maxCombo,combo);}assert.deepEqual(a.events.map(({id,grade})=>({id,grade})),expected);assert.deepEqual(a.counts,counts);assert.equal(a.score,score);assert.equal(a.combo,combo);assert.equal(a.maxCombo,maxCombo);assert.equal(new Set(a.events.map(e=>e.id)).size,a.events.length);assert.equal(a.notes.filter(n=>n.done).length,expected.length);}
for(let s=0;s<3;s++)for(let d=0;d<5;d++){
  const n=chart(s,d),w=windows[d],all=n.map((_,id)=>({id,grade:0}));
  test(`${s}/${d} chart and all success`,()=>{assert.equal(n.length,lengths[d]);assert.ok(n.every((x,i)=>x.lane>=0&&x.lane<4&&(!i||x.t>=n[i-1].t)));assert.equal(new Set(n.map(x=>`${x.t}:${x.lane}`)).size,n.length);const g=createSession(s,d,0);for(const x of n)g.press(x.lane,x.t);g.tick(end(s));expect(g,all);assert.equal(g.snapshot().state,'ended');});
  test(`${s}/${d} all MISS`,()=>{const g=createSession(s,d,0);g.tick(end(s));expect(g,all.map(e=>({...e,grade:3})));assert.equal(g.snapshot().state,'ended');});
  test(`${s}/${d} mixed and same-time rows`,()=>{const g=createSession(s,d,0);const plan=n.map((x,id)=>({id,grade:id%3===0?3:0,at:id%3===0?nextUp(x.t+w):x.t})).sort((a,b)=>a.at-b.at||b.grade-a.grade||a.id-b.id);for(const e of plan){if(e.grade===3)g.tick(e.at);else g.press(n[e.id].lane,e.at);}g.tick(end(s));expect(g,plan.map(({id,grade})=>({id,grade})));});
  test(`${s}/${d} pause, resume and repeated input`,()=>{const g=createSession(s,d,0);const first=n[0];assert.equal(g.inputDown('key',first.lane,first.t).grade,0);assert.equal(g.inputDown('key',first.lane,first.t),null);g.pause(first.t);g.tick(1000);assert.equal(g.time(1000),first.t);assert.equal(g.press(0,1000),null);g.resume(1000);assert.equal(g.time(1000),first.t);for(const x of n.slice(1))g.press(x.lane,1000+x.t-first.t);g.tick(1000+end(s)-first.t);expect(g,all);});
}
// Independent literals from the existing index.html timing table. Use the first isolated note.
const bands=[[.075,.13,.22],[.06,.11,.18],[.045,.09,.15],[.038,.075,.12],[.03,.06,.1]];
for(let d=0;d<5;d++)for(const sign of [-1,1])test(`difficulty ${d} signed ${sign} boundary`,()=>{const first=chart(0,d)[0];for(let grade=0;grade<3;grade++){const g=createSession(0,d,0);assert.equal(g.press(first.lane,first.t+sign*bands[d][grade])?.grade,grade);const out=createSession(0,d,0);const result=out.press(first.lane,first.t+sign*(bands[d][grade]+1e-7));assert.equal(result?.grade,grade===2?undefined:grade+1);}});
test('late MISS before new hit without intermediate frame',()=>{const g=createSession(0,0,0),n=chart(0,0);g.press(n[1].lane,n[1].t);expect(g,[{id:0,grade:3},{id:1,grade:0}]);});
test('offset and manual stop',()=>{const g=createSession(0,0,10),n=chart(0,0);assert.equal(g.press(n[0].lane,10+n[0].t+.2,200).grade,0);g.stop(13);g.tick(1000);assert.equal(g.time(1000),3);assert.equal(g.press(n[1].lane,1000),null);expect(g,[{id:0,grade:0}]);});
test('explicit hard/expert chord rows in each song',()=>{for(let s=0;s<3;s++)for(let d=3;d<5;d++){const n=chart(s,d),i=n.findIndex((x,i)=>i>0&&x.t===n[i-1].t),g=createSession(s,d,0);assert.ok(i>0);const a=g.press(n[i-1].lane,n[i].t),b=g.press(n[i].lane,n[i].t);assert.deepEqual([a.grade,b.grade],[0,0]);assert.notEqual(a.id,b.id);}});
