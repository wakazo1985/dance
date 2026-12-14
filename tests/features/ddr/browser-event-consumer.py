"""P01-B-01: isolated browser smoke test for lossless DDR event-consumer.

Uses real Chromium + AudioContext buffer-source API. The event clock is
synthetic to avoid waiting for full tracks; this is NOT physical input timing QA.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[3]
SOURCES=[(ROOT/'features/ddr'/name).read_text() for name in
 ('session.mjs','avatar-state.mjs','runtime.mjs','event-consumer.mjs')]
JS=r'''async sources => {
  const blob=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
  const session=blob(sources[0]);
  const avatar=blob(sources[1].replace("'./session.mjs'",JSON.stringify(session)));
  const runtime=blob(sources[2].replace("'./session.mjs'",JSON.stringify(session)).replace("'./avatar-state.mjs'",JSON.stringify(avatar)));
  const consumer=blob(sources[3]);
  const {chart,songs}=await import(session);
  const {createRuntime}=await import(runtime);
  const {createEventConsumer}=await import(consumer);
  const ctx=new AudioContext(),master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  const key=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'];
  let t=0,base=0;
  const clock={get currentTime(){return t},createBufferSource:()=>ctx.createBufferSource()};
  const results=[];
  for(let si=0;si<3;si++)for(let d=0;d<5;d++){
    const notes=chart(si,d);
    const buffer=ctx.createBuffer(1,Math.ceil((96*60/songs[si]+1)*ctx.sampleRate),ctx.sampleRate);
    const g=createRuntime({context:clock,master,buffer,song:si,difficulty:d});
    const feed=createEventConsumer(g);
    t=0;base=0;
    if(!g.start())throw new Error('start failed');
    const hit=n=>{t=base+n.t;const e=g.keyDown(key[n.lane]);g.keyUp(key[n.lane]);if(e?.grade!==0)throw new Error("hit failed "+si+"/"+d+"/"+n.t)};
    for(const n of notes.slice(0,48))hit(n);
    if(g.avatarState().events.length!==32)throw new Error('legacy window changed');
    const first=feed.poll();
    if(first.events.length!==48||first.events[0].id!==1||first.events[47].id!==48)throw new Error('first 48 lost');
    if(feed.poll().events.length!==0)throw new Error('duplicate events');
    for(const n of notes.slice(48))hit(n);
    const rest=feed.poll();
    if(rest.events.length!==notes.length-48||rest.cursor!==notes.length)throw new Error('backlog lost');
    if(rest.events.some((e,i)=>e.id!==49+i||e.noteId!==48+i))throw new Error('event order wrong');
    if(g.snapshot().score!==1000*notes.length)throw new Error('score wrong');
    if(!g.stop())throw new Error('stop failed');
    results.push({song:si,difficulty:d,notes:notes.length,first:48,rest:rest.events.length,round:rest.round,score:g.snapshot().score,pass:true});
  }
  await ctx.close();
  return results;
}'''

if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=browser.new_page()
        page.set_content('<button id="start">Start browser adapter check</button>')
        # Playwright evaluates the module in a browser context; nothing is written to the product.
        result=page.evaluate(JS, SOURCES)
        print(json.dumps({'browser':browser.version,'pass':sum(r['pass'] for r in result),
                          'fail':sum(not r['pass'] for r in result),'cases':result},ensure_ascii=False))
        assert len(result)==15 and all(r['pass'] for r in result)
        browser.close()
