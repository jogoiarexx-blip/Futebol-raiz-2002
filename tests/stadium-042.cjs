const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let paints=0,texCount=0,quality=0;
const gradient={addColorStop(){}};
const ctx=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient,scale(){paints++}},{get:(o,k)=>o[k]||(()=>{})});
const env={document:{createElement:()=>({getContext:()=>ctx})},settings:{home:0,night:false,weather:0},valeClubId:99,
 presentationQuality:()=>quality,matchWeather:()=>env.settings.weather,club:()=>['A','B','#442233','#ffaa11'],goalReplay:{goal:null},simTime:0};
vm.createContext(env);
for(const file of ['stadium-presentation','three/textures','three/stadium','three/view'])vm.runInContext(fs.readFileSync('src/render/'+file+'.js','utf8'),env);
class Obj{
 constructor(g,m){this.geometry=g;this.material=m;this.position=this.scale={set(...v){assert(v.every(Number.isFinite))}};this.rotation={};this.instanceMatrix={};this.children=[]}
 add(...items){this.children.push(...items)}
 setMatrixAt(){} updateMatrix(){} setAttribute(){}
}
const color=()=>({set(v){this.value=v}});
class Mat{constructor(){this.color=color();this.emissive=color()}}
const T=new Proxy({CanvasTexture:class{constructor(c){this.image=c;if(c.height===512)texCount++}dispose(){}},MeshLambertMaterial:Mat},{get:(o,k)=>o[k]||Obj});
const scene=new Obj(),stage=env.buildThreeStadium(T,scene);
stage.update();assert.equal(texCount,0);
quality=1;
const v=vm.runInContext('threeView',env);
Object.assign(v,{stage,scene,sky:{color:color(),groundColor:color()},sun:{color:color(),position:new Obj().position},renderer:{},status:'ready',width:1,height:1,quality:1,scale:1});
scene.background=color();scene.fog={color:color()};
Object.assign(env,{W:1,H:1,performanceScale:()=>1,raizModels:{status:'ready'},phase:'shootout',drawPenaltyThree:()=>true,showCanvasRenderer:()=>{}});
const profiles=new Set();
for(let home=0;home<5;home++)for(const night of [false,true])for(let weather=0;weather<3;weather++){
 Object.assign(env.settings,{home,night,weather});const before=paints;
 stage.update();assert(paints>before);const cached=paints;stage.update();assert.equal(paints,cached);
 env.drawThree(.016);profiles.add(scene.background.value);assert(scene.fog.far>scene.fog.near);
 assert.equal(stage.lamps[0].material.emissiveIntensity>0,night);
 assert.equal(scene.children[0].visible,true);
}
assert.equal(profiles.size,6);quality=0;stage.update();assert.equal(scene.children[0].visible,false);
quality=1;stage.update();assert.equal(texCount,1);
assert.equal(vm.runInContext('new Set(raizMowingBands).size',env),5);
console.log('PASS: 30 stadium combinations, 6 light profiles, quality changes and texture reuse.');
