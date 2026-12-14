import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from '../../../features/ddr/session.mjs';
import {createRuntime} from '../../../features/ddr/runtime.mjs';

// P01-B-01: isolate the reported nominal-vs-sampled mixed-combo disagreement.
// Uses the checked-in DDR modules, never an expected list derived from runtime output.
// A deterministic 10ms fake clock checks event ordering only; NOT physical audio QA.
const song=1,difficulty=4,bpm=150,good=.1;
const keys=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'];
function nextUp(value){const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,value);b.setBigUint64(0,b.getBigUint64(0)+1n);return b.getFloat64(0)}
function comboState(events){let combo=0,maxCombo=0,score=0;for(const e of events){combo=e.grade===3?0:combo+1;maxCombo=Math.max(maxCombo,combo);if(e.grade===0)score+=1000}return {combo,maxCombo,score}}
function simulate(step){const notes=chart(song,difficulty);
  const nominal=notes.map((n,id)=>({id,lane:n.lane,grade:id%3===0?3:0,at:id%3===0?nextUp(n.t+good):n.t})).sort((a,b)=>a.at-b.at||b.grade-a.grade||a.id-b.id);
  let currentTime=0,cursor=0;
  const context={get currentTime(){return currentTime},createBufferSource(){return{connect(){},start(){},stop(){},disconnect(){}}}};
  const game=createRuntime({context,master:{gain:{value:1}},buffer:{duration:96*60/bpm+1},song,difficulty});
  assert.equal(game.start(),true);
  const batches=[];
  for(let frame=1;frame<=Math.ceil((2.5+96*60/bpm+2)/step)+2;frame++){
    currentTime=frame*step;
    const due=[];
    while(cursor<nominal.length&&nominal[cursor].at<=currentTime)due.push(nominal[cursor++]);
    if(!due.length)continue;
    due.sort((a,b)=>b.grade-a.grade||a.id-b.id);
    game.tick();
    for(const e of due)if(e.grade===0){game.keyDown(keys[e.lane]);game.keyUp(keys[e.lane]);}
    batches.push({time:currentTime,eventIds:due.map(e=>e.id),grades:due.map(e=>e.grade)});
    if(cursor===nominal.length)break;
  }
  assert.equal(cursor,notes.length,'all scheduled events were submitted');
  const actual=game.snapshot();
  assert.equal(actual.events.length,notes.length,'all notes produced judgments');
  const sampled=batches.flatMap(b=>b.eventIds.map((id,i)=>({id,grade:b.grades[i]})));
  assert.deepEqual(actual.events.map(e=>[e.id,e.grade]),sampled.map(e=>[e.id,e.grade]),'actual runtime follows sampled expiry-first batches');
  const nominalIds=nominal.map(e=>e.id),actualIds=actual.events.map(e=>e.id);
  const first=nominalIds.findIndex((id,i)=>id!==actualIds[i]);
  return {nominal,actual,batches,first,nominalState:comboState(nominal),actualState:comboState(actual.events),nominalAround:nominal.slice(Math.max(0,first-2),first+3).map(e=>({id:e.id,grade:e.grade,at:e.at})),actualAround:actual.events.slice(Math.max(0,first-2),first+3).map(e=>({id:e.id,grade:e.grade,t:e.t}))};
}
test('150 BPM expert: capture first ideal/sampled ordering divergence without hiding mismatch',()=>{
 const r=simulate(.01);
 assert.ok(r.first>=0,'reproduce at least one ideal-vs-sampled difference');
 assert.equal(r.actual.score,r.nominalState.score,'score must remain unchanged');
 assert.deepEqual(r.actual.counts,[176,0,0,88]);
 assert.deepEqual([r.actual.combo,r.actual.maxCombo],[r.actualState.combo,r.actualState.maxCombo]);
 assert.deepEqual([r.nominalState.combo,r.nominalState.maxCombo,r.nominalState.score],[1,3,176000]);
 console.log(JSON.stringify({firstDifferenceIndex:r.first,nominalAround:r.nominalAround,actualAround:r.actualAround,nominalState:r.nominalState,sampledState:r.actualState,sampleStepMs:10}));

});

test('150 BPM expert: different sampled boundaries preserve scores but alter final combo',()=>{
 const nominal=simulate(.01),sampled=simulate(.006);
 assert.ok(nominal.first>=0);
 assert.ok(sampled.first>=0);
 assert.deepEqual(nominal.nominalState,sampled.nominalState,'same ideal chart and expected event plan');
 assert.deepEqual(nominal.nominalState,{combo:1,maxCombo:3,score:176000});
 assert.deepEqual({combo:sampled.actual.combo,maxCombo:sampled.actual.maxCombo,score:sampled.actual.score},
                  {combo:2,maxCombo:3,score:176000},'reproduce C browser final combo=2 using 6ms sampled batches');
 assert.equal(nominal.actual.score,sampled.actual.score);
 assert.deepEqual(sampled.actual.counts,[176,0,0,88]);
 console.log(JSON.stringify({sampleStepMs:6,firstDifferenceIndex:sampled.first,
   nominalAround:sampled.nominalAround,actualAround:sampled.actualAround,
   nominalState:sampled.nominalState,sampledState:sampled.actualState}));
});
