// P01-B-01 / F-DDR D takeover: isolated adapter to existing stepDriveState.
// The session snapshot contains its entire append-only event history; assign
// chronological 1-based IDs before slicing the existing 32-event window.
// Caller supplies a new round on each new session, not on pause/resume.
import {songs,lead} from './session.mjs';
export function avatarState(session,songIndex,round,now){
 if(!Number.isInteger(songIndex)||!songs[songIndex]||!Number.isSafeInteger(round)||round<1||!Number.isFinite(now))throw new RangeError('invalid avatar state');
 const snapshot=session.snapshot();
 const first=Math.max(0,snapshot.events.length-32);
 const events=snapshot.events.slice(first).map((e,i)=>({...e,noteId:e.id,id:first+i+1}));
 return {state:snapshot.state,time:session.time(now),lead,bpm:songs[songIndex],events,round};
}
