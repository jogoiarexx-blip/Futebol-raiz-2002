'use strict';
// Optional renderer, isolated from football simulation. Canvas remains fully usable.
const threeView={status:'idle',renderer:null,scene:null,camera:null,stage:null,actors:null,quality:-1,width:0,height:0,night:null,sky:null,sun:null};
function setRendererMode(value){settings.renderMode=Number(value)===0?0:1;write('raiz2002_renderer_v1',settings.renderMode);if(settings.renderMode===1&&threeView.status==='failed')threeView.status='idle';if(settings.renderMode===0)showCanvasRenderer()}
function rendererMode(){return settings.renderMode??1}
function showCanvasRenderer(){canvas.style.visibility='visible';if(threeView.renderer)threeView.renderer.domElement.style.display='none'}
function releaseThree(){let v=threeView,geos=new Set(),mats=new Set(),textures=new Set();v.actors?.dispose?.();v.stage?.dispose?.();v.scene?.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)geos.add(o.geometry);for(let m of Array.isArray(o.material)?o.material:[o.material])if(m){mats.add(m);for(let value of Object.values(m))if(value?.isTexture)textures.add(value)}});for(let t of textures)t.dispose();for(let m of mats)m.dispose();for(let g of geos)g.dispose();if(v.renderer){v.renderer.dispose();v.renderer.domElement.remove()}Object.assign(v,{renderer:null,scene:null,camera:null,stage:null,actors:null,sky:null,sun:null,lightKey:null})}
function failThree(err){console.warn('Three.js indisponível; usando Canvas.',err);threeView.status='failed';showCanvasRenderer();try{releaseThree()}catch(e){console.warn('Falha ao liberar recursos gráficos',e)}if(phase==='play')announce('MODO GRÁFICO LEVE',1.3)}
async function initThree(){
 if(threeView.status!=='idle')return;threeView.status='loading';
 try{
  const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  const r=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'low-power'});
  threeView.renderer=r;r.domElement.id='game3d';r.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none;touch-action:none';
  canvas.insertAdjacentElement('afterend',r.domElement);
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();failThree(new Error('Contexto WebGL perdido'))});
  let scene=new T.Scene();scene.background=new T.Color(0x88b6c3);scene.fog=new T.Fog(0x88b6c3,85,180);
  let camera=new T.PerspectiveCamera(43,Math.max(1,W)/Math.max(1,H),.5,210);
  let sky=new T.HemisphereLight(0xf1f5ff,0x617f4a,1.65),sun=new T.DirectionalLight(0xfff0cc,1.65);sun.position.set(-30,55,20);scene.add(sky,sun);
  Object.assign(threeView,{scene,camera,sky,sun,stage:buildThreeStadium(T,scene),actors:buildThreeActors(T,scene),award:buildAward(T,scene),status:'loading',quality:-1,width:0,height:0,night:null,lightKey:null});
  // Keep Canvas playing during shader compilation, even without parallel compilation support.
  threeView.stage.update();
  threeView.stage.detail.visible=!!presentationQuality();
  if(typeof r.compileAsync==='function'){
   try{await r.compileAsync(scene,camera)}catch(error){console.warn('Pré-compilação indisponível',error)}
  }
  if(threeView.renderer===r&&threeView.status==='loading')threeView.status='ready';
 }catch(err){failThree(err)}
}
function drawThree(dt){
 const v=threeView,r=v.renderer;if(v.status!=='ready'||!r)return false;
 const quality=presentationQuality(),scale=performanceScale();if(quality&&raizModels.status==='idle')initRaizModels();if(v.width!==W||v.height!==H||v.quality!==quality||v.scale!==scale){
  v.width=W;v.height=H;v.quality=quality;v.scale=scale;r.setPixelRatio(Math.max(.45,Math.min(devicePixelRatio||1,quality?1.25:.85)*scale));r.setSize(Math.max(1,W),Math.max(1,H),false);v.camera.aspect=Math.max(1,W)/Math.max(1,H);v.camera.updateProjectionMatrix();v.stage.detail.visible=!!quality;
 }
 const weather=matchWeather(),night=!!settings.night,lightKey=Number(night)*3+weather;
 if(v.lightKey!==lightKey){
  v.lightKey=lightKey;
  const [color,ambient,direct,near,far]=[
   [0x92c5db,1.54,1.78,95,190],[0x83999f,1.8,.76,95,165],[0xa7b6b7,1.66,1.15,105,180],
   [0x101d36,1.22,1.68,89,170],[0x21364b,1.4,1.32,94,160],[0x1b2c40,1.32,1.47,100,175]
  ][lightKey];
  v.scene.background.set(color);v.scene.fog.color.set(color);
  v.scene.fog.near=near;v.scene.fog.far=far;
  v.sky.intensity=ambient;v.sky.color.set(night?0xc8dcff:0xf1f5ff);
  v.sky.groundColor.set(night?0x536e57:0x617f4a);
  v.sun.position.set(night?12:-30,55,night?8:20);
  v.sun.intensity=direct;v.sun.color.set(night?0xe4efff:weather?0xe5edf2:0xfff0cc);
  for(const lamp of v.stage.lamps){
   lamp.material.emissive.set(night?0xdcecff:0x000000);
   lamp.material.emissiveIntensity=night?1.15:0;
  }
 }
 if(phase==='ceremony'){v.stage.update();if(drawAwardThree(v,dt)){canvas.style.visibility='hidden';r.domElement.style.display='block';return true}}
 if(phase==='shootout'&&drawPenaltyThree(dt)){showCanvasRenderer();return true}
 const replay=replayCamera(),focus=replay||sharedFocus();camX+=(clamp((focus.x+(ball.vx||0)*.16)*.75,-35,35)-camX)*(1-Math.exp(-dt*4));camZ+=(clamp((focus.z+(ball.vz||0)*.12)*.53,-17,17)-camZ)*(1-Math.exp(-dt*3));
 if(replay){camX=replay.x;camZ=replay.z}if(!Number.isFinite(camX)||!Number.isFinite(camZ)){camX=0;camZ=0}const presets=[classicMode()?[29,52,43]:[36,48,44],[24,34,43],[60,55,45]],p=replay?[replay.height,replay.depth,replay.fov]:presets[settings.camera]||presets[0],portrait=(W<H?1.45:1)*smoothSharedZoom(replay?1:focus.zoom,dt);
 if(v.camera.fov!==p[2]){v.camera.fov=p[2];v.camera.updateProjectionMatrix()}v.camera.position.set(camX,p[0]*portrait,camZ+p[1]*portrait);v.camera.lookAt(camX,0,camZ);
 if(phase==='play'){let tx=clamp(ball.x-5,-45,45),tz=clamp(ball.z+(ball.z>0?-10:10),-25,25);move(referee,(tx-referee.x)*.3,(tz-referee.z)*.3,5,dt)}
 v.stage.update();v.actors.update(dt);r.render(v.scene,v.camera);drawRadar();
 canvas.style.visibility='hidden';r.domElement.style.display='block';return true;
}
function renderFrame(dt){
 if(rendererMode()===0||phase==='menu'){showCanvasRenderer();if(phase==='ceremony'){drawAwardCanvas(dt);return}render(dt);if(phase==='shootout')paintPenaltyPreview(penaltySceneState(dt));return}
 if(threeView.status==='idle')initThree();
 if(threeView.status==='ready'){try{if(drawThree(dt))return}catch(err){failThree(err)}}
 showCanvasRenderer();render(dt);if(phase==='shootout')paintPenaltyPreview(penaltySceneState(dt));
}
