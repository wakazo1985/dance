// P01-B-01 / F-DDR — C continuation. Isolated Web Audio and device adapter.
// Reuses session.mjs and index.html 9c0c5d6de1b8126b52717c70cac5c448ef231446.
// Does not install listeners or change the product; caller owns AudioContext.resume and DOM.
import {createSession,songs,lead} from './session.mjs';
export const keyMap=Object.freeze({ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3,KeyD:0,KeyF:1,KeyJ:2,KeyK:3});
const gamepadButtons=[14,13,12,15];
export function createRuntime({context,master,buffer,song,difficulty,offsetMs=0}){
  if(!context||!master||!buffer||!Number.isFinite(buffer.duration)||buffer.duration<=0)throw new TypeError('audio dependencies');
  if(!Number.isFinite(offsetMs))throw new RangeError('offset');
  let session=null,track=null,mode='idle',round=0,padHeld=[false,false,false,false];
  const now=()=>context.currentTime, duration=lead+buffer.duration;
  function stopTrack(){const old=track;track=null;if(old){try{old.stop()}catch{}old.disconnect()}}
  function playTrack(t,at){const source=context.createBufferSource();try{source.buffer=buffer;source.connect(master);source.start(at+Math.max(0,lead-t),Math.max(0,t-lead));track=source;}catch(error){try{source.disconnect()}catch{}throw error}}
  function start(){if(mode==='playing'||mode==='paused')return false;const at=now(),next=createSession(song,difficulty,at,duration);playTrack(0,at);session=next;mode='playing';round++;return true}
  function tick(){if(mode!=='playing')return;const at=now();session.tick(at,offsetMs);if(session.time(at)>=duration+.2){mode='ended';stopTrack()}}
  function pause(){if(mode!=='playing')return false;tick();if(mode!=='playing')return false;session.pause(now(),offsetMs);mode='paused';stopTrack();return true}
  function resume(){if(mode!=='paused')return false;const at=now(),t=session.time(at);playTrack(t,at);session.resume(at);mode='playing';return true}
  function stop(){if(mode!=='playing'&&mode!=='paused')return false;session.stop(now());mode='ended';stopTrack();return true}
  function down(token,lane){if(!Number.isInteger(lane)||lane<0||lane>3)return null;tick();return mode==='playing'?session.inputDown(token,lane,now(),offsetMs):null}
  function up(token){session?.inputUp(token)}
  function keyDown(code,repeat=false){return !repeat&&Object.hasOwn(keyMap,code)?down('key:'+code,keyMap[code]):null}
  function keyUp(code){up('key:'+code)}
  function pointerDown(id,lane){return down('pointer:'+id,lane)}
  function pointerUp(id){up('pointer:'+id)}
  function pollGamepad(gamepad){const events=[];for(let lane=0;lane<4;lane++){const pressed=Boolean(gamepad?.mapping==='standard'&&gamepad.buttons?.[gamepadButtons[lane]]?.pressed);if(pressed&&!padHeld[lane]){const event=down('pad:'+lane,lane);if(event)events.push(event)}if(!pressed&&padHeld[lane])up('pad:'+lane);padHeld[lane]=pressed}return events}
  function setOffset(ms){if(!Number.isFinite(ms))throw new RangeError('offset');offsetMs=ms}
  function setVolume(value){if(!Number.isFinite(value)||value<0||value>1)throw new RangeError('volume');master.gain.value=value}
  function snapshot(){return session?.snapshot()??{state:'idle',score:0,combo:0,maxCombo:0,counts:[0,0,0,0],notes:[],events:[]}}
  // Existing avatar.js consumes strictly increasing positive ids per round.
  // Preserve original note identity separately, rather than reusing chart index as event sequence.
  function avatarState(){const a=snapshot();return {state:a.state,time:session?.time(now())??0,lead,bpm:songs[song],round,events:a.events.map((event,i)=>({...event,noteId:event.id,id:i+1}))}}
  return {start,tick,pause,resume,stop,keyDown,keyUp,pointerDown,pointerUp,pollGamepad,setOffset,setVolume,snapshot,avatarState};
}
