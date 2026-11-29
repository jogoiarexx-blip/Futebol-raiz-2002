'use strict';
// Presentation pacing is independent from the fixed 60 Hz football simulation.
const perfView={profile:0,show:false,scale:1,frameMs:16.67,fps:0,rendered:0,windowStart:0,lastAdapt:0,lastDraw:0,drawDebt:0,slow:0,fast:0};
function setPerformanceProfile(v){perfView.profile=[0,1,2].includes(+v)?+v:0;perfView.scale=perfView.profile===2?.7:1;perfView.slow=perfView.fast=0;perfView.drawDebt=0;write('raiz2002_perf_v1',{profile:perfView.profile,show:perfView.show})}
function loadPerformance(){let p=read('raiz2002_perf_v1',{});perfView.profile=[0,1,2].includes(p.profile)?p.profile:0;perfView.show=p.show===true;perfView.scale=perfView.profile===2?.7:1}
function showPerformance(v){perfView.show=!!v;write('raiz2002_perf_v1',{profile:perfView.profile,show:perfView.show});let el=$('perfHud');if(el)el.hidden=!perfView.show}
function performanceScale(){return perfView.scale}
function presentationQuality(){return settings.quality&&perfView.profile!==2&&perfView.scale>=.7?1:0}
function samplePerformance(now,dt){let p=perfView;if(!p.windowStart)p.windowStart=now;p.frameMs=p.frameMs*.95+Math.min(100,Math.max(1,dt*1000))*.05;
 if(now-p.windowStart>=1000){p.fps=p.rendered*1000/Math.max(1,now-p.windowStart);p.rendered=0;p.windowStart=now;let el=$('perfHud');if(el){el.hidden=!p.show;if(p.show){let info=threeView.status==='ready'&&rendererMode()===1&&phase!=='menu'?threeView.renderer?.info?.render:null;el.textContent=Math.round(p.fps)+' FPS • '+Math.round(p.scale*100)+'%'+(info?' • '+info.calls+' draws':'')}}}
 if(p.profile!==0||phase!=='play'||rendererMode()!==1||threeView.status!=='ready'){p.slow=p.fast=0;return}
 if(now-p.lastAdapt<1500)return;p.lastAdapt=now;if(p.frameMs>23){p.slow++;p.fast=0}else if(p.frameMs<17.5){p.fast++;p.slow=0}else p.fast=p.slow=0;
 if(p.slow>=2){p.scale=Math.max(.5,Math.round((p.scale-.1)*10)/10);p.slow=0}if(p.fast>=4){p.scale=Math.min(1,Math.round((p.scale+.1)*10)/10);p.fast=0}
}
function replayPaced(dt){let p=perfView;p.drawDebt+=dt;let target=p.profile===2?1/30:1/60;if(p.drawDebt+.0005<target)return true;let step=p.drawDebt;p.drawDebt=0;let active=playGoalReplay(step);if(active)p.rendered++;return active}
function drawPaced(dt){let p=perfView;p.drawDebt+=dt;let target=p.profile===2?1/30:phase==='menu'?1/30:1/60;if(p.drawDebt+0.0005<target)return false;let step=Math.min(.10,p.drawDebt);p.drawDebt=target?Math.max(0,p.drawDebt-Math.max(1,Math.floor((p.drawDebt+.0005)/target))*target):0;renderFrame(step);p.rendered++;return true}
function openPerformanceOptions(back){$('panel').innerHTML='<div class="eyebrow">Configurações</div><h2>Desempenho</h2><p class="sub">A simulação permanece em 60 Hz. O limite de 30 FPS afeta apenas o desenho.</p><label>PERFIL<select id="perfMode">'+options(['Automático • resolução adaptativa','60 FPS • resolução fixa','Econômico • limite de 30 FPS'],perfView.profile)+'</select></label><label class="mixSlider"><input type="checkbox" id="perfShow" '+(perfView.show?'checked':'')+'> Mostrar FPS e draw calls</label><p class="sub">O modo econômico reduz detalhes 3D. Para aparelhos sem WebGL2, selecione Canvas no menu principal.</p><button class="primary" id="perfBack">Voltar</button>';$('perfMode').onchange=e=>setPerformanceProfile(+e.target.value);$('perfShow').onchange=e=>showPerformance(e.target.checked);$('perfBack').onclick=back}
