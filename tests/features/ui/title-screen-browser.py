"""P03/P08 ADD-03: browser DOM acceptance for the isolated title bridge.
Uses real Chromium with synthetic existing-game controls. Not full product/VRM QA.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

SOURCE = Path(__file__).resolve().parents[3] / 'features/ui/title-screen.mjs'
PAGE = '''<!doctype html><html lang="ja"><head><meta charset="utf-8"></head>
<body><div id="titleHost"></div><main id="game">
<select id="song"><option value="0">NEON / 120</option><option value="1">NIGHT / 150</option><option value="2">PULSE / 174</option></select>
<select id="difficulty"><option value="0">BEGINNER</option><option value="1">EASY</option><option value="2" selected>STANDARD</option><option value="3">HARD</option><option value="4">EXPERT</option></select>
<input id="speed" type="range" min="0.7" max="2.6" step="0.1" value="1.5">
<input id="offset" type="range" min="-200" max="200" step="5" value="0">
<input id="volume" type="range" min="0" max="1" step="0.05" value="0.5">
<button id="start">START GAME</button></main>
<script>window.calls=0;window.state='idle';window.events={};
window.stepDriveState=()=>({state:window.state});
for(const id of ['song','difficulty','speed','offset','volume']){
 const el=document.getElementById(id); for(const type of ['change','input'])el.addEventListener(type,()=>{
  window.events[id+':'+type]=(window.events[id+':'+type]||0)+1;
 });}
document.getElementById('start').onclick=()=>{window.calls++;window.state='playing';document.getElementById('start').disabled=true};
</script></body></html>'''
JS = '''async text => {
  const u=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));
  const m=await import(u);URL.revokeObjectURL(u);
  window.title=m.mountTitleScreen({host:document.getElementById('titleHost'),game:document.getElementById('game')});
  return true;
}'''

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        page.set_content(PAGE)
        assert page.evaluate(JS, SOURCE.read_text(encoding='utf-8'))
        assert page.locator('.stepdrive-title h1').inner_text() == 'STEP//DRIVE'
        assert not page.locator('#game').is_visible()
        assert page.locator('#titleHost').is_visible()
        assert page.locator('[data-title-control]').count() == 5
        assert page.locator('[data-title-control="difficulty"]').input_value() == '2'
        page.locator('[data-title-control="song"]').select_option('1')
        page.locator('[data-title-control="difficulty"]').select_option('4')
        page.evaluate('''() => {
         for(const [id,val] of [['speed','2.1'],['offset','25'],['volume','0.7']]){
           let el=document.querySelector('[data-title-control="'+id+'"]');el.value=val;el.dispatchEvent(new Event('input',{bubbles:true}));
         }
        }''')
        actual=page.evaluate('''() => ({values:Object.fromEntries(['song','difficulty','speed','offset','volume'].map(k=>[k,document.getElementById(k).value])),events:window.events,overflow:document.documentElement.scrollWidth>window.innerWidth})''')
        assert actual['values']=={'song':'1','difficulty':'4','speed':'2.1','offset':'25','volume':'0.7'}, actual
        assert actual['events']['song:change']==1 and actual['events']['difficulty:change']==1, actual
        assert all(actual['events'][k+':input']==1 for k in ['speed','offset','volume']),actual
        assert not actual['overflow']
        page.get_by_role('button', name='START GAME').first.click()
        assert page.evaluate('window.calls')==1
        assert page.locator('#game').is_visible()
        assert not page.locator('#titleHost').is_visible()
        assert page.evaluate('window.title.show()') is False
        page.evaluate('''() => {window.state='ended';document.getElementById('start').disabled=false;document.getElementById('song').value='2'}''')
        assert page.evaluate('window.title.show()') is True
        assert page.locator('[data-title-control="song"]').input_value()=='2'
        page.locator('#titleHost button').click()
        assert page.evaluate('window.calls')==2
        assert page.evaluate('''() => {window.title.destroy();return !document.querySelector('.stepdrive-title') && document.getElementById('game').style.display==='' && document.getElementById('titleHost').dataset.stepdriveTitleMounted===undefined}''')
        assert page.evaluate('''async text => {const u=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));const m=await import(u);let failed=false;try{m.mountTitleScreen({host:null,game:document.getElementById('game')})}catch(e){failed=e instanceof TypeError}URL.revokeObjectURL(u);return failed;}''', SOURCE.read_text(encoding='utf-8'))
        print(json.dumps({'browser':browser.version,'tests':{'initial_title':True,'five_settings_synced':True,'mobile_no_overflow':True,'game_start':True,'reopen_when_ended':True,'guard_during_play':True,'second_round':True,'teardown':True,'invalid_mount_rejected':True},'pass':9,'fail':0},ensure_ascii=False))
        browser.close()

if __name__=='__main__': main()
