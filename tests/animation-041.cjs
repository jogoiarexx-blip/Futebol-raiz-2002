'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),context=vm.createContext({TextEncoder,console});
for(const file of ['src/render/three/player-glb.js','src/render/three/skinned.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context);
const b=vm.runInContext('makeRaizPlayerGLB()',context),dv=new DataView(b),j=dv.getUint32(12,true),g=JSON.parse(Buffer.from(b,20,j).toString('utf8')),bin=28+j;
const extra=['Sprint','DribbleWalk','DribbleRun','StepOver','Elastic','Cutback','Tackle','Burst','StepOverLeft','ElasticLeft','CutbackLeft'];
for(const name of extra)assert.ok(g.animations.some(a=>a.name===name),'dedicated animation: '+name);
function track(name,node){let a=g.animations.find(a=>a.name===name),c=a.channels.find(c=>g.nodes[c.target.node].name===node),o=g.accessors[a.samplers[c.sampler].output];return [...new Float32Array(b,bin+g.bufferViews[o.bufferView].byteOffset,o.count*4)]}
assert.notDeepEqual(track('Run','RightThigh'),track('DribbleRun','RightThigh'));
assert.notDeepEqual(track('Feint','RightThigh'),track('StepOver','RightThigh'));
assert.notDeepEqual(track('Elastic','RightThigh'),track('Cutback','RightThigh'));
for(let name of ['StepOver','Elastic','Cutback']){let a=track(name,'RightThigh'),v=track(name+'Left','LeftThigh');for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-v[i]*(i%4===1||i%4===2?-1:1))<1e-6)}
let result=vm.runInContext(`(()=>{const p={id:1,t:0,role:'CA',vx:6,vz:0};return [raizAnimationState(p,10,1,'play').name,raizAnimationState({...p,vx:8},10,-1,'play').name,raizAnimationState({...p,pose:{type:'elastic',start:9.9,duration:.4,foot:-1}},10,1,'play').name,raizAnimationState({...p,pose:{type:'tackle',start:9.9,duration:.4}},10,-1,'play').name,raizAnimationState({...p,role:'GOL',vx:1},10,-1,'play').name,raizAnimationState({...p,pose:{type:'pass',start:9,duration:.2}},10,1,'play').name]})()`,context);
assert.deepEqual([...result],['DribbleRun','Sprint','ElasticLeft','Tackle','KeeperShuffle','DribbleRun']);
assert.ok(b.byteLength<400000,'shared GLB remains compact');
console.log('PASS: 11 new clips, distinctive movements, mirrored skills, locomotion selection and GLB budget.');
// Exercise the renderer's action transitions without requiring WebGL.
const transition=vm.runInContext(`(()=>{
 let sim=0;
 globalThis.simTime=sim;globalThis.ball={owner:1};globalThis.phase='play';
 globalThis.visualAthlete=()=>({width:1,height:1,hair:null});
 let actions={},clips=new Map(['Idle','DribbleRun','Pass','Run'].map(name=>[name,{name,duration:1}]));
 let model={rotation:{},position:{},scale:{set(){}}};
 let mixer={clipAction(clip){return actions[clip.name]={time:0,weight:0,running:false,play(){this.running=true},stop(){this.running=false},getClip(){return clip},setEffectiveWeight(w){this.weight=w}}},update(){}};
 let r={skinned:{model,mixer,clips,actions:{},parts:[],active:null,previous:null,blend:1,skinKey:''}};
 let p={id:1,t:0,role:'CA',vx:6,vz:0,anim:2,pose:null};
 let run=dt=>syncSkinnedPlayer(r,p,'#fff','#000',()=>null,()=>null,dt);
 run(.016);let oldFrame=actions.DribbleRun.time;
 globalThis.simTime=.12;p.pose={type:'pass',start:.10,duration:.30};p.anim=3;run(.016);
 let frozen=actions.DribbleRun.time===oldFrame,active=Object.values(actions).filter(a=>a.running).length===2;
 globalThis.simTime=.5;p.pose=null;globalThis.ball.owner=-1;run(.2);
 return {frozen,active,onlyOne:Object.values(actions).filter(a=>a.running).length===1,final:r.skinned.active};
})()`,context);
assert.ok(transition.frozen&&transition.active&&transition.onlyOne);
assert.equal(transition.final,'Run');
console.log('PASS: outgoing animation pose frozen during blend; at most two actions active.');
