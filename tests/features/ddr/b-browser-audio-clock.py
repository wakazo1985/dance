"""P01-B-01: isolated Chromium Web Audio smoke test, not physical sound/device QA.
Run from a checkout with Python playwright and Chromium installed.
The audio() fixture is copied from the fixed index.html; no external code.
"""
import json
import pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[3]
AUDIO = r'''function audio(si){if(bufferCache.has(si))return bufferCache.get(si);const {bpm,root}=songs[si], beat=60/bpm, sr=ctx.sampleRate,len=Math.ceil((96*beat+1)*sr),buf=ctx.createBuffer(1,len,sr),x=buf.getChannelData(0);let seed=713;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1};function add(at,secs,fn){let start=Math.round(at*sr);for(let i=0;i<secs*sr&&start+i<len;i++)x[start+i]+=fn(i/sr)}const hz=n=>440*2**((n-69)/12), prog=[0,0,3,5,0,0,7,5],melody=[12,19,15,19,12,17,15,10,12,19,15,22,19,17,15,10];for(let b=0;b<96;b++){let t=b*beat,r=root+prog[Math.floor(b/4)%8];add(t,.26,s=>.45*Math.sin(2*Math.PI*(50*s+5*(1-Math.exp(-s*40))))*Math.exp(-s*17));if(b%2===1)add(t,.16,s=>rand()*.18*Math.exp(-s*28)+Math.sin(2*Math.PI*180*s)*.08*Math.exp(-s*34));for(let h=0;h<2;h++){let p=t+h*beat/2,f=hz(r+(h?12:0));add(p,beat*.42,s=>(Math.sin(2*Math.PI*f*s)+.3*Math.sin(4*Math.PI*f*s))*.14*Math.min(1,s*120)*Math.exp(-s*8));add(p,.065,s=>rand()*.075*Math.exp(-s*70));let m=hz(root+melody[(b*2+h)%melody.length]+12);add(p,beat*.38,s=>(Math.sin(2*Math.PI*m*s)+.2*Math.sin(4*Math.PI*m*s))*.095*Math.min(1,s*150)*Math.exp(-s*12));}}for(let i=0;i<len;i++)x[i]=Math.tanh(x[i]*1.3);bufferCache.set(si,buf);return buf;}'''

def main():
    module=(ROOT/'features/ddr/session.mjs').read_text()
    with sync_playwright() as p:
            browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
            page = browser.new_page()
            page.set_content('<button id="start">Start audio</button><button id="pad">Right</button>')
            page.evaluate('''async ([audioSource,moduleSource]) => {
                const url=URL.createObjectURL(new Blob([moduleSource],{type:'text/javascript'}));
                const {createSession,chart,lead}=await import(url);URL.revokeObjectURL(url);
                const ctx=new AudioContext(), songs=[{bpm:120,root:48},{bpm:150,root:45},{bpm:174,root:50}], bufferCache=new Map();
                const audio=new Function('ctx','songs','bufferCache',audioSource+';return audio')(ctx,songs,bufferCache);
                const master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
                const buffers=songs.map((s,i)=>{const b=audio(i),x=b.getChannelData(0);let peak=0;for(const y of x){if(!Number.isFinite(y))throw Error('non-finite sample');peak=Math.max(peak,Math.abs(y))}return {length:b.length,expected:Math.ceil((96*(60/s.bpm)+1)*ctx.sampleRate),peak,duration:b.duration}});
                let g,track,started=false;const keys={ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3,KeyD:0,KeyF:1,KeyJ:2,KeyK:3};
                function play(t,now){track=ctx.createBufferSource();track.buffer=audio(0);track.connect(master);track.start(now+Math.max(0,lead-t),Math.max(0,t-lead));}
                function stop(){if(track){track.stop();track.disconnect();track=null;}}
                document.querySelector('#start').onclick=async()=>{await ctx.resume();const now=ctx.currentTime;g=createSession(0,0,now,lead+audio(0).duration);play(0,now);started=true;document.activeElement.blur();};
                window.addEventListener('keydown',e=>{if(g&&!e.repeat&&e.code in keys)g.inputDown(e.code,keys[e.code],ctx.currentTime)});
                window.addEventListener('keyup',e=>g?.inputUp(e.code));
                const notes=chart(0,0);document.querySelector('#pad').onpointerdown=()=>g.inputDown('pointer',notes[1].lane,ctx.currentTime);
                document.querySelector('#pad').onpointerup=()=>g.inputUp('pointer');
                function frame(){if(g)g.tick(ctx.currentTime);requestAnimationFrame(frame)}requestAnimationFrame(frame);
                window.probe={buffers,notes,ready:()=>started,clock:()=>ctx.currentTime,time:()=>g.time(ctx.currentTime),snapshot:()=>g.snapshot(),pause:()=>{g.pause(ctx.currentTime);stop()},resume:()=>{const now=ctx.currentTime;g.resume(now);play(g.time(now),now)},close:()=>{stop();return ctx.close()}};
            }''', [AUDIO,module])
            buffers=page.evaluate('probe.buffers')
            assert all(b['length']==b['expected'] and 0<b['peak']<=1 for b in buffers), buffers
            page.click('#start')
            page.wait_for_function('probe.ready()')
            first=page.evaluate('probe.notes[0]')
            page.wait_for_function('t => probe.time() >= t', arg=first['t']-.015, polling=5)
            page.keyboard.press(['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'][first['lane']])
            page.wait_for_function('probe.snapshot().events.length >= 1')
            e0=page.evaluate('probe.snapshot().events[0]')
            assert e0['id']==0 and e0['grade']<3, e0
            page.evaluate('probe.pause()')
            t0,c0=page.evaluate('[probe.time(),probe.clock()]')
            page.wait_for_timeout(250)
            t1,c1=page.evaluate('[probe.time(),probe.clock()]')
            assert t0==t1 and c1>c0, (t0,t1,c0,c1)
            page.evaluate('probe.resume()')
            second=page.evaluate('probe.notes[1]')
            page.wait_for_function('t => probe.time() >= t', arg=second['t']-.035, polling=5)
            page.locator('#pad').click()
            page.wait_for_function('probe.snapshot().events.length >= 2')
            e1=page.evaluate('probe.snapshot().events[1]')
            assert e1['id']==1 and e1['grade']<3, e1
            third=page.evaluate('probe.notes[2]')
            page.wait_for_function('t => probe.time() > t', arg=third['t']+.23, polling=5)
            page.wait_for_function('probe.snapshot().events.length >= 3')
            e2=page.evaluate('probe.snapshot().events[2]')
            assert e2['id']==2 and e2['grade']==3, e2
            a=page.evaluate('probe.snapshot()')
            assert a['combo']==0 and a['maxCombo']==2 and len({e['id'] for e in a['events']})==len(a['events']), a
            page.evaluate('probe.close()')
            print(json.dumps({'browser':browser.version,'audio_buffers':buffers,'pause_time':t0,'audio_clock_advance':c1-c0,'events':[e0,e1,e2],'score':a['score'],'maxCombo':a['maxCombo'],'PASS':True},ensure_ascii=False))
            browser.close()

if __name__=='__main__':
    main()
