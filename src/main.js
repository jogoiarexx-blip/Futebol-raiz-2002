'use strict';
// Futebol Raiz 2002 — src/main.js
function frame(now){let dt=Math.min(.10,Math.max(0,(now-last)/1000));last=now;gamepad();if(['play','restart'].includes(phase)){acc+=dt;while(acc>=1/60){physics(1/60);acc-=1/60;if(!['play','restart'].includes(phase)){acc=0;break}}}else acc=0;render(dt);requestAnimationFrame(frame)}

menu();requestAnimationFrame(frame);
