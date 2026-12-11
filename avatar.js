import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {VRMLoaderPlugin,VRMUtils} from '@pixiv/three-vrm';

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
const names=['hips','spine','chest','neck','head','leftUpperArm','rightUpperArm','leftLowerArm','rightLowerArm','leftHand','rightHand','leftUpperLeg','rightUpperLeg','leftLowerLeg','rightLowerLeg','leftFoot','rightFoot'];
let vrm=null,bones={},rest={},loadId=0,height=1.65,previous=performance.now(),lastHit=-1,accent=[0,0,0,0],blink=0,lastBlink=-10;
const clamp=THREE.MathUtils.clamp, mix=THREE.MathUtils.lerp, TAU=2*Math.PI;
function fit(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const ratio=renderer.getPixelRatio();if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);camera.aspect=w/h;const vertical=height*1.18, horizontal=height*1.04, distance=Math.max(vertical,horizontal/camera.aspect)/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));camera.position.set(0,height*.52,distance);camera.lookAt(0,height*.52,0);camera.updateProjectionMatrix()}
function bone(name,x,y,z,k){const b=bones[name];if(!b)return;const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'XYZ'));b.quaternion.slerp(rest[name].q.clone().multiply(q),k);}
function clear(v){if(!v)return;pivot.remove(v.scene);VRMUtils.deepDispose(v.scene)}
async function load(model){const token=++loadId;status.textContent='モデルを読み込み中…';let next=null;try{const gltf=await loader.parseAsync(await model.arrayBuffer(),'');next=gltf.userData.vrm;if(!next){VRMUtils.deepDispose(gltf.scene);throw Error('VRM形式ではありません')}if(token!==loadId){clear(next);return}VRMUtils.rotateVRM0(next);VRMUtils.removeUnnecessaryVertices(next.scene);VRMUtils.combineSkeletons(next.scene);VRMUtils.combineMorphs(next);next.scene.traverse(obj=>{obj.frustumCulled=false});next.scene.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(next.scene);const size=box.getSize(new THREE.Vector3());if(!Number.isFinite(size.y)||size.y<.05)throw Error('モデルの寸法を取得できません');clear(vrm);vrm=next;next=null;pivot.position.set(0,0,0);pivot.rotation.set(0,0,0);pivot.scale.setScalar(1);vrm.scene.position.sub(new THREE.Vector3((box.min.x+box.max.x)/2,box.min.y,(box.min.z+box.max.z)/2));pivot.add(vrm.scene);height=size.y;bones={};rest={};for(const n of names){const b=vrm.humanoid.getNormalizedBoneNode(n);if(b){bones[n]=b;rest[n]={q:b.quaternion.clone(),p:b.position.clone()}}}floor.scale.setScalar(height/1.65);ring.scale.setScalar(height/1.65);$('avatarEmpty').hidden=true;status.textContent=model.name+' / 準備完了';fit()}catch(e){if(next)clear(next);if(token===loadId)status.textContent='読み込み失敗: '+e.message}}
file.addEventListener('change',()=>{const model=file.files?.[0];if(model)load(model);file.value=''});
function pose(p,playing,hit,power){const beat=TAU*p, half=Math.PI*p, phrase=Math.floor(p/8)%4, wave=Math.sin(half), swing=Math.sin(beat), bounce=(1-Math.cos(beat))*.5, side=phrase===1?Math.sin(half*.5):wave, leftLift=Math.max(0,wave),rightLift=Math.max(0,-wave), step=playing?1:0, [l,d,u,r]=hit, shift=(r-l), arm=phrase===2?.35:0;
return {x:step*(side*.045+shift*.035)*power,y:-step*(bounce*.027+d*.038)*power,yaw:step*(side*.14+shift*.13)*power,
hips:[step*(-.035+bounce*.05+d*.1),step*side*.09,step*(side*.075+shift*.09)],
spine:[step*(bounce*.05+d*.1-u*.08),step*-side*.09,step*-side*.09],
chest:[step*(-bounce*.035-u*.14),step*side*.12,step*(-shift*.1+side*.06)],
head:[step*swing*.055,step*-side*.14,step*-side*.07],
leftUpperArm:[step*(-.22-wave*.35-u*.85),step*(.13+side*.15),-1.18+step*(.24+leftLift*.46+l*.52+u*.9+arm)],
rightUpperArm:[step*(-.22+wave*.35-u*.85),step*(-.13+side*.15),1.18-step*(.24+rightLift*.46+r*.52+u*.9+arm)],
leftLowerArm:[step*(-.35-leftLift*.35-u*.35),0,-.12-step*(.2+bounce*.18)],
rightLowerArm:[step*(-.35-rightLift*.35-u*.35),0,.12+step*(.2+bounce*.18)],
leftUpperLeg:[step*(-.12-leftLift*.42-d*.24),0,step*(.09+leftLift*.19+l*.14)],
rightUpperLeg:[step*(-.12-rightLift*.42-d*.24),0,-step*(.09+rightLift*.19+r*.14)],
leftLowerLeg:[step*(.17+leftLift*.65+d*.48),0,0],
rightLowerLeg:[step*(.17+rightLift*.65+d*.48),0,0],
leftFoot:[step*(-.05-leftLift*.2-d*.18),0,0],rightFoot:[step*(-.05-rightLift*.2-d*.18),0,0]}}
function frame(now){requestAnimationFrame(frame);const dt=clamp((now-previous)/1000,0,.05);previous=now;const game=window.stepDriveState?.();if(!game)return;if(!vrm)return;fit();if(game.state==='paused'){renderer.render(scene,camera);return}const playing=game.state==='playing'&&game.time>=game.lead;const p=playing?(game.time-game.lead)*game.bpm/60:0;const power=Number(strength.value),k=1-Math.exp(-dt*14);if(game.hit&&game.hit.id!==lastHit){lastHit=game.hit.id;if(playing)accent[game.hit.lane]=game.hit.grade===0?1:game.hit.grade===1?.8:.55}for(let i=0;i<4;i++)accent[i]=playing?Math.max(accent[i]*Math.exp(-dt*5),game.active[i]?.55:0):0;const v=pose(p,playing,accent,power);for(const n of names){if(!Array.isArray(v[n]))continue;const a=v[n],baseline=n==='leftUpperArm'?-1.18:n==='rightUpperArm'?1.18:n==='leftLowerArm'?-.12:n==='rightLowerArm'?.12:0;bone(n,a[0]*power,a[1]*power,baseline+(a[2]-baseline)*power,k)}pivot.position.x=mix(pivot.position.x,v.x*height,k);pivot.position.y=mix(pivot.position.y,v.y*height,k);pivot.rotation.y=mix(pivot.rotation.y,v.yaw,k);if(vrm.expressionManager){const t=now/1000;if(t-lastBlink>3.8){lastBlink=t;blink=1}blink=Math.max(0,blink-dt*6);vrm.expressionManager.setValue('blink',Math.sin(blink*Math.PI));vrm.expressionManager.setValue('happy',playing?Math.min(.65,Math.max(...accent)*.65+.12):.08)}vrm.update(dt);renderer.render(scene,camera)}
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
