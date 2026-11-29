'use strict';
// Second human controls; independent of WebRTC transport. Host owns all rules.
const second={id:20,dx:0,dz:0,run:false,charge:null,lastInput:0,actions:[],buttons:[]};
function secondHuman(){return mode==='local'||(mode==='online'&&net.role==='host')}
function guestHuman(){return mode==='online'&&net.role==='guest'}
function resetSecond(){Object.assign(second,{id:20,dx:0,dz:0,run:false,charge:null,lastInput:0,actions:[],buttons:[]})}
function selectHuman(p){if(!p||p.sent)return;if(p.t===0)selected=p.id;else if(secondHuman())second.id=p.id}
function humanDirection(p){if(p.t===0)return p.id===selected?moveDir():[0,0];if(secondHuman()&&p.id===second.id)return [second.dx,second.dz];return [0,0]}
function secondSwitch(){let p=byId(ball.owner);if(p?.t===1&&!p.sent){second.id=p.id;return}let a=players.filter(q=>q.t===1&&!q.sent&&q.role!=='GOL').sort((a,b)=>dist(a,ball)-dist(b,ball));if(a.length)second.id=(a[0].id===second.id?a[1]||a[0]:a[0]).id}
function secondInput(x,z,run){if(!Number.isFinite(x)||!Number.isFinite(z))return;let d=Math.max(1,Math.hypot(x,z));second.dx=clamp(x/d,-1,1);second.dz=clamp(z/d,-1,1);second.run=!!run;second.lastInput=performance.now()}
function secondAction(a,down=true){if(!secondHuman()||phase!=='play')return;let p=byId(second.id);if(!p||p.sent||p.t!==1){secondSwitch();p=byId(second.id)}if(!p||p.sent)return;let has=ball.owner===p.id;
 if(['k','r','f'].includes(a)){if(down){if(has&&!second.charge)second.charge={key:a,id:p.id,start:simTime};else if(a==='k'&&!has&&!penalty&&!header(p))tackle(p,false)}else if(second.charge?.key===a){let c=second.charge;second.charge=null;let q=byId(c.id);if(q&&!q.sent&&ball.owner===q.id)shoot(q,clamp((simTime-c.start)/.85+.22,.22,1),a)}return}
 if(!down||penalty)return;if(a==='b'){cycleTactic(1);return}if(a==='h'){protectBall(p);return}if(a==='t'){beginOneTwo(p);return}if(a==='q'){secondSwitch();return}if(a==='j')has?pass(p):tackle(p,false);if(a==='i')has?pass(p,true):secondSwitch();if(a==='l')has?pass(p,false,true):tackle(p,true);
 if(a==='e'&&has&&p.cd<=0){p.pose={type:Math.hypot(second.dx,second.dz)>.2?'elastic':'stepover',start:simTime,duration:.52};p.feintUntil=simTime+.48;p.cd=.65;p.stamina=Math.max(0,p.stamina-2);ball.lock=.28}}
function tickSecond(dt){if(!secondHuman()||phase!=='play')return;if(mode==='online'&&performance.now()-second.lastInput>350){second.dx=second.dz=0;second.run=false;second.charge=null}let q=byId(second.id);if(!q||q.sent){secondSwitch();q=byId(second.id)}if(!q||q.sent||penalty)return;
 if(second.charge&&ball.owner!==second.charge.id)second.charge=null;let moving=Math.hypot(second.dx,second.dz)>.1,speed=second.run&&q.stamina>5?8.9:6.2;q.stamina=clamp(q.stamina+dt*(moving&&second.run?-7:3.5),0,100);if(ball.owner===q.id)speed*=shielded(q)?.55:second.charge?.55:second.run?.82:.93;if(q.feintUntil>simTime)speed*=1.12;move(q,second.dx,second.dz,speed,dt)}
function pollSecondPad(){if(mode!=='local')return;let pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean),g=pads[1];if(!g){secondInput(0,0,false);second.buttons=[];second.charge=null;return}let x=g.axes[0]||0,z=g.axes[1]||0;secondInput(Math.abs(x)>.17?x:0,Math.abs(z)>.17?z:0,!!g.buttons[5]?.pressed);let b=g.buttons.map(v=>!!v.pressed);for(let [i,a] of [[0,'j'],[1,'l'],[3,'i'],[4,'q'],[7,'e'],[10,'h'],[11,'t'],[12,'b']])if(b[i]&&!second.buttons[i]&&!(i===4&&b[2]))secondAction(a,true);if(b[2]&&!second.buttons[2])secondAction(b[6]?'f':b[4]?'r':'k',true);if(!b[2]&&second.buttons[2]&&second.charge)secondAction(second.charge.key,false);second.buttons=b}

function controlledMarker(p){return phase!=='replay'&&phase!=='menu'&&(p.id===selected||(secondHuman()&&p.id===second.id))}
function controlColor(p){return secondHuman()&&p.id===second.id?'#69d9ff':'#ffdf3e'}
