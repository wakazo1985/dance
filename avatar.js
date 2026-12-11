import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {VRMLoaderPlugin,VRMUtils} from '@pixiv/three-vrm';

const $=id=>document.getElementById(id), canvas=$('avatarCanvas'), status=$('avatarStatus'), file=$('vrmFile');
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(33,1,.01,100);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
renderer.outputColorSpace=THREE.SRGBColorSpace;
scene.add(new THREE.HemisphereLight(0xffffff,0x6575a4,2.2));
const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(2,4,4);scene.add(key);
const rim=new THREE.DirectionalLight(0x78aaff,1.4);rim.position.set(-2,2,-3);scene.add(rim);
const floor=new THREE.Mesh(new THREE.CircleGeometry(1.6,64),new THREE.MeshStandardMaterial({color:0x172740,roughness:.65}));floor.rotation.x=-Math.PI/2;floor.position.y=-.006;scene.add(floor);
const ring=new THREE.Mesh(new THREE.RingGeometry(1.12,1.15,64),new THREE.MeshBasicMaterial({color:0x79f5ed,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.002;scene.add(ring);
const loader=new GLTFLoader();loader.register(p=>new VRMLoaderPlugin(p));
const pivot=new THREE.Group();scene.add(pivot);
// Motion assets: Beat Bricks Live, Apache-2.0. See assets/NOTICE and LICENSE.
const BASE='https://raw.githubusercontent.com/Hrhcoolshegs/beatbricks-live/37e82202319dab6cfab775fae4d7a52eed41441a/web/', V=()=>new THREE.Vector3(), Q=()=>new THREE.Quaternion(), clamp=THREE.MathUtils.clamp;
let vrm=null,rig=null,loadId=0,height=1.65,previous=performance.now(),round=-1,seen=0,clock=0,controller=null,libraryPromise=null;
const map={hips:'Hips',spine:'Spine1',chest:'Spine2',upperChest:'Chest',neck:'Neck1',head:'Head'};
for(const side of ['left','right']){const S=side[0].toUpperCase()+side.slice(1);for(const [a,b] of Object.entries({Shoulder:'Shoulder',UpperArm:'Arm',LowerArm:'ForeArm',Hand:'Hand',UpperLeg:'Leg',LowerLeg:'Shin',Foot:'Foot',Toes:'ToeBase'}))map[side+a]=S+b;for(const finger of ['Index','Middle','Ring','Little'])for(const [k,v] of [['Proximal',1],['Intermediate',2],['Distal',3]])map[side+finger+k]=S+'Hand'+(finger==='Little'?'Pinky':finger)+v;for(const [k,v] of [['Metacarpal',1],['Proximal',2],['Distal',3]])map[side+'Thumb'+k]=S+'HandThumb'+v;}
async function asset(name,type){let last;for(const url of ['./assets/beatbricks/'+name,BASE+name])try{const r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status);return await r[type]()}catch(e){last=e}throw last}
function world(local,parents){const out=[];for(let i=0;i<parents.length;i++){const p=parents[i],q=Q().fromArray(local[i],3).normalize();out.push(p<0?q:out[p].clone().multiply(q))}return out}
function localPose(flat,J){return Array.from({length:J},(_,i)=>flat.slice(i*7,i*7+7))}
function sample(frames,phase){const f=((phase%1+1)%1)*frames.length,i=Math.floor(f),t=f-i,A=frames[i],B=frames[(i+1)%frames.length];return A.map((a,j)=>{const b=B[j],q=Q().fromArray(a,3).normalize().slerp(Q().fromArray(b,3).normalize(),t);return [THREE.MathUtils.lerp(a[0],b[0],t),THREE.MathUtils.lerp(a[1],b[1],t),THREE.MathUtils.lerp(a[2],b[2],t),...q.toArray()]})}
function blend(a,b,t){return a.map((v,i)=>{const w=b[i],q=Q().fromArray(v,3).normalize().slerp(Q().fromArray(w,3).normalize(),t);return [THREE.MathUtils.lerp(v[0],w[0],t),THREE.MathUtils.lerp(v[1],w[1],t),THREE.MathUtils.lerp(v[2],w[2],t),...q.toArray()]})}
async function library(){if(!libraryPromise)libraryPromise=(async()=>{const [sk,meta,bin,idle]=await Promise.all([asset('skeleton.json','json'),asset('moves.json','json'),asset('moves.bin','arrayBuffer'),asset('idle.json','json')]);const J=sk.names.length;if(J!==77||sk.parents.length!==J||meta.joints!==J||bin.byteLength!==meta.count*4*J*7*2||idle.length<2)throw Error('Invalid Beat Bricks data');const dv=new DataView(bin),windows=[];for(let w=0;w<meta.count;w++){const f=[];for(let n=0;n<4;n++){const arr=Array.from({length:J*7},(_,i)=>dv.getInt16(((w*4+n)*J*7+i)*2,true)*meta.scale);f.push(localPose(arr,J))}windows.push(f)}const routines={};for(const r of meta.routines){const frames=[];for(let i=0;i<r.windows.length;i++){const curr=windows[r.windows[i]],next=windows[r.windows[(i+1)%r.windows.length]];frames.push(...curr);for(let j=1;j<=4;j++)frames.push(blend(curr[3],next[0],j/5))}routines[r.dance]=frames}for(const key of ['groove','shaku','azonto','steptouch','low','handsup','wave','pop','kick','zanku','legwork','hips'])if(!routines[key])throw Error('Missing routine '+key);return {sk,restWorld:world(sk.ref,sk.parents),routines,idle}})().catch(e=>{libraryPromise=null;throw e});return libraryPromise}
const laneMoves=[['steptouch','wave','azonto'],['low','pop','legwork'],['handsup','zanku','shaku'],['steptouch','kick','hips']];
function createController(){return {mode:'groove',until:-Infinity,last:null,from:null,changeAt:0,combo:0,indices:[0,0,0,0],phaseOffset:0}}
function event(c,e,bpm){if(e.grade===3){c.mode='groove';c.until=-Infinity;c.combo=0;return}c.combo++;const choices=laneMoves[e.lane];if(!choices)return;c.mode=choices[c.indices[e.lane]++%choices.length];c.until=e.t+60/bpm*(e.grade===0?1.9:1.4);c.phaseOffset=e.lane===3?.5:0}
function fit(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const r=renderer.getPixelRatio();if(canvas.width!==Math.floor(w*r)||canvas.height!==Math.floor(h*r))renderer.setSize(w,h,false);camera.aspect=w/h;const d=Math.max(height*1.3,height*1.5/camera.aspect)/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));camera.position.set(0,height*.55,d);camera.lookAt(0,height*.52,0);camera.updateProjectionMatrix()}

 // Upstream analytic two-bone solver from norio/vrm-game-starter FootIK.ts,
 // b14c236fd8150855348ad085b7820c298eac4b30. Type annotations removed.
 const MIN_BONE_LENGTH = 1e-4;
const IK_EPSILON = 1e-4;

const _fallbackAxis = new THREE.Vector3();
const _modelQuat = new THREE.Quaternion();
const _hipPos = new THREE.Vector3();
const _kneePos = new THREE.Vector3();
const _anklePos = new THREE.Vector3();
const _toTarget = new THREE.Vector3();
const _kneeToHip = new THREE.Vector3();
const _kneeToAnkle = new THREE.Vector3();
const _bendAxis = new THREE.Vector3();
const _currentDir = new THREE.Vector3();
const _targetDir = new THREE.Vector3();
const _deltaQuat = new THREE.Quaternion();
const _parentQuat = new THREE.Quaternion();
const _localDelta = new THREE.Quaternion();
const _footWorldQuat = new THREE.Quaternion();
const _worldPos = new THREE.Vector3();
const _parentInverse = new THREE.Matrix4();
const _tiltAxis = new THREE.Vector3();


 function solveTwoBoneIK(
  upperLeg,
  lowerLeg,
  foot,
  target,
  bendFallbackAxis
) {
  _hipPos.setFromMatrixPosition(upperLeg.matrixWorld);
  _kneePos.setFromMatrixPosition(lowerLeg.matrixWorld);
  _anklePos.setFromMatrixPosition(foot.matrixWorld);
  const upperLength = _hipPos.distanceTo(_kneePos);
  const lowerLength = _kneePos.distanceTo(_anklePos);
  _toTarget.subVectors(target, _hipPos);
  if (
    upperLength < MIN_BONE_LENGTH ||
    lowerLength < MIN_BONE_LENGTH ||
    _toTarget.lengthSq() < MIN_BONE_LENGTH * MIN_BONE_LENGTH
  ) {
    return false;
  }

  foot.getWorldQuaternion(_footWorldQuat);

  const targetDistance = THREE.MathUtils.clamp(
    _toTarget.length(),
    Math.abs(upperLength - lowerLength) + IK_EPSILON,
    upperLength + lowerLength - IK_EPSILON
  );
  const cosKnee =
    (upperLength * upperLength +
      lowerLength * lowerLength -
      targetDistance * targetDistance) /
    (2 * upperLength * lowerLength);
  const desiredKneeAngle = Math.acos(THREE.MathUtils.clamp(cosKnee, -1, 1));

  _kneeToHip.subVectors(_hipPos, _kneePos);
  _kneeToAnkle.subVectors(_anklePos, _kneePos);
  const currentKneeAngle = _kneeToHip.angleTo(_kneeToAnkle);
  _bendAxis.crossVectors(_kneeToAnkle, _kneeToHip);
  if (_bendAxis.lengthSq() < 1e-10) _bendAxis.copy(bendFallbackAxis);
  _bendAxis.normalize();

  const bendDelta = currentKneeAngle - desiredKneeAngle;
  if (Math.abs(bendDelta) > 1e-6) {
    _deltaQuat.setFromAxisAngle(_bendAxis, bendDelta);
    applyWorldRotationDelta(lowerLeg, _deltaQuat);
    _anklePos.setFromMatrixPosition(foot.matrixWorld);
  }

  _currentDir.subVectors(_anklePos, _hipPos).normalize();
  _targetDir.copy(_toTarget).normalize();
  _deltaQuat.setFromUnitVectors(_currentDir, _targetDir);
  applyWorldRotationDelta(upperLeg, _deltaQuat);

  setWorldQuaternion(foot, _footWorldQuat);
  return true;
}

/** Rotates a bone by a world-space quaternion delta and refreshes its subtree. */
function applyWorldRotationDelta(bone, worldDelta) {
  const parent = bone.parent;
  if (!parent) return;
  parent.getWorldQuaternion(_parentQuat);
  _localDelta
    .copy(_parentQuat)
    .invert()
    .multiply(worldDelta)
    .multiply(_parentQuat);
  bone.quaternion.premultiply(_localDelta);
  bone.updateWorldMatrix(false, true);
}

function setWorldQuaternion(bone, worldQuat) {
  const parent = bone.parent;
  if (!parent) return;
  parent.getWorldQuaternion(_parentQuat);
  bone.quaternion.copy(_parentQuat).invert().multiply(worldQuat);
  bone.updateWorldMatrix(false, true);
}


 function initGround(v){
   v.humanoid.resetNormalizedPose();v.update(0);v.scene.updateMatrixWorld(true);
   const legs=['left','right'].map(side=>({side,upper:v.humanoid.getRawBoneNode(side+'UpperLeg'),lower:v.humanoid.getRawBoneNode(side+'LowerLeg'),foot:v.humanoid.getRawBoneNode(side+'Foot'),toe:v.humanoid.getRawBoneNode(side+'Toes')}));
   if(legs.some(l=>!l.upper||!l.lower||!l.foot))throw Error('Both complete leg chains required');
   const hip=v.humanoid.getRawBoneNode('hips');
   const feet=legs.map(l=>l.foot.getWorldPosition(V()));
   const candidates=[[],[]];
   v.scene.traverse(o=>{if(!o.isSkinnedMesh)return;o.skeleton.update();const n=o.geometry.attributes.position.count;
     for(let i=0;i<n;i++){const p=o.localToWorld(o.getVertexPosition(i,V()));const ds=feet.map(f=>Math.hypot(p.x-f.x,p.z-f.z)),k=ds[0]<ds[1]?0:1;
       if(p.y<feet[k].y+.025&&ds[k]<.25)candidates[k].push({o,i,y:p.y});
     }
   });
   legs.forEach((l,k)=>{const low=Math.min(...candidates[k].map(x=>x.y));l.sole=candidates[k].filter(x=>x.y<=low+.025);if(l.sole.length<3)throw Error('Missing sole mesh '+l.side);l.rest=feet[k].clone();l.restQ=l.foot.getWorldQuaternion(Q());l.toeQ=l.toe?.getWorldQuaternion(Q());l.soleOffset=l.rest.y-soleMin(l);l.reach=l.upper.getWorldPosition(V()).distanceTo(l.lower.getWorldPosition(V()))+l.lower.getWorldPosition(V()).distanceTo(l.rest);});
   return {hip,legs,center:feet[0].clone().add(feet[1]).multiplyScalar(.5),hipRest:hip.getWorldPosition(V()),mode:null};
 }
 function soleMin(l){let min=Infinity;for(const {o,i} of l.sole){o.skeleton.update();min=Math.min(min,o.localToWorld(o.getVertexPosition(i,V())).y)}return min}
 function moveHip(hip,delta){const p=hip.getWorldPosition(V()).add(delta);hip.position.copy(hip.parent.worldToLocal(p));hip.updateWorldMatrix(false,true)}

 // Contact locks follow the independent per-foot state / lock / release design
 // of orangeduck/Motion-Matching controller.cpp contact_update.
 // Deterministic phase-based anchors for this loop prototype; actual generated
 // motion contact labels and stateful transitions remain for the next integration.

 function groundPose(mode,phase){
   const g=rig.ground;if(!g)return;const {hip,legs,center}=g,floorY=-.006;
   vrm.scene.updateMatrixWorld(true);
   const side=Math.sin(phase*Math.PI*2),half=Math.max(.11,rig.ratio*.12);
   const steps=['legwork','steptouch','zanku','kick','hips'].includes(mode);
   const lifts=[],targets=legs.map((l,k)=>{
     const sign=Math.sign(l.rest.x-center.x)||(k===0?1:-1);
     const swing=Math.max(0,k===0?-side:side);
     const amp=mode==='groove'?.014:mode==='legwork'?.12:mode==='kick'?.14:mode==='zanku'?.09:mode==='steptouch'?.07:mode==='hips'?.05:.009;
     const lift=amp*swing;lifts[k]=lift;
     // Do not translate horizontally until the shoe has cleared the contact band.
     const travel=steps?Math.pow(Math.max(0,lift-.025)/Math.max(.001,amp-.025),2):0;
     return V().set(center.x+sign*(half+.06*travel),floorY+l.soleOffset+lift+.001,l.rest.z+.07*travel);
   });
   const hp=hip.getWorldPosition(V());
   // Recenter depth using the calibrated rest pelvis, retain vertical source movement.
   moveHip(hip,V().set(g.hipRest.x+side*.045-hp.x,-.055,g.hipRest.z-hp.z));
   // Both ankle goals must be reachable with knee flexion reserve.
   let down=0;
   for(let k=0;k<2;k++){
     const l=legs[k],a=l.upper.getWorldPosition(V()),t=targets[k],reach=Math.max(.01,l.reach-.025);
     const horizontal=Math.hypot(a.x-t.x,a.z-t.z);
     const maxVertical=Math.sqrt(Math.max(0,reach*reach-horizontal*horizontal));
     down=Math.max(down,a.y-t.y-maxVertical);
   }
   if(down>0)moveHip(hip,V().set(0,-down,0));
   const axis=V().set(1,0,0).applyQuaternion(vrm.scene.getWorldQuaternion(Q()));
   for(let k=0;k<2;k++){
     const l=legs[k];
     setWorldQuaternion(l.foot,l.restQ);if(l.toe&&l.toeQ)setWorldQuaternion(l.toe,l.toeQ);
     solveTwoBoneIK(l.upper,l.lower,l.foot,targets[k],axis);
     setWorldQuaternion(l.foot,l.restQ);if(l.toe&&l.toeQ)setWorldQuaternion(l.toe,l.toeQ);
   }
   // Reevaluate both feet after both IK chains and constraints; the shoe is
   // skinned, so any residual clearance correction must use the rendered mesh.
   for(let pass=0;pass<4;pass++){
     vrm.nodeConstraintManager?.update();vrm.scene.updateMatrixWorld(true);
     const errors=legs.map((l,k)=>floorY+lifts[k]+.001-soleMin(l));
     if(errors.every(e=>Math.abs(e)<.0005))break;
     for(let k=0;k<2;k++){
       const l=legs[k];targets[k].y=l.foot.getWorldPosition(V()).y+errors[k];
       solveTwoBoneIK(l.upper,l.lower,l.foot,targets[k],axis);
       setWorldQuaternion(l.foot,l.restQ);if(l.toe&&l.toeQ)setWorldQuaternion(l.toe,l.toeQ);
     }
   }
   vrm.nodeConstraintManager?.update();vrm.scene.updateMatrixWorld(true);
 }
 
function makeRig(v,lib){v.humanoid.resetNormalizedPose();v.scene.updateMatrixWorld(true);const nodes=[];for(const [name,src] of Object.entries(map)){const b=v.humanoid.getNormalizedBoneNode(name),i=lib.sk.names.indexOf(src);if(!b||i<0)continue;let depth=0;for(let p=b.parent;p;p=p.parent)depth++;nodes.push({b,i,name,depth,rest:b.getWorldQuaternion(Q())})}nodes.sort((a,b)=>a.depth-b.depth);const hips=v.humanoid.getNormalizedBoneNode('hips');if(!hips||nodes.length<18)throw Error('VRM humanoid is incomplete');return {nodes,hips,home:hips.position.clone(),ratio:Math.abs(hips.getWorldPosition(V()).y)/lib.sk.ref[0][1],lib,ground:initGround(v)}}
function apply(pose,dt,mode='groove',phase=0){const {lib,nodes,hips,home,ratio}=rig;const w=world(pose,lib.sk.parents);hips.position.copy(home);const delta=new THREE.Vector3(pose[0][0]-lib.sk.ref[0][0],pose[0][1]-lib.sk.ref[0][1],pose[0][2]-lib.sk.ref[0][2]).multiplyScalar(ratio);if(hips.parent){const parentQ=hips.parent.getWorldQuaternion(Q());delta.applyQuaternion(parentQ.invert())}hips.position.add(delta);vrm.scene.updateMatrixWorld(true);for(const n of nodes){const desired=w[n.i].clone().multiply(lib.restWorld[n.i].clone().invert()).multiply(n.rest);const parent=n.b.parent?n.b.parent.getWorldQuaternion(Q()):Q();n.b.quaternion.copy(parent.invert().multiply(desired).normalize());n.b.updateWorldMatrix(false,false)}vrm.update(dt);groundPose(mode,phase)}
function animate(t,beat,dt){const c=controller,lib=rig.lib;const mode=t>=c.until?'groove':c.mode;if(c.last!==mode){c.from=c.pose||null;c.changeAt=t;c.last=mode}const dest=sample(lib.routines[mode],beat/2+(mode==='groove'?0:c.phaseOffset));const p=clamp((t-c.changeAt)/.13,0,1),k=p*p*(3-2*p);c.pose=c.from&&p<1?blend(c.from,dest,k):dest;apply(c.pose,dt,mode,beat/2+(mode==='groove'?0:c.phaseOffset));$('avatarMotion').textContent=mode==='groove'?'RHYTHM READY':mode.toUpperCase()}
function clear(v){if(!v)return;pivot.remove(v.scene);VRMUtils.deepDispose(v.scene)}
async function load(model){const token=++loadId;status.textContent='モデル・全身ダンス素材を読み込み中…';let next=null;try{const [gltf,lib]=await Promise.all([loader.parseAsync(await model.arrayBuffer(),''),library()]);next=gltf.userData.vrm;if(!next)throw Error('VRM形式ではありません');if(token!==loadId){clear(next);return}VRMUtils.rotateVRM0(next);VRMUtils.removeUnnecessaryVertices(next.scene);VRMUtils.combineSkeletons(next.scene);next.scene.traverse(o=>{o.frustumCulled=false});next.scene.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(next.scene),size=box.getSize(V());if(!Number.isFinite(size.y)||size.y<.05)throw Error('モデル寸法エラー');next.scene.position.sub(new THREE.Vector3((box.min.x+box.max.x)/2,box.min.y,(box.min.z+box.max.z)/2));pivot.add(next.scene);next.scene.updateMatrixWorld(true);const nextRig=makeRig(next,lib);clear(vrm);vrm=next;next=null;rig=nextRig;height=size.y;controller=createController();controller.pose=sample(lib.routines.groove,0);apply(controller.pose,0);floor.scale.setScalar(height/1.65);ring.scale.setScalar(height/1.65);fit();renderer.render(scene,camera);$('avatarEmpty').hidden=true;status.textContent=model.name+' / 全身モーション12種・準備完了';}catch(e){if(next)clear(next);if(token===loadId)status.textContent='読み込み失敗: '+e.message}}
file.addEventListener('change',()=>{const model=file.files?.[0];if(model)load(model);file.value=''});
function frame(now){requestAnimationFrame(frame);const dt=clamp((now-previous)/1000,0,.05);previous=now;const game=window.stepDriveState?.();if(!game||!vrm||!rig)return;fit();if(game.state==='paused'){renderer.render(scene,camera);return}if(game.round!==round){round=game.round;seen=0;controller=createController()}const running=game.state==='playing',active=running&&game.time>=game.lead;if(active){for(const e of game.events||[]){if(e.id<=seen)continue;seen=e.id;event(controller,e,game.bpm)}}else{controller.mode='groove';controller.until=-Infinity}clock+=dt;const beat=running?(game.time-game.lead)*game.bpm/60:clock*game.bpm/60;const t=running?game.time:clock;if(controller.last!==null&&t<controller.changeAt){controller.changeAt=t;controller.from=null}animate(t,beat,dt);if(vrm.expressionManager){vrm.expressionManager.setValue('blink',Math.max(0,1-Math.abs((now/1000%4)-2)*12));vrm.expressionManager.setValue('happy',controller.mode==='groove'?.1:.4)}renderer.render(scene,camera)}
requestAnimationFrame(frame);
window.stepDriveAvatarDebug=()=>({ready:!!rig,mode:controller?.last,bones:rig?.nodes.length,rotations:rig?.nodes.filter(n=>['hips','chest','leftUpperArm','rightUpperArm','leftUpperLeg','rightUpperLeg'].includes(n.name)).map(n=>({name:n.name,q:n.b.quaternion.toArray()}))});
const defaultModelURL='https://raw.githubusercontent.com/madjin/vrm-samples/master/vroid/stable/AvatarSample_A.vrm';
async function loadDefault(){
 const token=loadId;
 status.textContent='標準キャラクターを取得中…';
 try{
  let blob;for(const url of ['./assets/AvatarSample_A.vrm',defaultModelURL]){try{const res=await fetch(url);if(!res.ok)throw Error('HTTP '+res.status);const candidate=await res.blob();const header=await candidate.slice(0,4).text();if(header!=='glTF')throw Error('Invalid VRM');blob=candidate;break}catch(e){console.warn('VRM source failed',url,e)}}if(!blob)throw Error('No valid VRM source');
  if(loadId!==token)return;
  await load(new File([blob],'AvatarSample_A.vrm',{type:'model/gltf-binary'}));
 }catch(e){if(loadId===token)status.textContent='標準モデルの取得失敗: '+e.message+' / 再読み込みまたはVRM選択が可能です'}
}
window.loadDefaultDancer=loadDefault;
