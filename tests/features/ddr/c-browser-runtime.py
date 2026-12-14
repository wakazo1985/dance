"""B handoff P01-B-01: real Chromium AudioContext with the actual DDR runtime.
Offline DOM event simulation, not physical sound or hardware device testing.
Run: python tests/features/ddr/c-browser-runtime.py
"""
import json
import pathlib
import runpy
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[3]
AUDIO = runpy.run_path(str(pathlib.Path(__file__).with_name('b-browser-audio-clock.py')))['AUDIO']
SOURCES = [(ROOT/'features/ddr'/n).read_text() for n in ('session.mjs','avatar-state.mjs','runtime.mjs')]
JS = r'''async ([audioSource, sources]) => {
 const blob=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
 const u=blob(sources[0]), v=blob(sources[1].replace("'./session.mjs'",JSON.stringify(u)));
 const w=blob(sources[2].replace("'./session.mjs'",JSON.stringify(u)).replace("'./avatar-state.mjs'",JSON.stringify(v)));
 const {chart}=await import(u), {createRuntime}=await import(w);
 const ctx=new AudioContext(), songs=[{bpm:120,root:48},{bpm:150,root:45},{bpm:174,root:50}], bufferCache=new Map();
 const audio=new Function('ctx','songs','bufferCache',audioSource+';return audio')(ctx,songs,bufferCache);
 const buffers=songs.map((_,s)=>audio(s)), master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const keys=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'], aliases=['KeyD','KeyF','KeyJ','KeyK'];
 const cases=[];let phase='ready',pauseStart=0,start=0,error=null;
 const check=(ok,m)=>{if(!ok)throw Error(m)};
 for(let s=0;s<3;s++)for(let d=0;d<5;d++)for(const kind of ['success','miss','mixed']){
  const notes=chart(s,d),g=createRuntime({context:ctx,master,buffer:buffers[s],song:s,difficulty:d});
  const el=document.createElement('div');document.body.append(el);
  el.addEventListener('keydown',e=>g.keyDown(e.code,e.repeat));el.addEventListener('keyup',e=>g.keyUp(e.code));
  el.addEventListener('pointerdown',e=>g.pointerDown(e.pointerId,Number(el.dataset.lane)));el.addEventListener('pointerup',e=>g.pointerUp(e.pointerId));
  const expected=notes.map((_,i)=>kind==='miss'||kind==='mixed'&&i%3===0?3:0);
  cases.push({s,d,kind,notes,g,el,expected,i:0,seen:0,received:[],pausedAt:null});
 }
 function input(c,n,i){const code=(i%2?aliases:keys)[n.lane];if(i%3===0){c.el.dataset.lane=n.lane;c.el.dispatchEvent(new PointerEvent('pointerdown',{pointerId:i+1}));c.el.dispatchEvent(new PointerEvent('pointerup',{pointerId:i+1}));}
  else{c.el.dispatchEvent(new KeyboardEvent('keydown',{code}));c.el.dispatchEvent(new KeyboardEvent('keyup',{code}));}}
 function collect(c,a){for(const e of a.events){if(e.id<=c.seen)continue;c.seen=e.id;c.received.push(e.noteId)}}
 function frame(){try{
  if(phase==='running'||phase==='resumed'){
   for(const c of cases){const a=c.g.avatarState();if(a.state!=='playing')continue;
    while(c.i<c.notes.length&&c.notes[c.i].t<=a.time){const i=c.i++;if(c.expected[i]===0)input(c,c.notes[i],i)}
    c.g.tick();collect(c,c.g.avatarState());}
   if(phase==='running'&&ctx.currentTime-start>3.1){for(const c of cases){check(c.g.pause(),'pause');c.pausedAt=c.g.avatarState().time}pauseStart=ctx.currentTime;phase='paused'}
   else if(phase==='resumed'&&cases.every(c=>c.g.avatarState().state==='ended'))phase='done';
  }else if(phase==='paused'&&ctx.currentTime-pauseStart>.25){for(const c of cases){check(c.g.avatarState().time===c.pausedAt,'pause clock');check(c.g.resume(),'resume')}phase='resumed'}
 }catch(e){error=String(e);phase='error'}if(phase!=='done'&&phase!=='error')setTimeout(frame,2)}
 document.querySelector('#start').onclick=async()=>{await ctx.resume();start=ctx.currentTime;for(const c of cases)c.g.start();phase='running';frame()};
 window.probe={status:()=>phase,error:()=>error,result:()=>cases.map(c=>{
  const a=c.g.snapshot(),actual=Array(c.notes.length).fill(null);for(const e of a.events)actual[e.id]=e.grade;
  const counts=[0,0,0,0];let score=0,combo=0,maxCombo=0;for(const e of a.events){counts[e.grade]++;score+=[1000,700,300,0][e.grade];combo=e.grade===3?0:combo+1;maxCombo=Math.max(maxCombo,combo)}
  const expectedScore=c.expected.reduce((v,g)=>v+(g===0?1000:0),0),errors=actual.flatMap((g,i)=>g===c.expected[i]?[]:[{note:i,expected:c.expected[i],actual:g}]);
  const unique=new Set(a.events.map(e=>e.id)).size===c.notes.length,delivery=c.received.length===c.notes.length&&new Set(c.received).size===c.notes.length;
  const consistent=JSON.stringify(counts)===JSON.stringify(a.counts)&&score===a.score&&combo===a.combo&&maxCombo===a.maxCombo;
  return {song:c.s,difficulty:c.d,scenario:c.kind,notes:c.notes.length,counts:a.counts,score:a.score,expectedScore,combo:a.combo,maxCombo:a.maxCombo,unique,delivery,consistent,errors,pass:!errors.length&&unique&&delivery&&consistent&&a.score===expectedScore&&a.state==='ended'};
 }),close:()=>ctx.close()};
}'''

if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=browser.new_page();page.set_content('<button id="start">Start offline DDR test</button>')
        page.evaluate(JS,[AUDIO,SOURCES]);page.click('#start')
        page.wait_for_function("['done','error'].includes(probe.status())",timeout=90000)
        assert page.evaluate('probe.status()')=='done',page.evaluate('probe.error()')
        rows=page.evaluate('probe.result()');page.evaluate('probe.close()')
        print(json.dumps({'browser':browser.version,'cases':rows,'pass':sum(r['pass'] for r in rows),'fail':sum(not r['pass'] for r in rows),'notes':sum(r['notes'] for r in rows)},ensure_ascii=False))
        browser.close();assert all(r['pass'] for r in rows),'scenario failure; see JSON'
