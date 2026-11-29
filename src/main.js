'use strict';
// Futebol Raiz 2002 — src/main.js
function frame(now){let dt=Math.min(.10,Math.max(0,(now-last)/1000));last=now;samplePerformance(now,dt);localLobbyTick(now);gamepad();pollSecondPad();if(guestHuman()){for(let a of queued.splice(0))guestAction(a,true)}networkTick();updateSoundscape(dt);tickCommentary();tickMatchIntro(dt);updateWeatherVisual();if(goalReplay.clip&&replayPaced(dt)){acc=0;requestAnimationFrame(frame);return}if(networkCanSimulate()&&['play','restart'].includes(phase)){acc+=dt;while(acc>=1/60){physics(1/60);acc-=1/60;if(!['play','restart'].includes(phase)){acc=0;break}}}else acc=0;flushMatchHUD(now);drawPaced(dt);requestAnimationFrame(frame)}

settings.gameplay=read('raiz2002_gameplay_v1',1)===0?0:1;loadPadMaps();loadPerformance();loadSoundMix();settings.presentation=read('raiz2002_presentation_v1',true)===true;
$('skipIntro').onclick=closeMatchIntro;
settings.renderMode=read('raiz2002_renderer_v1',1)===0?0:1;
$('skipReplay').onclick=stopGoalReplay;
menu();requestAnimationFrame(frame);
