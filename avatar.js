import * as THREE from 'three';
import {MotionEngine,resolveRow} from './motion-engine.js';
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
function createController(){return {row:null,chord:[],mode:'groove',until:-Infinity,last:null,from:null,changeAt:0,combo:0,indices:[0,0,0,0],phaseOffset:0}}

const ai=new MotionEngine({workerFactory:()=>new Worker(new URL('./motionbricks/worker.js',location.href),{type:'module'}),onStatus:(state,detail)=>{const el=$('aiState');if(el)el.textContent=state==='ready'?'AI '+detail:state==='loading'?'AI準備中':state==='failed'?'AI使用不可・補間動作':'AI未起動'}});
const modelURL='https://media.githubusercontent.com/media/NVlabs/motionbricks/main/motionbricks/assets/onnx/soma/mmm_v6_soma_fp16.onnx';
function event(c,e,bpm){
  c.row=resolveRow(c.row,e);c.chord=c.row.lanes.slice();ai.cancel();
  if(e.grade===3||c.row.miss){c.mode='groove';c.until=-Infinity;c.combo=0;return}
  c.combo++;const choices=laneMoves[e.lane];if(!choices)return;
  c.mode=choices[c.indices[e.lane]++%choices.length];c.until=e.t+60/bpm*(e.grade===0?1.9:1.4);c.phaseOffset=e.lane===3?.5:0;
  if(c.chord.length>1){c.mode='legwork';c.phaseOffset=0;}
}
function requestAI(c,game){
  if(ai.state!=='ready'||c.row?.miss||!c.chord.length)return;
  const beatSec=60/game.bpm,now=game.time;
  const duration=18/30; // minimum six tokens
  const earliest=now+(ai.lastMs*1.35+80)/1000;
  const start=game.lead+Math.ceil((earliest-game.lead)/beatSec)*beatSec;
  // Never extend the existing successful-input entitlement.
  if(start+duration>c.until)return;
  const phaseAt=t=>(t-game.lead)*game.bpm/120+c.phaseOffset;
  const at=t=>motionPose(rig.lib,c.mode,phaseAt(t));
  ai.request({context:[0,1,2,3].map(i=>at(start-(4-i)/30)),target:[0,1,2,3].map(i=>at(start+duration+i/30)),tokens:6,joints:rig.lib.sk.names.length,start,duration,until:c.until,clock:()=>window.stepDriveState().time});
}
function fit(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const r=renderer.getPixelRatio();if(canvas.width!==Math.floor(w*r)||canvas.height!==Math.floor(h*r))renderer.setSize(w,h,false);camera.aspect=w/h;const d=Math.max(height*1.3,height*1.5/camera.aspect)/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));camera.position.set(0,height*.55,d);camera.lookAt(0,height*.52,0);camera.updateProjectionMatrix()}

 // Upstream three-ws-motion geometric two-bone solver (src/rig/ik.js,
 // b989e14bcf8544591622f40fb439d1a3123eeec3). Bone lengths supplied by VRM adapter.
 
const vAdd=(a,b)=>a.map((x,i)=>x+b[i]),vSub=(a,b)=>a.map((x,i)=>x-b[i]),vScale=(a,k)=>a.map(x=>x*k),vDot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),vLen=a=>Math.hypot(...a),vNorm=a=>vScale(a,1/Math.max(vLen(a),1e-10)),vReject=(a,b)=>vSub(a,vScale(b,vDot(a,b)));

 function solveTwoBoneGeometry(pose, chain, target, pole, reach) {
	const root = pose.worldPos(chain.upper);
	const lu = chain.upperLength;
	const ll = chain.lowerLength;

	let toTarget = vSub(target, root);
	let dist = vLen(toTarget);
	const maxReach = (lu + ll) * reach;
	const minReach = Math.abs(lu - ll) + 1e-3;
	const reached = dist <= maxReach && dist >= minReach;
	if (dist < 1e-6) {
		toTarget = [0, -1, 0];
		dist = minReach;
	}
	dist = clamp(dist, minReach, maxReach);
	const toDir = vNorm(toTarget);

	let polePerp = vReject(pole, toDir);
	if (vLen(polePerp) < 1e-6) polePerp = vReject([0, -1, 0], toDir);
	polePerp = vNorm(polePerp);

	// Law of cosines: how far along the root-to-target line the middle joint sits.
	const cosRoot = clamp((lu * lu + dist * dist - ll * ll) / (2 * lu * dist), -1, 1);
	const sinRoot = Math.sqrt(Math.max(0, 1 - cosRoot * cosRoot));
	const middle = vAdd(root, vAdd(vScale(toDir, lu * cosRoot), vScale(polePerp, lu * sinRoot)));
	const end = vAdd(root, vScale(toDir, dist));

	return {
		upper: root,
		lower: middle,
		end,
		reached,
		upperDir: vNorm(vSub(middle, root)),
		lowerDir: vNorm(vSub(end, middle)),
		polePerp,
	};
}


 function setWQ(b,q){b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(q));b.updateWorldMatrix(false,true)}
 function aimBone(b,child,target){
   const origin=b.getWorldPosition(V()),from=child.getWorldPosition(V()).sub(origin),to=target.clone().sub(origin);
   if(from.lengthSq()<1e-10||to.lengthSq()<1e-10)return;
   setWQ(b,Q().setFromUnitVectors(from.normalize(),to.normalize()).multiply(b.getWorldQuaternion(Q())));
 }
 function solveLeg(l,target,pole,footQ,toeQ){
   const root=l.upper.getWorldPosition(V()),knee=l.lower.getWorldPosition(V()),ankle=l.foot.getWorldPosition(V());
   const axis=target.clone().sub(root).normalize();
   let hint=knee.clone().sub(root).addScaledVector(axis,-knee.clone().sub(root).dot(axis));
   // Source knee direction, with the same forward pole fallback as Beat Bricks.
   if(hint.lengthSq()<1e-5||hint.dot(pole)<0)hint=pole.clone();
   const result=solveTwoBoneGeometry({worldPos:()=>root.toArray()},{upper:l.side+'UpperLeg',upperLength:l.upperLength,lowerLength:l.lowerLength},target.toArray(),hint.toArray(),.998);
   aimBone(l.upper,l.lower,V().fromArray(result.lower));aimBone(l.lower,l.foot,V().fromArray(result.end));
   setWQ(l.foot,footQ);if(l.toe&&toeQ)setWQ(l.toe,toeQ);
   return l.foot.getWorldPosition(V()).distanceTo(target);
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
   legs.forEach((l,k)=>{const low=Math.min(...candidates[k].map(x=>x.y));l.sole=candidates[k].filter(x=>x.y<=low+.025);if(l.sole.length<3)throw Error('Missing sole mesh '+l.side);l.rest=feet[k].clone();l.restQ=l.foot.getWorldQuaternion(Q());l.toeQ=l.toe?.getWorldQuaternion(Q());l.soleOffset=l.rest.y-soleMin(l);l.upperLength=l.upper.getWorldPosition(V()).distanceTo(l.lower.getWorldPosition(V()));l.lowerLength=l.lower.getWorldPosition(V()).distanceTo(l.rest);l.reach=l.upperLength+l.lowerLength;});
   return {hip,legs,center:feet[0].clone().add(feet[1]).multiplyScalar(.5),hipRest:hip.getWorldPosition(V()),plans:{},mode:null};
 }
 function soleMin(l){let min=Infinity;for(const {o,i} of l.sole){o.skeleton.update();min=Math.min(min,o.localToWorld(o.getVertexPosition(i,V())).y)}return min}
 function moveHip(hip,delta){const p=hip.getWorldPosition(V()).add(delta);hip.position.copy(hip.parent.worldToLocal(p));hip.updateWorldMatrix(false,true)}


 function motionPose(lib,mode,phase){
   // READY uses source groove plus the source step-touch's lower-body and pelvis
   // motion, rather than replacing every dance with a common foot cycle.
   if(mode!=='groove')return sample(lib.routines[mode],phase);
   const a=sample(lib.routines.groove,phase),b=sample(lib.routines.steptouch,phase),mixed=blend(a,b,.55);
   a[0]=mixed[0];
   for(let j=1;j<a.length;j++)if(/^(Left|Right)(Leg|Shin|Foot|ToeBase)/.test(lib.sk.names[j]))a[j]=mixed[j];
   return a;
 }
 // Plan source contact intervals from the original retargeted clip. No ONNX
 // contact labels exist for these authored windows; this is inferred, not ground truth.
 // Like Beat Bricks foot_lock: independent anchors and gradual release, with
 // source motion retained on the airborne foot. Offline interval averaging
 // follows the Orange Duck foot-locking reference.
 function preparePlans(){
   const g=rig.ground,N=64;
   for(const mode of Object.keys(rig.lib.routines)){
     const frames=[];
     for(let i=0;i<N;i++){
       apply(motionPose(rig.lib,mode,i/N),0,mode,i/N,false);
       vrm.scene.updateMatrixWorld(true);
       frames.push(g.legs.map(l=>({p:l.foot.getWorldPosition(V()),y:soleMin(l)})));
     }
     g.plans[mode]=g.legs.map((l,k)=>{
       const arr=frames.map(f=>f[k]),other=frames.map(f=>f[1-k]);
       // Relative clearance identifies lifted feet. Low-moving near-floor
       // intervals alone are eligible for pinning, not deliberate traveling steps.
       const min=Math.min(...arr.map(a=>a.y)),contact=arr.map((a,i)=>{
         const b=arr[(i+N-1)%N],c=arr[(i+1)%N];
         const speed=Math.hypot(c.p.x-b.p.x,c.p.z-b.p.z)*N/4;
         return a.y-Math.min(a.y,other[i].y)<.025&&a.y-min<.055&&speed<.22;
       });
       const pins=arr.map(a=>({p:a.p.clone(),weight:0}));
       const visited=new Set();
       for(let i=0;i<N;i++){
         if(!contact[i]||visited.has(i))continue;
         let start=i;for(let j=0;j<N-1&&contact[(start+N-1)%N]&&!visited.has((start+N-1)%N);j++)start=(start+N-1)%N;
         const ids=[];for(let j=0;j<N;j++){const ix=(start+j)%N;if(!contact[ix]||visited.has(ix))break;ids.push(ix);visited.add(ix);}
         if(ids.length<3)continue;
         const anchor=ids.reduce((v,ix)=>v.add(arr[ix].p),V()).multiplyScalar(1/ids.length);
         ids.forEach((ix,j)=>{pins[ix]={p:anchor.clone(),weight:ids.length===N?1:Math.min(1,(j+1)/3,(ids.length-j)/5)}});
       }
       return pins;
     });
   }
 }
 function groundPose(mode,phase,contacts=null){
   const g=rig.ground;if(!g)return;const {hip,legs}=g,floorY=-.006;
   vrm.scene.updateMatrixWorld(true);
   const pos=legs.map(l=>l.foot.getWorldPosition(V())),low=legs.map(soleMin);
   if(low.some(x=>!Number.isFinite(x)))return;
   const rotations=legs.map(l=>[l.foot.getWorldQuaternion(Q()),l.toe?.getWorldQuaternion(Q())]);
   const targets=pos.map((p,k)=>p.clone().add(V().set(0,floorY-Math.min(...low)+.001,0)));
   const plan=contacts?null:g.plans[mode],u=((phase%1+1)%1)*64,i=Math.floor(u),f=u-i;
   if(plan)for(let k=0;k<2;k++){
     const a=plan[k][i],b=plan[k][(i+1)%64],weight=THREE.MathUtils.lerp(a.weight,b.weight,f);
     const pin=a.p.clone().lerp(b.p,f);
     targets[k].x=THREE.MathUtils.lerp(targets[k].x,pin.x,weight);
     targets[k].z=THREE.MathUtils.lerp(targets[k].z,pin.z,weight);
   }
   if(contacts)for(let k=0;k<2;k++){const l=legs[k],planted=Math.max(contacts[k*2],contacts[k*2+1])>.5;if(planted){l.aiPin??=pos[k].clone();if(Math.hypot(pos[k].x-l.aiPin.x,pos[k].z-l.aiPin.z)>.18)l.aiPin=pos[k].clone();targets[k].x=l.aiPin.x;targets[k].z=l.aiPin.z;}else l.aiPin=null;}else for(const l of legs)l.aiPin=null;
   // Keep source pelvis X/Z; lower it only as needed to reach both targets.
   moveHip(hip,V().set(0,floorY-Math.min(...low),0));
   let down=0;for(let k=0;k<2;k++){
     const l=legs[k],a=l.upper.getWorldPosition(V()),t=targets[k],reach=l.reach*.975,h=Math.hypot(a.x-t.x,a.z-t.z);
     down=Math.max(down,a.y-t.y-Math.sqrt(Math.max(0,reach*reach-h*h)));
   }
   if(down>0)moveHip(hip,V().set(0,-down,0));
   const across=legs[1].upper.getWorldPosition(V()).sub(legs[0].upper.getWorldPosition(V()));across.y=0;
   const pole=V().set(0,1,0).cross(across).normalize();
   for(let k=0;k<2;k++)solveLeg(legs[k],targets[k],pole,...rotations[k]);
   // Preserve each source foot orientation and correct residual sole penetration.
   for(let pass=0;pass<3;pass++){
     vrm.nodeConstraintManager?.update();vrm.scene.updateMatrixWorld(true);
     const err=legs.map(l=>Math.max(0,floorY+.001-soleMin(l)));
     if(err.every(e=>e<.0005))break;
     for(let k=0;k<2;k++)if(err[k]>.0005){targets[k].y=legs[k].foot.getWorldPosition(V()).y+err[k];solveLeg(legs[k],targets[k],pole,...rotations[k]);}
   }
   vrm.nodeConstraintManager?.update();vrm.scene.updateMatrixWorld(true);
 }
 
function makeRig(v,lib){v.humanoid.resetNormalizedPose();v.scene.updateMatrixWorld(true);const nodes=[];for(const [name,src] of Object.entries(map)){const b=v.humanoid.getNormalizedBoneNode(name),i=lib.sk.names.indexOf(src);if(!b||i<0)continue;let depth=0;for(let p=b.parent;p;p=p.parent)depth++;nodes.push({b,i,name,depth,rest:b.getWorldQuaternion(Q())})}nodes.sort((a,b)=>a.depth-b.depth);const hips=v.humanoid.getNormalizedBoneNode('hips');if(!hips||nodes.length<18)throw Error('VRM humanoid is incomplete');return {nodes,hips,home:hips.position.clone(),ratio:Math.abs(hips.getWorldPosition(V()).y)/lib.sk.ref[0][1],lib,ground:initGround(v)}}
function apply(pose,dt,mode='groove',phase=0,correct=true,contacts=null){const {lib,nodes,hips,home,ratio}=rig;const w=world(pose,lib.sk.parents);hips.position.copy(home);const delta=new THREE.Vector3(pose[0][0]-lib.sk.ref[0][0],pose[0][1]-lib.sk.ref[0][1],pose[0][2]-lib.sk.ref[0][2]).multiplyScalar(ratio);if(hips.parent){const parentQ=hips.parent.getWorldQuaternion(Q());delta.applyQuaternion(parentQ.invert())}hips.position.add(delta);vrm.scene.updateMatrixWorld(true);for(const n of nodes){const desired=w[n.i].clone().multiply(lib.restWorld[n.i].clone().invert()).multiply(n.rest);const parent=n.b.parent?n.b.parent.getWorldQuaternion(Q()):Q();n.b.quaternion.copy(parent.invert().multiply(desired).normalize());n.b.updateWorldMatrix(false,false)}vrm.update(dt);if(correct)groundPose(mode,phase,contacts)}
function animate(t,beat,dt){const c=controller,lib=rig.lib;const mode=t>=c.until?'groove':c.mode;if(c.last!==mode){c.from=c.pose||null;c.changeAt=t;c.last=mode}const generated=mode==='groove'?null:ai.sample(t);const dest=generated?.pose||motionPose(lib,mode,beat/2+(mode==='groove'?0:c.phaseOffset));const p=clamp((t-c.changeAt)/.13,0,1),k=p*p*(3-2*p);c.pose=c.from&&p<1?blend(c.from,dest,k):dest;apply(c.pose,dt,mode,beat/2+(mode==='groove'?0:c.phaseOffset),true,generated?.contacts);$('avatarMotion').textContent=mode==='groove'?'RHYTHM READY':mode.toUpperCase()}
function clear(v){if(!v)return;pivot.remove(v.scene);VRMUtils.deepDispose(v.scene)}
async function load(model){const token=++loadId;status.textContent='モデル・全身ダンス素材を読み込み中…';let next=null;try{const [gltf,lib]=await Promise.all([loader.parseAsync(await model.arrayBuffer(),''),library()]);next=gltf.userData.vrm;if(!next)throw Error('VRM形式ではありません');if(token!==loadId){clear(next);return}VRMUtils.rotateVRM0(next);VRMUtils.removeUnnecessaryVertices(next.scene);VRMUtils.combineSkeletons(next.scene);next.scene.traverse(o=>{o.frustumCulled=false});next.scene.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(next.scene),size=box.getSize(V());if(!Number.isFinite(size.y)||size.y<.05)throw Error('モデル寸法エラー');next.scene.position.sub(new THREE.Vector3((box.min.x+box.max.x)/2,box.min.y,(box.min.z+box.max.z)/2));pivot.add(next.scene);next.scene.updateMatrixWorld(true);const nextRig=makeRig(next,lib);clear(vrm);vrm=next;next=null;rig=nextRig;height=size.y;preparePlans();ai.cancel();if(ai.state==='idle'||ai.state==='failed')ai.init(lib.sk,modelURL);controller=createController();controller.pose=motionPose(lib,'groove',0);apply(controller.pose,0);floor.scale.setScalar(height/1.65);ring.scale.setScalar(height/1.65);fit();renderer.render(scene,camera);$('avatarEmpty').hidden=true;status.textContent=model.name+' / 全身モーション12種・準備完了';}catch(e){if(next)clear(next);if(token===loadId)status.textContent='読み込み失敗: '+e.message}}
file.addEventListener('change',()=>{const model=file.files?.[0];if(model)load(model);file.value=''});
function frame(now){requestAnimationFrame(frame);const dt=clamp((now-previous)/1000,0,.05);previous=now;const game=window.stepDriveState?.();if(!game||!vrm||!rig)return;fit();if(game.state==='paused'){if(controller&&!controller.paused){ai.cancel();controller.paused=true;}renderer.render(scene,camera);return}controller.paused=false;if(game.round!==round){round=game.round;seen=0;ai.cancel();controller=createController()}const running=game.state==='playing',active=running&&game.time>=game.lead;if(active){let changed=false;for(const e of game.events||[]){if(e.id<=seen)continue;seen=e.id;event(controller,e,game.bpm);changed=true;}if(changed&&controller.mode!=='groove')requestAI(controller,game);}else{if(controller.mode!=='groove')ai.cancel();controller.mode='groove';controller.until=-Infinity}clock+=dt;const beat=running?(game.time-game.lead)*game.bpm/60:clock*game.bpm/60;const t=running?game.time:clock;if(controller.last!==null&&t<controller.changeAt){controller.changeAt=t;controller.from=null}animate(t,beat,dt);if(vrm.expressionManager){vrm.expressionManager.setValue('blink',Math.max(0,1-Math.abs((now/1000%4)-2)*12));vrm.expressionManager.setValue('happy',controller.mode==='groove'?.1:.4)}renderer.render(scene,camera)}
requestAnimationFrame(frame);
window.stepDriveAvatarDebug=()=>({ready:!!rig&&!!controller,mode:controller?.last,ai:ai.state,aiBackend:ai.backend,aiGenerated:!!ai.segment,chord:controller?.chord,bones:rig?.nodes.length,rotations:rig?.nodes.filter(n=>['hips','chest','leftUpperArm','rightUpperArm','leftUpperLeg','rightUpperLeg'].includes(n.name)).map(n=>({name:n.name,q:n.b.quaternion.toArray()}))});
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
