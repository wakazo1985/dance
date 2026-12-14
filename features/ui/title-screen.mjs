// STEP DRIVE / P03 -> P08 / ADD-03 isolated title-to-play UI.
// Integrates with the existing index.html controls without modifying the protected game.
// Existing game owns song/difficulty/volume/offset/speed and actual audio start.
export function mountTitleScreen({host, game}) {
  const doc=host?.ownerDocument, win=doc?.defaultView;
  if(!doc||!win||!game||host===game||game.ownerDocument!==doc)throw new TypeError('host and game must share a document');
  const names=['song','difficulty','speed','offset','volume'];
  const original=Object.fromEntries(names.map(name=>[name,doc.getElementById(name)]));
  const start=doc.getElementById('start');
  if(!start||typeof start.click!=='function'||names.some(name=>!original[name]))throw new Error('existing STEP DRIVE inputs are required');
  if(host.dataset.stepdriveTitleMounted==='true')throw new Error('title already mounted');
  host.dataset.stepdriveTitleMounted='true';
  const formerDisplay=game.style.display;
  const root=doc.createElement('section');
  root.className='stepdrive-title';
  root.setAttribute('aria-label','STEP DRIVE タイトル');
  const style=doc.createElement('style');
  style.textContent=`.stepdrive-title{box-sizing:border-box;width:100%;max-width:100vw;min-height:100vh;display:grid;place-content:center;gap:20px;padding:24px;background:#090d19;color:#f4f7ff;font:16px system-ui,sans-serif}.stepdrive-title h1{font-size:clamp(36px,9vw,80px);letter-spacing:-.07em;color:#79f5ed;margin:0}.stepdrive-title p{margin:0;color:#aebbd4}.stepdrive-title fieldset{border:1px solid #45536e;border-radius:16px;padding:20px;display:grid;gap:14px;min-width:0;width:min(540px,100%);max-width:100%;box-sizing:border-box}.stepdrive-title label{display:grid;gap:6px}.stepdrive-title select,.stepdrive-title input{width:100%;font:inherit;accent-color:#79f5ed}.stepdrive-title select{background:#1d2a43;color:white;padding:10px;border-radius:8px}.stepdrive-title button{background:#79f5ed;color:#09242a;border:0;padding:14px;border-radius:9px;font:inherit;font-weight:800;cursor:pointer}.stepdrive-title button:disabled{opacity:.5;cursor:default}.stepdrive-return-title{display:block;margin:10px 0 0;width:100%}.stepdrive-return-title[hidden]{display:none}`;
  const title=doc.createElement('h1');title.textContent='STEP//DRIVE';
  const caption=doc.createElement('p');caption.textContent='4-LANE RHYTHM GAME';
  const fields=doc.createElement('fieldset');
  const legend=doc.createElement('legend');legend.textContent='楽曲と設定';fields.append(legend);
  const labels={song:'楽曲',difficulty:'難易度',speed:'スクロール速度',offset:'判定補正',volume:'音量'};
  const controls={};
  for(const name of names){
    const label=doc.createElement('label');label.textContent=labels[name];
    const control=original[name].cloneNode(true);
    control.removeAttribute('id');
    control.removeAttribute('name');
    control.value=original[name].value;
    control.disabled=false;
    control.setAttribute('data-title-control',name);
    label.append(control);fields.append(label);controls[name]=control;
    const eventType=control.tagName==='SELECT'?'change':'input';
    control.addEventListener(eventType,()=>{
      original[name].value=control.value;
      original[name].dispatchEvent(new win.Event(eventType,{bubbles:true}));
    });
  }
  const play=doc.createElement('button');play.type='button';play.textContent='START GAME';
  play.addEventListener('click',()=>{
    if(start.disabled)return;
    game.style.display=formerDisplay;
    host.hidden=true;
    start.click();
    refreshReturn();
  });
  fields.append(play);
  root.append(title,caption,fields);
  host.append(style,root);
  game.style.display='none';

  // Return path for the existing game's ended/idle (including audio-start error) states.
  // No change to the protected game's state machine or start/pause/stop handlers.
  const returnToTitle=doc.createElement('button');
  returnToTitle.type='button';
  returnToTitle.className='stepdrive-return-title';
  returnToTitle.textContent='タイトルへ戻る';
  returnToTitle.hidden=true;
  const actionBar=game.querySelector('.actions');
  if(actionBar)actionBar.insertAdjacentElement('afterend',returnToTitle);
  else game.append(returnToTitle);
  function refreshReturn(){
    const state=win.stepDriveState?.()?.state;
    returnToTitle.hidden=state!=='idle' && state!=='ended';
  }
  returnToTitle.addEventListener('click',()=>{
    show();
    refreshReturn();
  });
  const status=doc.getElementById('status');
  const statusObserver=status&&game.contains(status)&&typeof win.MutationObserver==='function'
    ?new win.MutationObserver(refreshReturn):null;
  statusObserver?.observe(status,{childList:true,characterData:true,subtree:true});
  refreshReturn();
  function show(){
    const state=win.stepDriveState?.()?.state;
    if(state==='playing'||state==='paused'||state==='loading')return false;
    for(const name of names)controls[name].value=original[name].value;
    play.disabled=Boolean(start.disabled);
    host.hidden=false;game.style.display='none';return true;
  }
  function destroy(){
    statusObserver?.disconnect();
    returnToTitle.remove();
    root.remove();style.remove();delete host.dataset.stepdriveTitleMounted;
    host.hidden=true;game.style.display=formerDisplay;
  }
  return {show,destroy,controls,play};
}
