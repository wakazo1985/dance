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
// Four-lane input-driven dance with planted-foot IK and a separate rhythm idle.
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion(), clamp=THREE.MathUtils.clamp;
let vrm=null,rig=null,loadId=0,height=1.65,previous=performance.now(),round=-1,seen=0,idleClock=0;
let steps=[null,null],nextFoot=0;
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function resetSteps(){steps=[null,null];nextFoot=0;}
function consume(events,bpm){for(const e of events){if(e.id<=seen)continue;seen=e.id;if(e.grade===3){resetSteps();continue}const foot=e.lane===0?0:e.lane===3?1:nextFoot;const f=steps[foot]&&Math.abs(steps[foot].t-e.t)<.065?1-foot:foot;steps[f]={lane:e.lane,t:e.t,duration:clamp(60/bpm*.92,.25,.55),power:e.grade===0?1:e.grade===1?.88:.72};nextFoot=1-f;}}
function profile(s,t){if(!s)return {amount:0,lift:0};const p=(t-s.t)/s.duration;if(p<0||p>=1)return {amount:0,lift:0};return {amount:s.power*(p<.28?smooth(p/.28):p<.64?1:1-smooth((p-.64)/.36)),lift:s.power*(p<.28?Math.sin(Math.PI*p/.28):p>.64?Math.sin(Math.PI*(p-.64)/.36):0)}}
function fit(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const ratio=renderer.getPixelRatio();if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);camera.aspect=w/h;const distance=Math.max(height*1.26,height*1.13/camera.aspect)/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));camera.position.set(0,height*.54,distance);camera.lookAt(0,height*.51,0);camera.updateProjectionMatrix()}
function wp(b){return b.getWorldPosition(V())}
function aim(b,child,target){b.updateWorldMatrix(true,true);const p=wp(b),from=wp(child).sub(p),to=target.clone().sub(p);if(from.lengthSq()<1e-9||to.lengthSq()<1e-9)return;const delta=Q().setFromUnitVectors(from.normalize(),to.normalize()),world=b.getWorldQuaternion(Q()).premultiply(delta),parent=b.parent?b.parent.getWorldQuaternion(Q()):Q();b.quaternion.copy(parent.invert().multiply(world));b.updateWorldMatrix(false,true)}
function orientWorld(b,q){const p=b.parent?b.parent.getWorldQuaternion(Q()):Q();b.quaternion.copy(p.invert().multiply(q));b.updateWorldMatrix(false,true)}
function solve(leg,target){const {upper,lower,foot,a,b,footQ}=leg;const root=wp(upper),dir=target.clone().sub(root),d=clamp(dir.length(),Math.abs(a-b)+.0001,(a+b)*.999);if(dir.lengthSq()<1e-9)return;dir.normalize();const bend=V(0,0,1);bend.addScaledVector(dir,-bend.dot(dir));if(bend.lengthSq()<1e-8)bend.set(1,0,0).addScaledVector(dir,-dir.x);bend.normalize();const along=(a*a-b*b+d*d)/(2*d),out=Math.sqrt(Math.max(0,a*a-along*along));const knee=root.clone().addScaledVector(dir,along).addScaledVector(bend,out);const end=root.clone().addScaledVector(dir,d);aim(upper,lower,knee);aim(lower,foot,end);orientWorld(foot,footQ);}
function makeRig(v){const get=n=>v.humanoid.getNormalizedBoneNode(n),hips=get('hips');if(!hips)throw Error('hips missing');const legs=['left','right'].map(side=>{const upper=get(side+'UpperLeg'),lower=get(side+'LowerLeg'),foot=get(side+'Foot');if(!upper||!lower||!foot)throw Error('leg bones missing');return {upper,lower,foot,a:wp(upper).distanceTo(wp(lower)),b:wp(lower).distanceTo(wp(foot)),home:wp(foot),footQ:foot.getWorldQuaternion(Q()),offset:V()}}).sort((a,b)=>a.home.x-b.home.x);
const arms=['left','right'].map(side=>({upper:get(side+'UpperArm'),lower:get(side+'LowerArm'),hand:get(side+'Hand')})).filter(a=>a.upper&&a.lower&&a.hand).sort((a,b)=>wp(a.upper).x-wp(b.upper).x);return {hips,hipHome:wp(hips),legs,arms,spine:get('spine'),chest:get('chest'),head:get('head'),shift:V(),energy:0}}
function pose(t,beat,dt,allowSteps){if(!vrm||!rig)return;const R=rig,k=dt===0?1:1-Math.exp(-dt*22),phase=beat*Math.PI*2,sway=Math.sin(phase*.5),bounce=(1-Math.cos(phase))*.5,scale=height;vrm.humanoid.resetNormalizedPose();vrm.scene.updateMatrixWorld(true);
let sumX=0,sumZ=0,energy=0;for(let i=0;i<2;i++){const s=allowSteps?steps[i]:null,p=profile(s,t),side=i===0?-1:1;const lane=s?.lane;const x=lane===0?-1:lane===3?1:side*.12,z=lane===1?-1:lane===2?1:0;const goal=V(x*p.amount*scale*.13,p.lift*scale*.035,z*p.amount*scale*.13);R.legs[i].offset.lerp(goal,k);sumX+=R.legs[i].offset.x;sumZ+=R.legs[i].offset.z;energy=Math.max(energy,p.amount);}
R.energy=THREE.MathUtils.lerp(R.energy,energy,k);const hipTarget=V(scale*sway*.021+sumX*.48,-scale*(.035+bounce*.014+R.energy*.012),scale*.006+sumZ*.4);R.shift.lerp(hipTarget,k);const pos=R.hipHome.clone().add(R.shift);R.hips.parent.updateWorldMatrix(true,false);R.hips.position.copy(R.hips.parent.worldToLocal(pos));R.hips.updateWorldMatrix(false,true);
if(R.spine)R.spine.rotation.set(.055+bounce*.045,0,-sway*.04);if(R.chest)R.chest.rotation.set(-.025,Math.sin(phase*.5)*.07,-sway*.035);if(R.head)R.head.rotation.set(-.035,0,sway*.045);vrm.scene.updateMatrixWorld(true);
for(let i=0;i<2;i++){const leg=R.legs[i],side=i===0?-1:1;const target=leg.home.clone().add(V(side*scale*.017,0,0)).add(leg.offset);solve(leg,target)}
for(let i=0;i<R.arms.length;i++){const arm=R.arms[i],side=i===0?-1:1,shoulder=wp(arm.upper),swing=Math.sin(phase+Math.PI*i),upperLen=shoulder.distanceTo(wp(arm.lower)),lowerLen=wp(arm.lower).distanceTo(wp(arm.hand));const elbow=shoulder.clone().add(V(side*(.28+R.energy*.19),-.93,.09+swing*.12).normalize().multiplyScalar(upperLen));aim(arm.upper,arm.lower,elbow);const wrist=wp(arm.lower).add(V(side*(.07+R.energy*.12),-.52,.64+swing*.23+R.energy*.2).normalize().multiplyScalar(lowerLen));aim(arm.lower,arm.hand,wrist)}
vrm.update(dt)}
function clear(v){if(!v)return;pivot.remove(v.scene);VRMUtils.deepDispose(v.scene)}
async function load(model){const token=++loadId;status.textContent='モデルを読み込み中…';let next=null;try{const gltf=await loader.parseAsync(await model.arrayBuffer(),'');next=gltf.userData.vrm;if(!next){VRMUtils.deepDispose(gltf.scene);throw Error('VRM形式ではありません')}if(token!==loadId){clear(next);return}VRMUtils.rotateVRM0(next);VRMUtils.removeUnnecessaryVertices(next.scene);VRMUtils.combineSkeletons(next.scene);next.scene.traverse(obj=>{obj.frustumCulled=false});next.scene.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(next.scene),size=box.getSize(V());if(!Number.isFinite(size.y)||size.y<.05)throw Error('モデル寸法エラー');next.scene.position.sub(V((box.min.x+box.max.x)/2,box.min.y,(box.min.z+box.max.z)/2));pivot.add(next.scene);next.scene.updateMatrixWorld(true);next.humanoid.resetNormalizedPose();next.scene.updateMatrixWorld(true);const nextRig=makeRig(next);clear(vrm);vrm=next;next=null;rig=nextRig;height=size.y;resetSteps();floor.scale.setScalar(height/1.65);ring.scale.setScalar(height/1.65);pose(0,0,0,false);fit();renderer.render(scene,camera);$('avatarEmpty').hidden=true;status.textContent=model.name+' / リズム待機・入力連動ダンス準備完了';}catch(e){if(next)clear(next);if(token===loadId)status.textContent='読み込み失敗: '+e.message}}
file.addEventListener('change',()=>{const model=file.files?.[0];if(model)load(model);file.value=''});
function frame(now){requestAnimationFrame(frame);const dt=clamp((now-previous)/1000,0,.05);previous=now;const game=window.stepDriveState?.();if(!game||!vrm||!rig)return;fit();if(game.state==='paused'){renderer.render(scene,camera);return}if(game.round!==round){round=game.round;seen=0;resetSteps()}const running=game.state==='playing',active=running&&game.time>=game.lead;if(active)consume(game.events||[],game.bpm);else resetSteps();idleClock+=dt*game.bpm/60;const beat=running?(game.time-game.lead)*game.bpm/60:idleClock;pose(game.time,beat,dt,active);if(vrm.expressionManager){vrm.expressionManager.setValue('blink',Math.max(0,1-Math.abs((now/1000%4)-2)*12));vrm.expressionManager.setValue('happy',.10+rig.energy*.35)}renderer.render(scene,camera)}
requestAnimationFrame(frame);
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
