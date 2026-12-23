const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const batches=[],maps=[],labels=[];
let quality=1;
class Obj{
 constructor(g,m){this.geometry=g;this.material=m;this.children=[];this.rotation={x:0,y:0,z:0};this.position={set(...a){assert(a.every(Number.isFinite))},copy(){}};this.scale=this.position;this.quaternion={setFromUnitVectors(){}}}
 add(...objs){this.children.push(...objs)}
 setAttribute(){} updateMatrix(){this.matrix={}} clone(){return this} multiplyScalar(){return this}
}
class Batch extends Obj{
 constructor(g,m,n){super(g,m);this.count=n;this.instanceMatrix={count:n,setUsage(){}};batches.push(this)}
 setMatrixAt(i,m){assert(m&&i<this.instanceMatrix.count)}
}
class Mat{constructor(opts){Object.assign(this,opts);this.color={set(){}}}}
class Tex{constructor(c){this.image=c;maps.push(this)}}
const T=new Proxy({CanvasTexture:Tex,InstancedMesh:Batch,MeshLambertMaterial:Mat,MeshBasicMaterial:Mat,Matrix4:class{multiplyMatrices(a,b){assert(a&&b)}}},{get:(o,k)=>o[k]||Obj});
const ctx=new Proxy({fillText:t=>labels.push(t)},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
const player=id=>({id,x:id,z:2,vx:0,vz:0,fx:1,fz:0,num:id,t:0});
const env=vm.createContext({document:{createElement:()=>({getContext:()=>ctx})},presentationQuality:()=>quality,
 settings:{home:0,night:false},matchWeather:()=>0,valeClubId:99,club:()=>['A','B','#345678','#abcdef'],simTime:0,goalReplay:{goal:null},
 phase:'play',players:Array.from({length:22},(_,i)=>player(i)),referee:{...player(23),t:2},ball:{owner:-1},camX:0,camZ:0,
 controlledMarker:p=>p.id===0,controlColor:()=>0xff0000,visualAthlete:()=>({height:1,width:1}),performanceScale:()=>1,raizModels:{status:'idle'}});
for(const f of ['stadium-presentation','three/textures','three/stadium','three/actors'])vm.runInContext(fs.readFileSync('src/render/'+f+'.js','utf8'),env);
const scene=new Obj(),stage=env.buildThreeStadium(T,scene);
stage.update();const before=labels.length;stage.update();assert.equal(labels.length,before);
env.settings.home=99;stage.update();assert(labels.includes('PALESTRA VERDE'));
env.settings.home=0;stage.update();assert.equal(labels.at(-1),'BRASIL • DIA DE JOGO');
assert.equal(maps.filter(t=>t.image.height===96).length,2);
assert.equal(stage.lamps[0].count,4);
assert(batches.some(m=>m.count===18&&m.instanceMatrix.needsUpdate));
assert(batches.some(m=>m.count===12));
const actors=env.buildThreeActors(T,scene),shadows=batches.at(-1);
actors.update(.016);assert.equal(shadows.count,23);
const n=maps.length;actors.update(.016);assert.equal(maps.length,n);
env.players[4].sent=true;actors.update(.016);assert.equal(shadows.count,22);
quality=0;actors.update(.016);assert.equal(shadows.count,1);
env.phase='ceremony';actors.update(.016);assert.equal(shadows.visible,false);
quality=1;actors.update(.016);assert.equal(shadows.count,21);
console.log('PASS: batched stadium, reused ad and shirt textures, shadows in match, dismissal, low mode and ceremony.');
