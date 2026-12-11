import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {VRMLoaderPlugin,VRMUtils} from '@pixiv/three-vrm';
import {VRMAnimationLoaderPlugin,createVRMAnimationClip,VRMLookAtQuaternionProxy} from '@pixiv/three-vrm-animation';

const $=id=>document.getElementById(id), canvas=$('avatarCanvas'), status=$('avatarStatus'), file=$('vrmFile'), strength=$('dancePower');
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
const danceSource='https://huggingface.co/datasets/Sanami/open-vrma/resolve/main/cmu/60_01.vrma';
const metadataSource='https://huggingface.co/datasets/Sanami/open-vrma/resolve/main/cmu/60_01.motion.json';
const motionLoader=new GLTFLoader();
motionLoader.register(p=>new VRMAnimationLoaderPlugin(p));
let vrm=null,mixer=null,action=null,clip=null,idlePose=null,motionPromise=null,loadId=0,height=1.65,previous=performance.now(),sourceBpm=null,firstBeat=0,playingBefore=false,blendStart=0;
const clamp=THREE.MathUtils.clamp;
function fit(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const ratio=renderer.getPixelRatio();if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);camera.aspect=w/h;const vertical=height*1.3,horizontal=height*1.4,distance=Math.max(vertical,horizontal/camera.aspect)/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));camera.position.set(0,height*.57,distance);camera.lookAt(0,height*.53,0);camera.updateProjectionMatrix()}
async function fetchBuffer(urls){let error;for(const url of urls){try{const res=await fetch(url);if(!res.ok)throw Error('HTTP '+res.status);const buf=await res.arrayBuffer();if(new TextDecoder().decode(buf.slice(0,4))!=='glTF')throw Error('Invalid GLB header');return buf}catch(e){error=e}}throw error||Error('Missing asset')}
async function motion(){if(!motionPromise)motionPromise=(async()=>{const data=await fetchBuffer(['./assets/dance.vrma',danceSource]);const g=await motionLoader.parseAsync(data,'');const anim=g.userData.vrmAnimations?.[0];if(!anim)throw Error('VRMA animation missing');for(const url of ['./assets/dance.motion.json',metadataSource]){try{const res=await fetch(url);if(!res.ok)continue;const m=await res.json();if(Number(m.tempo?.bpm)>0)sourceBpm=Number(m.tempo.bpm);if(Number.isFinite(m.tempo?.firstBeat))firstBeat=m.tempo.firstBeat;break}catch{}}return anim})().catch(e=>{motionPromise=null;throw e});return motionPromise}
function idle(v){v.humanoid.resetNormalizedPose();for(const side of ['left','right']){const upper=v.humanoid.getNormalizedBoneNode(side+'UpperArm'),lower=v.humanoid.getNormalizedBoneNode(side+'LowerArm');if(!upper||!lower||lower.position.lengthSq()<1e-8)continue;const from=lower.position.clone().normalize().applyQuaternion(upper.quaternion);const sign=Math.sign(from.x)||1;const to=new THREE.Vector3(sign*.13,-1,.045).normalize();upper.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(from,to));}v.update(0);return v.humanoid.getNormalizedPose()}
function prepareClip(animation,v){const c=createVRMAnimationClip(animation,v);if(!Number.isFinite(c.duration)||c.duration<1||c.tracks.length<8)throw Error('Invalid dance animation');const hips=v.humanoid.getNormalizedBoneNode('hips');const track=c.tracks.find(t=>hips&&(t.name===hips.name+'.position'||t.name===hips.uuid+'.position'));if(track){const values=track.values;let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;for(let i=0;i<values.length;i+=3){minX=Math.min(minX,values[i]);maxX=Math.max(maxX,values[i]);minZ=Math.min(minZ,values[i+2]);maxZ=Math.max(maxZ,values[i+2]);}const scale=Math.min(1,height*.55/Math.max(maxX-minX,maxZ-minZ,.001));for(let i=0;i<values.length;i+=3){values[i]=(values[i]-(minX+maxX)/2)*scale;values[i+2]=(values[i+2]-(minZ+maxZ)/2)*scale;}}return c;}
function clear(v){if(!v)return;pivot.remove(v.scene);VRMUtils.deepDispose(v.scene)}
async function load(model){const token=++loadId;status.textContent='モデルとダンス素材を読み込み中…';let next=null;try{const gltf=await loader.parseAsync(await model.arrayBuffer(),'');next=gltf.userData.vrm;if(!next){VRMUtils.deepDispose(gltf.scene);throw Error('VRM形式ではありません')}if(token!==loadId){clear(next);return}VRMUtils.rotateVRM0(next);VRMUtils.removeUnnecessaryVertices(next.scene);VRMUtils.combineSkeletons(next.scene);next.scene.traverse(obj=>{obj.frustumCulled=false});if(next.lookAt){const proxy=new VRMLookAtQuaternionProxy(next.lookAt);proxy.name='lookAtQuaternionProxy';next.scene.add(proxy)}next.scene.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(next.scene),size=box.getSize(new THREE.Vector3());if(!Number.isFinite(size.y)||size.y<.05)throw Error('モデル寸法エラー');const nextIdle=idle(next);const animation=await motion();if(token!==loadId){clear(next);return}height=size.y;const nextClip=prepareClip(animation,next);if(mixer&&vrm){mixer.stopAllAction();mixer.uncacheRoot(vrm.scene)}clear(vrm);vrm=next;next=null;idlePose=nextIdle;clip=nextClip;vrm.scene.position.sub(new THREE.Vector3((box.min.x+box.max.x)/2,box.min.y,(box.min.z+box.max.z)/2));pivot.add(vrm.scene);mixer=new THREE.AnimationMixer(vrm.scene);action=mixer.clipAction(clip);action.setLoop(THREE.LoopRepeat,Infinity).play();action.paused=true;vrm.humanoid.setNormalizedPose(idlePose);vrm.update(0);playingBefore=false;floor.scale.setScalar(height/1.65);ring.scale.setScalar(height/1.65);fit();renderer.render(scene,camera);$('avatarEmpty').hidden=true;status.textContent=model.name+' / 実写収録ダンス準備完了';}catch(e){if(next)clear(next);if(token===loadId)status.textContent='読み込み失敗: '+e.message}}
file.addEventListener('change',()=>{const model=file.files?.[0];if(model)load(model);file.value=''});
function frame(now){requestAnimationFrame(frame);const dt=clamp((now-previous)/1000,0,.05);previous=now;const game=window.stepDriveState?.();if(!game||!vrm||!action)return;fit();if(game.state==='paused'){renderer.render(scene,camera);return}
const playing=game.state==='playing'&&game.time>=game.lead;
if(playing){const t=game.time-game.lead;if(!playingBefore)blendStart=t;const bpm=sourceBpm?[sourceBpm/2,sourceBpm,sourceBpm*2].sort((a,b)=>Math.abs(a-game.bpm)-Math.abs(b-game.bpm))[0]:null;const rate=bpm?clamp(game.bpm/bpm,.7,1.5):1;
const start=Math.min(Math.max(.15,firstBeat),clip.duration*.15);const span=clip.duration-start;action.time=start+((t*rate)%span);action.paused=true;mixer.update(0);
const blend=clamp((t-blendStart)/.35,0,1);if(blend<1){for(const [name,p] of Object.entries(idlePose)){const b=vrm.humanoid.getNormalizedBoneNode(name);if(!b)continue;if(p.rotation)b.quaternion.slerp(new THREE.Quaternion().fromArray(p.rotation),1-blend);if(p.position)b.position.lerp(new THREE.Vector3().fromArray(p.position),1-blend);}}
}else{vrm.humanoid.setNormalizedPose(idlePose)}
playingBefore=playing;
if(vrm.expressionManager){vrm.expressionManager.setValue('blink',Math.max(0,1-Math.abs((now/1000%4)-2)*12));vrm.expressionManager.setValue('happy',playing?.2:0);}
vrm.update(dt);renderer.render(scene,camera)}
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
