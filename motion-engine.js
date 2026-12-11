// Event-driven single-player motion scheduler.
// Design: StepMania judged rows, StepFever audio time, Beat Bricks Live
// app.js Dancer.transition / worker message protocol. No autonomous pump.
export class MotionEngine {
  constructor({workerFactory=()=>new Worker(new URL('./motionbricks/worker.js',import.meta.url),{type:'module'}),now=()=>performance.now(),onStatus=()=>{}}={}){
    Object.assign(this,{workerFactory,now,onStatus,worker:null,state:'idle',backend:null,epoch:0,requestId:0,pending:null,queued:null,segment:null,lastMs:650,lastError:null});
  }
  init(skeleton,modelUrl,prefer){
    this.cancel();this.worker?.terminate();this.pending=null;this.state='loading';this.onStatus(this.state);
    try{
      const w=this.worker=this.workerFactory();w.onmessage=e=>{if(w===this.worker)this.receive(e.data)};
      w.onerror=e=>{if(w===this.worker)this.fail(e.message||'worker error')};
      w.postMessage({type:'init',modelUrl,skeleton,prefer});
    }catch(e){this.fail(e.message)}
  }
  cancel(){this.epoch++;this.queued=null;this.segment=null;}
  fail(message){this.lastError=message;this.state='failed';this.pending=null;this.queued=null;this.segment=null;this.worker?.terminate();this.worker=null;this.onStatus(this.state,message)}
  request(spec){
    if(this.state!=='ready')return false;
    this.queued={...spec,epoch:this.epoch};this.pump();return true;
  }
  pump(){
    if(this.pending||!this.queued||this.state!=='ready')return;
    const s=this.queued;this.queued=null;
    if(s.epoch!==this.epoch)return;
    const id=++this.requestId;
    this.pending={...s,id,sent:this.now()};
    try{this.worker.postMessage({type:'generate',id,context:s.context,target:s.target,allowedTokens:[s.tokens]})}catch(e){this.fail(e.message)}
  }
  receive(m){
    if(m.type==='ready'){this.state='ready';this.backend=m.backend;this.lastMs=m.warmupMs||650;this.onStatus(this.state,this.backend);this.pump();return;}
    if(m.type==='progress'){this.onStatus('loading',m);return;}
    if(m.type==='error'){
      if(m.id!==undefined&&m.id!==this.pending?.id)return;
      if(m.id!==undefined&&this.pending?.epoch!==this.epoch){this.pending=null;this.pump();return;}
      this.fail(m.text);return;
    }
    if(m.type!=='result'||m.id!==this.pending?.id)return;
    const p=this.pending;this.pending=null;this.lastMs=this.now()-p.sent;
    // Stale results are discarded after a MISS, reset, pause or superseding row.
    if(p.epoch===this.epoch){
      const expectedFrames=4*p.tokens-6,valid=m.tokens===p.tokens&&m.frames===expectedFrames&&m.poses?.length===expectedFrames*p.joints*7&&m.poses.every(Number.isFinite)&&m.contacts?.length===expectedFrames&&m.contacts.every(a=>a.length===4&&Array.from(a).every(Number.isFinite));
      if(!valid){this.fail('Invalid MotionBricks output');return;}
      const received=p.clock();
      if(received<=p.start+.05&&p.start+p.duration<=p.until+.001){
        this.segment={epoch:p.epoch,start:p.start,until:p.until,frames:m.frames,poses:m.poses,contacts:m.contacts,joints:p.joints,duration:p.duration};
      }
    }
    this.pump();
  }
  sample(t){
    const s=this.segment;if(!s||s.epoch!==this.epoch||t<s.start||t>=s.until||t>=s.start+s.duration)return null;
    const n=Math.min(s.frames-1,Math.max(0,Math.floor((t-s.start)/s.duration*(s.frames-1))));
    const off=n*s.joints*7,pose=Array.from({length:s.joints},(_,j)=>Array.from(s.poses.subarray(off+j*7,off+j*7+7)));
    return {pose,contacts:s.contacts[n]};
  }
}
// Resolve same-chart-row inputs, irrespective of physical tap order.
// MISS takes priority within a row. Duplicate lanes do not increment the set.
export function resolveRow(current,e){
  const row=e.noteTime??e.t;
  if(!current||current.row!==row)return {row,lanes:e.grade===3?[]:[e.lane],miss:e.grade===3};
  return {row,lanes:e.grade===3?current.lanes:[...new Set([...current.lanes,e.lane])].sort((a,b)=>a-b),miss:current.miss||e.grade===3};
}
