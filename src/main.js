'use strict';
// Futebol Raiz 2002 — src/main.js
function frame(now){let dt=Math.min(.10,Math.max(0,(now-last)/1000));last=now;gamepad();if(goalReplay.clip&&playGoalReplay(dt)){acc=0;requestAnimationFrame(frame);return}if(['play','restart'].includes(phase)){acc+=dt;while(acc>=1/60){physics(1/60);acc-=1/60;if(!['play','restart'].includes(phase)){acc=0;break}}}else acc=0;renderFrame(dt);requestAnimationFrame(frame)}

settings.renderMode=read('raiz2002_renderer_v1',1)===0?0:1;
$('skipReplay').onclick=stopGoalReplay;
menu();requestAnimationFrame(frame);
