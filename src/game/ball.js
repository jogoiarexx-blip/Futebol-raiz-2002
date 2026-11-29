'use strict';
// Futebol Raiz 2002 — src/game/ball.js
// Analytic horizontal drag and exact ground impacts, shared by prediction and physics.
function stepFreeBall(b,dt,w=weatherPhysics()){return GameForgeSports.stepFreeBall(b,dt,w)}
function predictBall(t){return GameForgeSports.predict(ball,t,weatherPhysics())}
function loftedDelivery(d,throwing=false){return GameForgeSports.loftedDelivery(d,throwing)}
function passLane(p,x,z){return GameForgeSports.segmentRisk(ball,{x,z},players.filter(q=>q.t!==p.t))}
function ownBox(p){return p.x*side(p.t)<-36&&Math.abs(p.z)<20.16&&ball.x*side(p.t)<-36&&Math.abs(ball.z)<20.16}
function trapBall(p){let speed=Math.hypot(ball.vx,ball.vz),keeper=p.role==='GOL'&&ownBox(p),incoming=p.t===ball.last&&ball.receiver===p.id;
if(offside?.id===p.id){setupRestart(1-p.t,'IMPEDIMENTO',p.x,p.z);return}
offside=null;ball.exempt=false;ball.directThrow=null;ball.kicker=null;noteAudioTouch(p);
let control=(p.rating?.pass??70)*.55+(p.rating?.def??70)*.45;
if(keeper){let hard=speed>19||ball.y>1.65,save=clamp(.90-(speed-16)*.017+((p.rating?.keep??70)-70)*.004+(p.stamina??100)*.0005,.38,.97);
p.pose={type:p.diveUntil>simTime?'dive':ball.y>1.25?'keeperhigh':'keeperlow',start:simTime,duration:.5,dir:p.diveDir||0};if(speed>8){broadcastAction('save',p);beep('save');sayFootball('save',namedPlayer(p),2)}if(hard&&rnd()>save){p.pose={type:'keeperparry',start:simTime,duration:.48,dir:Math.sign(ball.z-p.z||1)};let s=side(p.t);let lateral=Math.sign(ball.z-p.z||ball.vz||1);ball.vx=s*clamp(speed*.28,4,12);ball.vz=lateral*clamp(speed*.20,3,8);ball.vy=1.8;ball.curve=0;ball.lock=.28;ball.last=p.t;ball.receiver=null;p.cd=.5;return}}
else if(speed>13&&rnd()<clamp((speed-(incoming?23:13))*.024+(75-control)*.005+(100-(p.stamina??100))*.0015,0,incoming?.24:.65)){ball.vx=ball.vx*.24+p.fx*1.3;ball.vz=ball.vz*.24+p.fz*1.3;ball.vy=.7;ball.curve=0;ball.lock=.14;ball.last=p.t;ball.receiver=null;p.cd=.12;return}
ball.owner=p.id;ball.last=p.t;ball.receiver=null;ball.curve=0;ball.vx=ball.vz=ball.vy=0;ball.lock=.16;p.cd=keeper?.5:.12;p.touchUntil=simTime+clamp((classicMode()?.14:.24)/traits(p).control,.10,.32);if(!keeper)p.pose={type:'receive',start:simTime,duration:.18,foot:traits(p).foot};selectHuman(p);if(controlledTeam(p.t)&&!flushClassic(p))autoReturnPass(p)
}
function acquireBall(previous=null){let from=previous||ball,dx=ball.x-from.x,dz=ball.z-from.z,l2=dx*dx+dz*dz;let boundary=1;if(Math.abs(ball.x)>52.72&&dx)boundary=Math.min(boundary,(Math.sign(ball.x)*52.72-from.x)/dx);if(Math.abs(ball.z)>34.2&&dz)boundary=Math.min(boundary,(Math.sign(ball.z)*34.2-from.z)/dz);let best=null,bt=Infinity,bd=Infinity;for(let q of players){if(q.sent||q.cd>0||ball.lock>0&&(ball.kicker==null||q.id===ball.kicker))continue;let keeper=q.role==='GOL'&&ownBox(q),reach=keeper?keeperReach(q):null,height=keeper?reach.height:1.15,r=keeper?reach.radius:classicMode()&&intendedReceiver(q)?1.23:1.08;let x=from.x-q.x,z=from.z-q.z,c=x*x+z*z-r*r,t=0;if(c>0){if(l2<1e-9)continue;let dot=x*dx+z*dz,disc=dot*dot-l2*c;if(disc<0)continue;t=(-dot-Math.sqrt(disc))/l2}if(t<0||t>boundary||t>1)continue;let y=from.y+(ball.y-from.y)*t;if(y>height){if(ball.y>=height||ball.y>=from.y)continue;t=Math.max(t,(height-from.y)/(ball.y-from.y));if(t>boundary||t>1)continue}let d=(x+dx*t)**2+(z+dz*t)**2;if(d>r*r+1e-6)continue;if(t<bt-1e-6||Math.abs(t-bt)<1e-6&&d<bd){best=q;bt=t;bd=d}}if(best){ball.x=from.x+dx*bt;ball.z=from.z+dz*bt;ball.y=from.y+(ball.y-from.y)*bt;trapBall(best)}}

function kick(p,x,z,speed,lift){noteAudioTouch(p);releaseDeadBall(p);ball.directThrow=null;ball.kicker=p.id;p.shieldUntil=0;let dx=x-ball.x,dz=z-ball.z,d=Math.hypot(dx,dz)||1;ball.vx=dx/d*speed;ball.vz=dz/d*speed;ball.vy=lift;ball.y=.22;ball.owner=-1;ball.last=p.t;ball.lock=.19;ball.curve=0;ball.receiver=null;offside=null;p.cd=.32;p.pose={type:'kick',start:simTime,duration:.32,foot:kickFoot(p,x,z)};beep('kick');}
// Direction comes first for humans; tactical preference only breaks near-angle ties.
function directionalPassTarget(candidates,dx,dz){let n=Math.hypot(dx,dz);if(n<.12||!candidates.length)return null;let ranked=candidates.map(c=>({...c,angle:Math.acos(clamp((c.ax*dx+c.az*dz)/(Math.max(.001,Math.hypot(c.ax,c.az))*n),-1,1))}));let closest=Math.min(...ranked.map(c=>c.angle));let band=closest<Math.PI/2?.13:.06;return ranked.filter(c=>c.angle<=closest+band).sort((a,b)=>b.v-a.v||a.angle-b.angle||a.q.id-b.q.id)[0]}
function assistedGroundSpeed(d,through=false){let drag=weatherPhysics().ground,arrival=through?11:7.2;return clamp(d*drag+arrival,11,through?37:35)}
function pass(p,through=false,cross=false,targetId=null){if(kickoff){kickoffPass(p);return}if(!p||p.sent||ball.owner!==p.id||deadBall&&deadBall.id!==p.id)return;
let restartLabel=deadBall?.label,throwing=restartLabel==='LATERAL',corner=restartLabel==='ESCANTEIO',goalKick=restartLabel==='TIRO DE META',s=side(p.t),[dx,dz]=humanDirection(p),manual=Math.hypot(dx,dz)>.2,human=isHumanAthlete(p);
if(throwing){cross=false;through=false;if(!manual){dx=s*.25;dz=-Math.sign(ball.z||1)}else dz=-Math.sign(ball.z||1)*Math.max(.15,Math.abs(dz))}
else if(!manual){if(human&&!corner&&!goalKick){dx=p.fx;dz=p.fz;if(Math.hypot(dx,dz)<.2){dx=s;dz=0}}else {dx=s;dz=0}}
let n=Math.hypot(dx,dz)||1;dx/=n;dz/=n;let candidates=[];
for(let q of players){if(q.sent||q.t!==p.t||q.id===p.id||(targetId!==null&&q.id!==targetId))continue;let d=dist(p,q);if(d<1.3||throwing&&(d>28||Math.abs(q.z)>32))continue;if(corner&&cross&&(q.x*s<30||Math.abs(q.z)>21))continue;if(corner&&!cross&&d>16)continue;if(goalKick&&!cross&&d>38)continue;
let lead=through?clamp(d*.13,1.5,5):0,look=restartLabel?0:human&&!cross&&!through?.10:classicMode()?clamp(d/30,.12,.60):.24,x=clamp(q.x+q.vx*look+s*lead,-51,51),z=clamp(q.z+q.vz*look,-32,32);
let ax=q.x-ball.x,az=q.z-ball.z,dot=(ax*dx+az*dz)/Math.max(.001,Math.hypot(ax,az)),lane=passLane(p,x,z),mark=nearest(1-p.t,q),space=mark?Math.min(5,dist(mark,q)):5;
let v=dot*(manual?(classicMode()?6:4):1.7)-d*.035+(q.x-p.x)*s*.018+space*.12-lane*(cross?.5:2.4)-(q.role==='GOL'?1.8:0)+collectivePassBonus(p,q,manual,through);
if(cross)v=-Math.abs(z)*.10+x*s*.075-d*.009+space*.16-lane*.45;
if(human&&!cross)v=-d*.075+space*.07-lane*.45-(q.role==='GOL'?.6:0)+(throwing&&!manual?dot*2:0);
if(corner&&!cross)v-=d*.12;
candidates.push({q,x,z,d,ax,az,v})}
let directional=human&&manual&&(!cross||corner)||human&&!manual&&!cross&&!corner&&!goalKick&&!throwing;
let target=directional?directionalPassTarget(candidates,dx,dz):candidates.sort((a,b)=>b.v-a.v||a.q.id-b.q.id)[0];
if(!target&&targetId===null&&restartLabel){let q=nearest(p.t,{x:p.x,z:clamp(p.z-Math.sign(p.z||1)*8,-31,31)},p.id,true);if(q)target={q,x:q.x,z:clamp(q.z,-31,31),d:dist(p,q)}}
if(!target)return;let {q,x,z,d}=target,error=human?clamp((100-(p.rating?.pass??75))*.008/footSkill(p,x,z),.02,.48):(100-(p.rating?.pass??75))*.026/footSkill(p,x,z);if(!cross){x=clamp(x+(rnd()-.5)*error,-51,51);z=clamp(z+(rnd()-.5)*error,-32,32)}
let distance=Math.hypot(x-ball.x,z-ball.z),speed=cross==='low'?clamp(distance*.72+12,18,35):human&&!cross?assistedGroundSpeed(distance,through):classicPassSpeed(distance,through,cross);
stats.passes[p.t]++;let loft=throwing||cross&&cross!=='low'?loftedDelivery(distance,throwing):null;kick(p,x,z,loft?loft.speed:speed,loft?loft.lift:cross==='low'?.12:through?.45:0);
if(throwing){ball.y=1.87;ball.directThrow=p.t;ball.lock=.11;}
p.pose={type:throwing?'throwin':'pass',start:simTime,duration:throwing?.48:cross&&cross!=='low'?.40:.26,foot:kickFoot(p,x,z)};ball.receiver=q.id;if(classicMode()&&!throwing&&(!cross||cross==='low'))ball.lock=.085;
let defenders=players.filter(a=>!a.sent&&a.t!==p.t).map(a=>a.x*s).sort((a,b)=>b-a);if(!throwing&&!ball.exempt&&q.x*s>Math.max(0,ball.x*s,defenders[1]??defenders[0]??52.5)+.15)offside={id:q.id,t:p.t};ball.exempt=false;selectHuman(q);if(cross)sayFootball('cross',namedPlayer(p),2);else if(through)sayFootball('through',namedPlayer(p),2);else if(!throwing)sayFootball('pass',namedPlayer(p),1);
}
function shotPower(){return clamp((simTime-(charge?.start??simTime))/classicTune().charge+.22,.22,1)}
function shoot(p,power=.65,style='k'){if(kickoff){kickoffPass(p);return}if(deadBall&&['LATERAL','ESCANTEIO','TIRO DE META','IMPEDIMENTO'].includes(deadBall.label)){pass(p,false,['ESCANTEIO','TIRO DE META'].includes(deadBall.label));return}let s=side(p.t),[dx,dz]=humanDirection(p),goalZ=(p.t===0||secondHuman()&&p.id===second.id)?clamp(dz*(classicMode()?3.65:3.2)+(rnd()-.5)*(style==='r'?.5:1.1),-3.35,3.35):(rnd()-.5)*5;let d=dist(p,{x:s*52,z:0}),speed=style==='f'?14+power*12:style==='r'?19+power*11:19+power*20;let lift=style==='f'?5.2+power*3:style==='r'?1.6+power*1.6:1.2+power*3.3; if(power>.94&&style==='k'&&d>18)goalZ+=(rnd()-.5)*3;let skill=deadBall||penalty?freeKickSkill(p):(p.rating?.shot??75),foot=footSkill(p,s*54,goalZ),opp=nearest(1-p.t,p,-1,true),pressure=opp?clamp((2.6-dist(p,opp))/2.6,0,1):0,alignment=clamp((p.fx*s+1)/2,0,1);let spread=(100-skill)*.052+(1-foot)*3+pressure*.65+(1-alignment)*.9+(100-(p.stamina??100))*.009;goalZ+=(rnd()-.5)*spread*(style==='r'?.72:style==='f'?1.12:1);speed*=(.72+skill/270)*(.91+.09*foot);if(style==='k'&&power<.42){lift=.30+power*.85;speed*=.91}stats.shots[p.t]++;broadcastAction('shot',p);kick(p,s*54,goalZ,speed,lift);sayFootball(style==='r'?'placed':style==='f'?'lob':d>25?'longshot':'shot',namedPlayer(p),2);if(style==='r')ball.curve=-traits(p).foot*s*(2.3+(p.rating?.shot??75)*.025);ball.exempt=false;if(penalty)penalty=null;}

function header(p){if(ball.owner!==-1||ball.y<.95||ball.y>2.65||dist(p,ball)>2||p.cd>0||p.sent||p.role==='GOL')return false;if(offside?.id===p.id){setupRestart(1-p.t,'IMPEDIMENTO',p.x,p.z);return true}let y=ball.y,s=side(p.t);stats.shots[p.t]++;broadcastAction('shot',p);kick(p,s*54,clamp(p.z*.15,-2.6,2.6),23,1.1);ball.y=y;p.pose={type:'header',start:simTime,duration:.5};sayFootball('header',namedPlayer(p),2);return true;}
