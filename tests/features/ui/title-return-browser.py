"""P03/P08 F-UI ADD-03: actual UI module in Chromium; synthetic host controls only.
This does NOT demonstrate the production index.html, AudioContext or VRM integration.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

SOURCE = Path(__file__).resolve().parents[3] / 'features/ui/title-screen.mjs'
PAGE = '''<!doctype html><html><body><div id="titleHost"></div><main id="game"><select id="song"><option value="0">A</option><option value="1">B</option></select><select id="difficulty"><option value="0">Beginner</option><option value="1">Expert</option></select><input id="speed" type="range" min="0.7" max="2.6" step="0.1" value="1.5"><input id="offset" type="range" min="-200" max="200" step="5" value="0"><input id="volume" type="range" min="0" max="1" step="0.05" value="0.5"><div class="actions"><button id="start">START</button></div><p id="status">Ready</p></main><script>window.state='idle';window.startCalls=0;window.stepDriveState=()=>({state:window.state});document.getElementById('start').onclick=()=>{window.startCalls++;window.state='playing';document.getElementById('status').textContent='Playing';};</script></body></html>'''
BOOT = '''async source => {
 const u=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
 const m=await import(u);URL.revokeObjectURL(u);
 window.title=m.mountTitleScreen({host:document.getElementById('titleHost'),game:document.getElementById('game')});
}'''

def main():
    checks = {}
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844})
        page.set_content(PAGE)
        page.evaluate(BOOT, SOURCE.read_text(encoding='utf-8'))
        ret=page.locator('.stepdrive-return-title')
        assert not page.locator('#game').is_visible()
        checks['initial_title_visible']=True
        assert ret.count()==1
        checks['return_control_created']=True
        page.locator('[data-title-control="song"]').select_option('1')
        assert page.locator('#song').input_value()=='1'
        checks['song_sync']=True
        page.locator('#titleHost button').click()
        assert page.evaluate('window.state')=='playing'
        assert page.locator('#game').is_visible()
        assert ret.is_hidden()
        checks['start_preserves_original_handler']=True
        assert page.evaluate('window.title.show()') is False
        checks['return_blocked_during_play']=True
        page.evaluate('''() => {window.state='paused';document.getElementById('status').textContent='Paused';}''')
        assert ret.is_hidden()
        checks['return_blocked_while_paused']=True
        page.evaluate('''() => {window.state='ended';document.getElementById('song').value='0';document.getElementById('status').textContent='Result';}''')
        assert ret.is_visible()
        checks['return_appears_on_end']=True
        ret.click()
        assert page.locator('#titleHost').is_visible()
        assert not page.locator('#game').is_visible()
        assert page.locator('[data-title-control="song"]').input_value()=='0'
        checks['return_syncs_current_selection']=True
        page.evaluate('''() => {document.getElementById('start').onclick=()=>{window.startCalls++;window.state='idle';document.getElementById('status').textContent='Audio initialization error';};}''')
        page.locator('#titleHost button').click()
        assert page.locator('#game').is_visible()
        assert ret.is_visible()
        checks['failed_audio_start_has_return_path']=True
        ret.click()
        assert page.locator('#titleHost').is_visible()
        checks['return_from_audio_error']=True
        page.evaluate('window.title.destroy()')
        assert page.locator('.stepdrive-return-title').count()==0
        assert page.locator('.stepdrive-title').count()==0
        assert page.locator('#game').is_visible()
        checks['destroy_cleans_up_return_button']=True
        print(json.dumps({'browser':browser.version,'checks':checks,'passed':sum(checks.values()),'failed':0},ensure_ascii=False))
        browser.close()

if __name__=='__main__':main()
