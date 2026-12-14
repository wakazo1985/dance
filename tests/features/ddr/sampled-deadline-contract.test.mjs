import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,createSession,songs,timings} from '../../../features/ddr/session.mjs';

// Same P01-B-01 score, GOOD window and per-note combo contract as index.html.
// Independently schedule misses at the first observed instant STRICTLY AFTER
// the deadline; hits use the first observed time AT/AFTER the note timestamp.
// The observation clock is sampled, so nominal/ideal hit times are not input times.
function firstSample(t,step,phase,strict){
  let k=Math.max(0,Math.ceil((t-phase)/step));
  while((phase+k*step)<t||(strict&&(phase+k*step)<=t)) k++;
  return phase+k*step;
}
function expectedState(events){
  let score=0,combo=0,maxCombo=0;
  for(const e of events){
    if(e.grade===3)combo=0;else{combo++;score+=1000;}
    maxCombo=Math.max(maxCombo,combo);
  }
  return {score,combo,maxCombo};
}
function verify(si,d,step,phase){
  const notes=chart(si,d),good=timings[d][2],session=createSession(si,d,0);
  const schedule=notes.map((n,id)=>({id,lane:n.lane,grade:id%3===0?3:0,
    sample:firstSample(n.t+(id%3===0?good:0),step,phase,id%3===0)}));
  // The existing game processes expired notes before freshly sampled key events.
  // This is independent of session.snapshot or generated event order.
  schedule.sort((a,b)=>a.sample-b.sample||b.grade-a.grade||a.id-b.id);
  const expected=[];
  for(let i=0;i<schedule.length;){
    const sample=schedule[i].sample;
    let j=i;
    while(j<schedule.length&&schedule[j].sample===sample)j++;
    const group=schedule.slice(i,j);
    session.tick(sample);
    for(const e of group){
      expected.push({id:e.id,lane:e.lane,grade:e.grade});
      if(e.grade!==3){
        const token=`note-${e.id}`;
        const result=session.inputDown(token,e.lane,sample);
        assert.equal(result?.id,e.id,`missed/incorrect hit for ${si}/${d}/${e.id} sample ${sample}`);
        assert.equal(result?.grade,0,`unexpected grade for ${si}/${d}/${e.id}`);
        session.inputUp(token);
      }
    }
    const actual=session.snapshot(), exp=expectedState(expected);
    assert.deepEqual(actual.events.map(({id,lane,grade})=>({id,lane,grade})),expected,
      `event order at ${si}/${d}/${step}/${phase}: sample ${sample}`);
    assert.deepEqual([actual.score,actual.combo,actual.maxCombo],
      [exp.score,exp.combo,exp.maxCombo],`combo/score at ${sample}`);
    i=j;
  }
  const final=session.snapshot(), exp=expectedState(expected);
  assert.equal(final.events.length,notes.length);
  assert.deepEqual(final.counts,[notes.length-Math.ceil(notes.length/3),0,0,Math.ceil(notes.length/3)]);
  assert.deepEqual([final.score,final.combo,final.maxCombo],[exp.score,exp.combo,exp.maxCombo]);
  return {combo:final.combo,maxCombo:final.maxCombo,score:final.score};
}
const steps=[.006,.01,1/60];
for(let si=0;si<songs.length;si++)for(let d=0;d<5;d++)for(const step of steps)
  for(const part of [0,1/3,2/3])test(`sampled time judgment: song ${si}, difficulty ${d}, step ${step}, phase ${part}`,()=>{
    verify(si,d,step,step*part);
  });
// Fix the exact flagged case as a noncircular contract regression.
test('150BPM expert: 6ms vs 10ms inputs are at different timestamps, so sampled combo may differ',()=>{
  const a=verify(1,4,.006,0),b=verify(1,4,.01,0);
  assert.deepEqual(a,{combo:2,maxCombo:3,score:176000});
  assert.deepEqual(b,{combo:1,maxCombo:3,score:176000});
});
