'use strict';
// One shared GLB template. Each athlete has independent bones and a mixer.
const raizModels={status:'idle',template:null,clips:null,clone:null,bytes:null};
async function initRaizModels(){
 if(raizModels.status!=='idle')return;raizModels.status='loading';
 try{const [{GLTFLoader},{clone}]=await Promise.all([import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js'),import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/utils/SkeletonUtils.js')]);
 const bytes=makeRaizPlayerGLB(),gltf=await new Promise((resolve,reject)=>new GLTFLoader().parse(bytes,'',resolve,reject));if(!gltf.animations.length)throw Error('GLB sem animações');Object.assign(raizModels,{status:'ready',template:gltf.scene,clips:gltf.animations,clone,bytes:bytes.byteLength});
 }catch(e){raizModels.status='failed';console.warn('Modelo GLB indisponível; mantendo jogadores articulados.',e)}
}
function buildSkinnedPlayer(T,root){if(raizModels.status!=='ready')return null;let model=raizModels.clone(raizModels.template),mixer=new T.AnimationMixer(model),actions={},parts=[];model.traverse(o=>{if(o.isMesh){o.frustumCulled=false;parts.push(o)}});for(let clip of raizModels.clips){let a=mixer.clipAction(clip);a.play();a.setEffectiveWeight(0);actions[clip.name]=a}root.add(model);model.visible=false;return {model,mixer,actions,parts,active:'Idle',previous:null,blend:1,skinKey:''}}
function syncSkinnedPlayer(r,p,shirt,shorts,mat,jersey,dt){let s=r.skinned;if(!s)return false;let variant=(p.athlete??p.id)%5,skin=p.skin||'#bd895f',hair=['#292522','#30221b','#181819','#61452e','#37281e'][variant],key=[shirt,shorts,skin,hair,p.num].join(':');if(s.skinKey!==key){s.skinKey=key;for(let o of s.parts){let name=o.userData.raizPart||o.material.name;o.userData.raizPart=name;let color={Shirt:shirt,Shorts:shorts,Skin:skin,Hair:hair,Socks:shorts,Boots:'#202725'}[name];if(color)o.material=mat(color);if(name==='Hair')o.visible=variant!==0}let a=.96+variant*.022;s.model.scale.set(a,.96+variant*.025,a)}
 let speed=Math.hypot(p.vx,p.vz),pose=p.pose,prog=pose?clamp((simTime-pose.start)/pose.duration,0,1):1,kind=prog<1?pose.type:'',name=({kick:'Kick',header:'Header',dive:pose?.dir<0?'DiveLeft':'DiveRight',catch:'Catch',celebrate:'Celebrate',shield:'Shield',slide:'Slide',stepover:'Feint',elastic:'Feint'})[kind]||(speed>5?'Run':speed>.25?'Walk':'Idle');
 if(!s.actions[name])name='Idle';if(s.active!==name){s.previous=s.active;s.active=name;s.blend=0}s.blend=Math.min(1,s.blend+Math.max(0,dt)*9);for(let [k,a] of Object.entries(s.actions)){a.setEffectiveWeight(k===name?s.blend:k===s.previous?1-s.blend:0);if(k===name||k===s.previous){let clip=a.getClip();a.time=kind&&k===name?Math.min(clip.duration-.0001,prog*clip.duration):((p.anim||simTime*2)/(Math.PI*2)%1+1)%1*clip.duration}}
 s.mixer.update(0);s.model.position.y=kind==='header'?Math.sin(prog*Math.PI)*.26:kind==='celebrate'?Math.abs(Math.sin(prog*Math.PI*4))*.12:0;s.model.visible=true;return true
}
