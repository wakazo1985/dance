// P01-B-01 / F-DDR: isolated adaptation of index.html (blob 9c0c5d6de1b8126b52717c70cac5c448ef231446).
// Keep existing BPM, chart, timing windows, score and per-note combo. No third-party code copied.
export const songs=Object.freeze([120,150,174]);
export const timings=Object.freeze([[.075,.13,.22],[.06,.11,.18],[.045,.09,.15],[.038,.075,.12],[.03,.06,.1]].map(Object.freeze));
export const weights=Object.freeze([1000,700,300,0]), lead=2.5;
export function chart(si,d){const beat=60/songs[si],result=[];const patterns=[[0,3,1,2],[0,1,3,2],[1,0,2,3],[2,3,1,0],[0,2,1,3],[3,1,2,0]];let k=0;for(let b=0;b<96;b++){const slots=d===0?(b%2===0?[0]:[]):d===1?[0]:d===2?(b%4===3?[0,.5]:[0]):d===3?[0,.5]:(b%4===3?[0,.25,.5,.75]:[0,.5]);for(const slot of slots){const pattern=patterns[(Math.floor(b/4)+si)%patterns.length],lane=pattern[k++%4];result.push({t:lead+(b+slot)*beat,lane,done:false});if(slot===0&&((d===3&&b%8===4)||(d===4&&b%4===2)))result.push({t:lead+b*beat,lane:(lane+3)%4,done:false});}}return result;}
// now: AudioContext.currentTime in seconds; duration: lead + actual AudioBuffer.duration.
// Pass offset in milliseconds as in index.html. Device adapters supply unique edge tokens.
export function createSession(si,d,now,duration=lead+96*60/songs[si]+1){
  if(!Number.isInteger(si)||!Number.isInteger(d)||!songs[si]||!timings[d]||!Number.isFinite(now)||!Number.isFinite(duration)||duration<=0)throw new RangeError('invalid session');
  const notes=chart(si,d), [perfect,great,good]=timings[d], counts=[0,0,0,0], events=[],held=new Set();
  let origin=now,pausedAt=0,state='playing',score=0,combo=0,maxCombo=0;
  const time=now=>state==='paused'||state==='ended'?pausedAt:now-origin;
  const adjusted=(now,offset)=>time(now)-offset/1000;
  const grade=(i,g,t)=>{const n=notes[i];if(n.done)return null;n.done=true;counts[g]++;score+=weights[g];combo=g===3?0:combo+1;maxCombo=Math.max(maxCombo,combo);const event={id:i,lane:n.lane,grade:g,t};events.push(event);return {...event};};
  const expire=(t,raw)=>{for(let i=0;i<notes.length;i++){const n=notes[i];if(t<=n.t+good)break;if(!n.done)grade(i,3,raw);}};
  function stop(now){if(state==='ended')return;pausedAt=time(now);state='ended';held.clear();}
  function tick(now,offset=0){if(state!=='playing')return;const raw=time(now);expire(adjusted(now,offset),raw);if(raw>=duration+.2)stop(now);}
  function press(lane,now,offset=0){if(state!=='playing'||!Number.isInteger(lane)||lane<0||lane>3)return null;tick(now,offset);if(state!=='playing')return null;const t=adjusted(now,offset),raw=time(now);let target=-1,dist=Infinity;
    for(let i=0;i<notes.length;i++){const n=notes[i];if(t<n.t-good)break;if(n.done||n.lane!==lane||t<n.t-good||t>n.t+good)continue;const a=Math.abs(t-n.t);if(a<dist){dist=a;target=i;}}
    if(target<0)return null;const n=notes[target],inside=w=>t>=n.t-w&&t<=n.t+w;return grade(target,inside(perfect)?0:inside(great)?1:2,raw);
  }
  function inputDown(token,lane,now,offset=0){if(state!=='playing'||held.has(token))return null;held.add(token);return press(lane,now,offset);}
  function inputUp(token){held.delete(token);}
  function pause(now,offset=0){if(state!=='playing')return;tick(now,offset);if(state!=='playing')return;pausedAt=time(now);state='paused';held.clear();}
  function resume(now){if(state!=='paused')return;origin=now-pausedAt;state='playing';held.clear();}
  const snapshot=()=>({state,score,combo,maxCombo,counts:[...counts],notes:notes.map(n=>({...n})),events:events.map(e=>({...e}))});
  return {time,tick,press,inputDown,inputUp,pause,resume,stop,snapshot};
}
