"""P01-B-01: B's mixed oracle on a real sampled Chromium audio clock."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
SOURCES = [(ROOT/'features/ddr'/n).read_text() for n in ('session.mjs','avatar-state.mjs','runtime.mjs')]
JS = r'''async sources => {
 const blob=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
 const u=blob(sources[0]),v=blob(sources[1].replace("'./session.mjs'",JSON.stringify(u)));
 const w=blob(sources[2].replace("'./session.mjs'",JSON.stringify(u)).replace("'./avatar-state.mjs'",JSON.stringify(v)));
 const {chart}=await import(u),{createRuntime}=await import(w);
 const ctx=new AudioContext(),master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const bpms=[120,150,174],good=[.22,.18,.15,.12,.1],keys=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'];
 const buffers=bpms.map(b=>ctx.createBuffer(1,Math.ceil((96*(60/b)+1)*ctx.sampleRate),ctx.sampleRate));
 function nextUp(x){const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x);b.setBigUint64(0,b.getBigUint64(0)+1n);return b.getFloat64(0);}
 const project=e=>[e.id,e.lane,e.grade];
 const state=events=>{let combo=0,maxCombo=0,score=0;for(const e of events){combo=e.grade===3?0:combo+1;maxCombo=Math.max(maxCombo,combo);score+=e.grade===0?1000:0}return [combo,maxCombo,score]};
 let sample=0,origin=0,phase='ready',error=null;const cases=[];
 // One actual AudioContext reading per batch; real buffer sources, silent buffers.
 const clock={get currentTime(){return sample},createBufferSource:()=>ctx.createBufferSource()};
 for(let s=0;s<3;s++)for(let d=0;d<5;d++){
  const notes=chart(s,d),g=createRuntime({context:clock,master,buffer:buffers[s],song:s,difficulty:d});
  // B's precomputed independent nominal plan, not based on emitted events.
  const plan=notes.map((n,id)=>({id,lane:n.lane,grade:id%3===0?3:0,at:id%3===0?nextUp(n.t+good[d]):n.t})).sort((a,b)=>a.at-b.at||b.grade-a.grade||a.id-b.id);
  const el=document.createElement('div');document.body.append(el);
  el.addEventListener('keydown',e=>g.keyDown(e.code,e.repeat));el.addEventListener('keyup',e=>g.keyUp(e.code));
  cases.push({s,d,notes,g,plan,el,cursor:0,expected:[],errors:[],maxDelay:0,checks:0});
 }
 function compare(c,t){const a=c.g.snapshot(),e=c.expected,p=c.g.avatarState().events;
  const order=JSON.stringify(a.events.map(project))===JSON.stringify(e.map(project));
  const score=JSON.stringify([a.combo,a.maxCombo,a.score])===JSON.stringify(state(e));
  const first=Math.max(0,e.length-32),window=JSON.stringify(p.map(x=>[x.id,x.noteId,x.grade]))===JSON.stringify(e.slice(first).map((x,i)=>[first+i+1,x.id,x.grade]));
  c.checks++;if(!(order&&score&&window)&&c.errors.length<3)c.errors.push({t,order,score,window,actual:a.events.slice(-5).map(project),expected:e.slice(-5).map(project)});
 }
 function frame(){try{sample=ctx.currentTime;const t=sample-origin;
  for(const c of cases){if(c.g.avatarState().state==='ended')continue;
   const due=[];while(c.cursor<c.plan.length&&c.plan[c.cursor].at<=t)due.push(c.plan[c.cursor++]);
   // Sampled batches may merge nominal times. Expiry precedes input in the existing contract.
   due.sort((a,b)=>b.grade-a.grade||a.id-b.id);c.expected.push(...due);
   c.g.tick();for(const e of due)if(e.grade===0){c.maxDelay=Math.max(c.maxDelay,t-e.at);c.el.dispatchEvent(new KeyboardEvent('keydown',{code:keys[e.lane]}));c.el.dispatchEvent(new KeyboardEvent('keyup',{code:keys[e.lane]}));}
   if(due.length||c.g.avatarState().state==='ended')compare(c,t);
  }
  if(cases.every(c=>c.g.avatarState().state==='ended'))phase='done';
 }catch(e){error=String(e);phase='error'}if(phase==='running')setTimeout(frame,2)}
 document.querySelector('#start').onclick=async()=>{await ctx.resume();sample=ctx.currentTime;origin=sample;for(const c of cases)c.g.start();phase='running';frame()};
 window.probe={status:()=>phase,error:()=>error,result:()=>cases.map(c=>{const a=c.g.snapshot();return {song:c.s,difficulty:c.d,notes:c.notes.length,checks:c.checks,counts:a.counts,score:a.score,combo:a.combo,maxCombo:a.maxCombo,nominalOrder:JSON.stringify(a.events.map(project))===JSON.stringify(c.plan.map(project)),nominalState:state(c.plan),sampledState:state(c.expected),maxDelayMs:c.maxDelay*1000,errors:c.errors,pass:!c.errors.length&&c.expected.length===c.notes.length&&a.events.length===c.notes.length&&a.counts[0]===c.notes.length*2/3&&a.counts[3]===c.notes.length/3}}),close:()=>ctx.close()};
}'''

if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=browser.new_page();page.set_content('<button id="start">Start mixed oracle</button>')
        page.evaluate(JS,SOURCES);page.click('#start')
        page.wait_for_function("['done','error'].includes(probe.status())",timeout=90000)
        assert page.evaluate('probe.status()')=='done',page.evaluate('probe.error()')
        rows=page.evaluate('probe.result()');page.evaluate('probe.close()')
        print(json.dumps({'browser':browser.version,'cases':rows,'pass':sum(r['pass'] for r in rows),'fail':sum(not r['pass'] for r in rows),'nominalOrderPass':sum(r['nominalOrder'] for r in rows)},ensure_ascii=False))
        browser.close();assert all(r['pass'] for r in rows),'sampled oracle mismatch'
