'use strict';
// Futebol Raiz 2002 — src/game/ball.js
function predictBall(t){t=clamp(t,0,1.8);let drag=ball.y>.3?.24:weatherPhysics().ground,decay=(1-Math.exp(-drag*t))/drag;return {x:ball.x+ball.vx*decay,z:ball.z+ball.vz*decay+(ball.curve||0)*t*t*.3,y:Math.max(.22,ball.y+ball.vy*t-4.9*t*t)}}
function passLane(p,x,z){let dx=x-ball.x,dz=z-ball.z,l2=dx*dx+dz*dz||1, risk=0;for(let q of players){if(q.sent||q.t===p.t)continue;let t=((q.x-ball.x)*dx+(q.z-ball.z)*dz)/l2;if(t<.08||t>.99)continue;let d=Math.hypot(q.x-ball.x-dx*t,q.z-ball.z-dz*t);risk=Math.max(risk,clamp((3.2-d)/3.2,0,1))}return risk}

function ownBox(p){return p.x*side(p.t)<-36&&Math.abs(p.z)<20.16&&ball.x*side(p.t)<-36&&Math.abs(ball.z)<20.16}
function trapBall(p){let speed=Math.hypot(ball.vx,ball.vz),keeper=p.role==='GOL'&&ownBox(p),incoming=p.t===ball.last&&ball.receiver===p.id;
if(offside?.id===p.id){setupRestart(1-p.t,'IMPEDIMENTO',p.x,p.z);return}
offside=null;ball.exempt=false;noteAudioTouch(p);
let control=(p.rating?.pass??70)*.55+(p.rating?.def??70)*.45;
if(keeper){let hard=speed>19||ball.y>1.65,save=clamp(.95-(speed-16)*.017+(p.rating?.keep??70)*.002,.42,.98);
p.pose={type:p.diveUntil>simTime?'dive':ball.y>1.25?'keeperhigh':'keeperlow',start:simTime,duration:.5,dir:p.diveDir||0};if(speed>8){beep('save');sayFootball('save',namedPlayer(p),2)}if(hard&&rnd()>save){let s=side(p.t);ball.vx=s*Math.max(4,Math.abs(ball.vx)*.32);ball.vz=(ball.z-p.z|| (rnd()-.5))*5;ball.vy=2.3;ball.lock=.28;ball.last=p.t;ball.receiver=null;p.cd=.5;return}}
else if(speed>13&&!incoming&&rnd()<clamp((speed-13)*.027+(75-control)*.007,0,.65)){ball.vx=ball.vx*.24+p.fx*1.3;ball.vz=ball.vz*.24+p.fz*1.3;ball.vy=.7;ball.lock=.14;ball.last=p.t;ball.receiver=null;p.cd=.12;return}
ball.owner=p.id;ball.last=p.t;ball.receiver=null;ball.vx=ball.vz=ball.vy=0;ball.lock=.16;p.cd=keeper?.5:.12;p.touchUntil=simTime+(classicMode()?.12:.22);if(!keeper)p.pose={type:'receive',start:simTime,duration:.18};selectHuman(p);if(controlledTeam(p.t)&&!flushClassic(p))autoReturnPass(p)
}
function acquireBall(){let best=null,bd=Infinity;for(let q of players){if(q.sent||q.cd>0)continue;let keeper=q.role==='GOL'&&ownBox(q),reach=keeper?keeperReach(q):null,height=keeper?reach.height:1.15,r=keeper?reach.radius:classicMode()&&intendedReceiver(q)?1.23:1.08;if(ball.y>height)continue;let d=dist(q,ball);if(d<r&&d<bd){best=q;bd=d}}if(best)trapBall(best)}

function kick(p,x,z,speed,lift){noteAudioTouch(p);releaseDeadBall(p);p.shieldUntil=0;let dx=x-ball.x,dz=z-ball.z,d=Math.hypot(dx,dz)||1;ball.vx=dx/d*speed;ball.vz=dz/d*speed;ball.vy=lift;ball.y=.28;ball.owner=-1;ball.last=p.t;ball.lock=.19;ball.curve=0;ball.receiver=null;offside=null;p.cd=.32;p.pose={type:'kick',start:simTime,duration:.32};beep('kick');}
function pass(p,through=false,cross=false,targetId=null){if(kickoff){kickoffPass(p);return}let s=side(p.t),[dx,dz]=humanDirection(p);let manual=Math.hypot(dx,dz)>.2;if(!manual){dx=s;dz=0}let target=null,best=-Infinity;
for(let q of players){if(q.sent||q.t!==p.t||q.id===p.id||(targetId!==null&&q.id!==targetId))continue;let d=dist(p,q);if(d<1.3)continue;let lead=through?clamp(d*.18,2,7):0,look=classicMode()?clamp(d/30,.12,.60):.24,x=clamp(q.x+q.vx*look+s*lead,-51,51),z=clamp(q.z+q.vz*look,-32,32);
let dot=((q.x-p.x)*dx+(q.z-p.z)*dz)/d, lane=passLane(p,x,z),mark=nearest(1-p.t,q),space=mark?Math.min(5,dist(mark,q)):5;
let v=dot*(manual?(classicMode()?6:4):1.7)-d*.035+(q.x-p.x)*s*.018+space*.12-lane*(cross?.5:2.4)-(q.role==='GOL'?1.8:0)+collectivePassBonus(p,q,manual,through);
if(cross)v=-Math.abs(z)*.10+x*s*.075-d*.009+space*.16-lane*.45;
if(v>best){best=v;target={q,x,z,d}}}
if(!target)return;let {q,x,z,d}=target,error=(100-(p.rating?.pass??75))*.026;if(!cross){x+=(rnd()-.5)*error;z+=(rnd()-.5)*error}let speed=cross==='low'?clamp(Math.hypot(x-ball.x,z-ball.z)*.72+12,18,35):classicPassSpeed(Math.hypot(x-ball.x,z-ball.z),through,cross);
stats.passes[p.t]++;kick(p,x,z,speed,cross==='low'?.18:cross?Math.min(11,5.8+d*.09):through?.55:.06);p.pose={type:'pass',start:simTime,duration:cross&&cross!=='low'?.40:.26};ball.receiver=q.id;if(classicMode()&&(!cross||cross==='low'))ball.lock=.085;let defenders=players.filter(a=>!a.sent&&a.t!==p.t).map(a=>a.x*s).sort((a,b)=>b-a);if(!ball.exempt&&q.x*s>Math.max(0,ball.x*s,defenders[1]??defenders[0]??52.5)+.15)offside={id:q.id,t:p.t};ball.exempt=false;selectHuman(q);if(cross)sayFootball('cross',namedPlayer(p));
}
function shotPower(){return clamp((simTime-(charge?.start??simTime))/classicTune().charge+.22,.22,1)}
function shoot(p,power=.65,style='k'){if(kickoff){kickoffPass(p);return}let s=side(p.t),[dx,dz]=humanDirection(p),goalZ=(p.t===0||secondHuman()&&p.id===second.id)?clamp(dz*(classicMode()?3.65:3.2)+(rnd()-.5)*(style==='r'?.5:1.1),-3.35,3.35):(rnd()-.5)*5;let d=dist(p,{x:s*52,z:0}),speed=style==='f'?14+power*12:style==='r'?19+power*11:19+power*20;let lift=style==='f'?5.2+power*3:style==='r'?1.6+power*1.6:1.2+power*3.3; if(power>.94&&style==='k'&&d>18)goalZ+=(rnd()-.5)*3;goalZ+=(rnd()-.5)*(100-(deadBall||penalty?freeKickSkill(p):(p.rating?.shot??75)))*.065;speed*=.72+(p.rating?.shot??75)/270;stats.shots[p.t]++;kick(p,s*54,goalZ,speed,lift);sayFootball('shot',namedPlayer(p),2);if(style==='r')ball.curve=(goalZ>0?-1:1)*4.0;ball.exempt=false;if(penalty)penalty=null;}

function header(p){if(ball.owner!==-1||ball.y<.95||ball.y>2.65||dist(p,ball)>2||p.cd>0||p.sent||p.role==='GOL')return false;if(offside?.id===p.id){setupRestart(1-p.t,'IMPEDIMENTO',p.x,p.z);return true}let y=ball.y,s=side(p.t);stats.shots[p.t]++;kick(p,s*54,clamp(p.z*.15,-2.6,2.6),23,1.1);ball.y=y;p.pose={type:'header',start:simTime,duration:.5};sayFootball('header',namedPlayer(p),2);return true;}
