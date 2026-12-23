'use strict';
// One shared GLB template. Each athlete has independent bones and a mixer.
const raizModels={status:'idle',template:null,clips:null,clone:null,bytes:null};
async function initRaizModels(){
 if(raizModels.status!=='idle')return;raizModels.status='loading';
 try{const [{GLTFLoader},{clone}]=await Promise.all([import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js'),import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/utils/SkeletonUtils.js')]);
 const bytes=makeRaizPlayerGLB(),gltf=await new Promise((resolve,reject)=>new GLTFLoader().parse(bytes,'',resolve,reject));if(!gltf.animations.length)throw Error('GLB sem animações');Object.assign(raizModels,{status:'ready',template:gltf.scene,clips:gltf.animations,clone,bytes:bytes.byteLength});
 }catch(e){raizModels.status='failed';console.warn('Modelo GLB indisponível; mantendo jogadores articulados.',e)}
}
function buildSkinnedPlayer(T,root){if(raizModels.status!=='ready')return null;let model=raizModels.clone(raizModels.template),mixer=new T.AnimationMixer(model),actions={},parts=[];model.traverse(o=>{if(o.isMesh){o.frustumCulled=false;parts.push(o)}});const clips=new Map(raizModels.clips.map(c=>[c.name,c]));root.add(model);model.visible=false;return {model,mixer,actions,clips,parts,active:null,previous:null,blend:1,skinKey:''}}
// Pure visual selection: never modifies physics, pose ownership or input.
function raizAnimationState(p,time,owner,matchPhase){
 let speed=Math.hypot(p.vx||0,p.vz||0),pose=p.pose,prog=pose&&pose.duration>0?Math.max(0,Math.min(1,(time-pose.start)/pose.duration)):1,kind=prog<1?pose.type:'';
 let action=({kick:'Kick',pass:'Pass',receive:'Receive',volley:'Volley',bicycle:'Bicycle',keeperlow:'KeeperLow',keeperhigh:'KeeperHigh',header:'Header',dive:pose?.dir<0?'DiveLeft':'DiveRight',catch:'Catch',celebrate:'Celebrate',shield:'Shield',slide:'Slide',stepover:'StepOver',elastic:'Elastic',cutback:'Cutback',burst:'Burst',tackle:'Tackle',keeperparry:'KeeperParry',throwready:'ThrowReady',throwin:'ThrowIn'})[kind];
 let hasBall=owner===p.id&&p.role!=='GOL'&&p.t!==2;
 let name=action||(p.role==='GOL'&&matchPhase==='play'&&owner!==p.id&&speed<4.5?(speed>.35?'KeeperShuffle':'KeeperReady'):hasBall&&speed>.25?(speed>4?'DribbleRun':'DribbleWalk'):speed>7.5?'Sprint':speed>5?'Run':speed>.25?'Walk':'Idle');
 if(pose?.foot===-1&&action&&['Kick','Pass','Receive','Volley','Bicycle','StepOver','Elastic','Cutback'].includes(name))name+='Left';
 return {name,kind,prog,oneShot:!!action};
}
function syncSkinnedPlayer(r,p,shirt,shorts,mat,jersey,dt){let s=r.skinned;if(!s)return false;let variant=((p.athlete??p.id)%5+5)%5,body=visualAthlete(p),skin=p.skin||'#bd895f',hair=['#292522','#30221b','#181819','#61452e','#37281e'][variant],boot=['#202725','#e4e8df','#b44036','#d4b849','#2f4d7c'][variant],key=[shirt,shorts,skin,hair,boot,p.num,p.role,body.height,body.width,body.hair].join(':');if(s.skinKey!==key){s.skinKey=key;for(let o of s.parts){let name=o.userData.raizPart||o.material.name;o.userData.raizPart=name;let color={Shirt:shirt,Shorts:shorts,Skin:skin,Hair:hair,HairCrop:hair,HairFull:hair,Gloves:'#e4e8df',Socks:shorts,Boots:boot,Sleeves:shirt,Face:'#33261f'}[name];if(color)o.material=name==='Shirt'&&p.t!==2?jersey(shirt,p.num):mat(color);if(['Hair','HairCrop','HairFull'].includes(name))o.visible=name===body.hair;if(name==='Gloves')o.visible=p.role==='GOL'}s.model.scale.set(body.width,body.height,body.width)}
 let {name,kind,prog,oneShot}=raizAnimationState(p,simTime,ball.owner,phase);
 if(!s.clips.has(name))name='Idle';
 if(s.active!==name){if(s.previous&&s.previous!==name)s.actions[s.previous]?.stop();s.previous=s.active;s.active=name;s.blend=s.previous?0:1;let a=s.actions[name]||(s.actions[name]=s.mixer.clipAction(s.clips.get(name)));a.play()}
 s.blend=Math.min(1,s.blend+Math.max(0,dt)*(oneShot?14:7));
 if(s.blend>=1&&s.previous){s.actions[s.previous]?.stop();s.previous=null}
 // Retain the outgoing pose at its last sampled frame during the brief blend.
 let a=s.actions[name],clip=a.getClip();a.setEffectiveWeight(s.blend);a.time=oneShot?Math.min(clip.duration-.0001,prog*clip.duration):((((name==='Idle'?simTime*2:p.anim||0)/(Math.PI*2))%1+1)%1)*clip.duration;
 if(s.previous&&s.previous!==name)s.actions[s.previous]?.setEffectiveWeight(1-s.blend);
 s.mixer.update(0);s.model.rotation.z=kind==='cutback'?Math.sin(prog*Math.PI)*.18:kind==='elastic'?-Math.sin(prog*Math.PI)*.14:0;s.model.rotation.x=kind==='bicycle'?-Math.sin(prog*Math.PI)*1.3:0;s.model.position.y=kind==='bicycle'?Math.sin(prog*Math.PI)*.42:kind==='header'?Math.sin(prog*Math.PI)*.26:kind==='celebrate'?Math.abs(Math.sin(prog*Math.PI*4))*.12:0;s.model.visible=true;return true
}
