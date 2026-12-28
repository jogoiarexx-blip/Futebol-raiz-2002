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
let soft=arcadeGroundTouch(p),prepared=takeClassicBuffer(p,incoming);
offside=null;ball.exempt=false;ball.directThrow=null;ball.kicker=null;noteAudioTouch(p);
let control=(p.rating?.pass??70)*.65+(p.rating?.def??70)*.35,relative=Math.hypot(ball.vx-p.vx,ball.vz-p.vz),running=Math.hypot(p.vx,p.vz);
if(keeper){let hard=speed>19||ball.y>1.65,save=clamp(.90-(speed-16)*.017+((p.rating?.keep??70)-70)*.004+(p.stamina??100)*.0005,.38,.97);
const diving=p.diveUntil>simTime,high=ball.y>1.25;
p.pose={type:diving?'dive':high?'keeperhigh':'keeperlow',start:simTime,duration:.5,
 dir:Math.sign(ball.z-p.z)||p.diveDir||0,contact:true,diving,dx:ball.x-p.x,dz:ball.z-p.z,h:ball.y};
if(speed>8){broadcastAction('save',p);beep('save');sayFootball('save',namedPlayer(p),2)}if(hard&&rnd()>save){p.pose={...p.pose,type:'keeperparry',duration:.48};let s=side(p.t);let lateral=Math.sign(ball.z||ball.z-p.z||ball.vz||1);let left=0,right=0;for(let q of players)if(q.t!==p.t&&!q.sent&&Math.abs(q.x-p.x)<14){if(q.z>ball.z)right++;else left++}if(left!==right)lateral=left<right?-1:1;ball.vx=s*clamp(speed*.27,4,12);ball.vz=lateral*clamp(speed*.26,4,10);ball.vy=1.8;ball.curve=0;ball.lock=.28;ball.kicker=p.id;ball.last=p.t;ball.receiver=null;p.cd=.5;return}}
else if(relative>13&&rnd()<clamp((relative-(soft?30:incoming?25:13))*.022+(75-control)*.004+(100-(p.stamina??100))*.0015+(ball.y>.65?.05:0),0,soft?.14:incoming?.20:.65)){ball.vx=ball.vx*.24+p.fx*1.3;ball.vz=ball.vz*.24+p.fz*1.3;ball.vy=.7;ball.curve=0;ball.lock=.14;ball.kicker=p.id;ball.last=p.t;ball.receiver=null;p.cd=.12;return}
ball.owner=p.id;ball.last=p.t;ball.receiver=null;ball.curve=0;ball.vx=p.vx;ball.vz=p.vz;ball.vy=0;ball.lock=soft?.10:.16;p.cd=keeper?.5:soft?.075:.12;p.touchUntil=simTime+clamp((soft?.085:classicMode()?.14:.24)/traits(p).control,soft?.06:.10,.32);if(!keeper){p.pose={type:'receive',start:simTime,duration:soft?.12:.18,foot:traits(p).foot};if(running>2&&incoming){let reach=.62+Math.min(.5,running*.055),blend=.35;ball.x=ball.x*(1-blend)+(p.x+p.vx/running*reach)*blend;ball.z=ball.z*(1-blend)+(p.z+p.vz/running*reach)*blend}}selectHuman(p);if(controlledTeam(p.t)&&!flushClassic(p,prepared))autoReturnPass(p)
}
// Approximate the goal frame as three cylinders expanded by the ball radius.
const goalFrameRadius=.22+.0575;
function goalFrameHit(from,to){
 let dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,best=null;
 for(let side of [-1,1]){
  let gx=side*52.5;if(Math.min(from.x,to.x)>gx+goalFrameRadius||Math.max(from.x,to.x)<gx-goalFrameRadius)continue;
  for(let bar of [-1,1,0]){
   let cross=bar===0,a=from.x-gx,b=cross?from.y-2.44:from.z-bar*3.66,v=cross?dy:dz;
   let A=dx*dx+v*v,B=a*dx+b*v,C=a*a+b*b-goalFrameRadius**2,disc=B*B-A*C;
   if(A<1e-10||B>=0||disc<0)continue;
   let t=C<=0?0:(-B-Math.sqrt(disc))/A;if(t<0||t>1||best&&t>=best.t)continue;
   let x=from.x+dx*t,y=from.y+dy*t,z=from.z+dz*t;
   if(cross?Math.abs(z)>3.66+goalFrameRadius:y<0||y>2.44+goalFrameRadius)continue;
   let nx=x-gx,n=cross?y-2.44:z-bar*3.66,len=Math.hypot(nx,n);
   if(len<1e-8){nx=-Math.sign(dx||side);n=0;len=1}
   best={t,x,y,z,nx:nx/len,ny:cross?n/len:0,nz:cross?0:n/len};
  }
 }
 return best;
}
function reboundGoalFrame(hit){
 let {nx,ny,nz}=hit,dot=ball.vx*nx+ball.vy*ny+ball.vz*nz;
 ball.x=hit.x+nx*.004;ball.y=Math.max(.22,hit.y+ny*.004);ball.z=hit.z+nz*.004;
 if(dot<0){ball.vx-=1.66*dot*nx;ball.vy-=1.66*dot*ny;ball.vz-=1.66*dot*nz}
 ball.curve*=.45;ball.lock=.12;ball.kicker=null;
 beep('post');sayFootball('post','',3);
}
function acquireBall(previous=null,maxFraction=1){let from=previous||ball,dx=ball.x-from.x,dz=ball.z-from.z,l2=dx*dx+dz*dz;let boundary=maxFraction;if(Math.abs(ball.x)>52.72&&dx)boundary=Math.min(boundary,(Math.sign(ball.x)*52.72-from.x)/dx);if(Math.abs(ball.z)>34.2&&dz)boundary=Math.min(boundary,(Math.sign(ball.z)*34.2-from.z)/dz);let best=null,bt=Infinity,bd=Infinity;for(let q of players){if(q.sent||q.cd>0||ball.lock>0&&(ball.kicker==null||q.id===ball.kicker))continue;let keeper=q.role==='GOL'&&ownBox(q),reach=keeper?keeperReach(q):null,height=keeper?reach.height:1.15,r=keeper?reach.radius:arcadeGroundTouch(q)?1.36:classicMode()&&intendedReceiver(q)?1.23:1.08;let x=from.x-q.x,z=from.z-q.z,c=x*x+z*z-r*r,t=0;if(c>0){if(l2<1e-9)continue;let dot=x*dx+z*dz,disc=dot*dot-l2*c;if(disc<0)continue;t=(-dot-Math.sqrt(disc))/l2}if(t<0||t>boundary||t>1)continue;let y=from.y+(ball.y-from.y)*t;if(y>height){if(ball.y>=height||ball.y>=from.y)continue;t=Math.max(t,(height-from.y)/(ball.y-from.y));if(t>boundary||t>1)continue}let d=(x+dx*t)**2+(z+dz*t)**2;if(d>r*r+1e-6)continue;if(t<bt-1e-6||Math.abs(t-bt)<1e-6&&d<bd){best=q;bt=t;bd=d}}if(best){ball.x=from.x+dx*bt;ball.z=from.z+dz*bt;ball.y=from.y+(ball.y-from.y)*bt;trapBall(best);return true}return false}

function kick(p,x,z,speed,lift){clearClassicBuffer();noteAudioTouch(p);releaseDeadBall(p);ball.directThrow=null;ball.kicker=p.id;p.shieldUntil=0;let dx=x-ball.x,dz=z-ball.z,d=Math.hypot(dx,dz)||1;ball.vx=dx/d*speed;ball.vz=dz/d*speed;ball.vy=lift;ball.y=.22;ball.owner=-1;ball.last=p.t;ball.lock=.19;ball.curve=0;ball.receiver=null;offside=null;p.cd=.32;p.pose={type:'kick',start:simTime,duration:.32,foot:kickFoot(p,x,z)};fieldSound('kick',speed);}
// Direction comes first for humans; tactical preference only breaks near-angle ties.
function directionalPassTarget(candidates,dx,dz,ground=false){let n=Math.hypot(dx,dz);if(n<.12||!candidates.length)return null;let ranked=candidates.map(c=>({...c,angle:Math.acos(clamp((c.ax*dx+c.az*dz)/(Math.max(.001,Math.hypot(c.ax,c.az))*n),-1,1))}));let closest=Math.min(...ranked.map(c=>c.angle));let band=closest<Math.PI/2?(ground?.245:.13):.06;return ranked.filter(c=>c.angle<=closest+band).sort((a,b)=>b.v-a.v+(ground?(a.angle-b.angle)*2.5:0)||a.angle-b.angle||a.q.id-b.q.id)[0]}
function assistedGroundSpeed(d,through=false,arcade=false){
 let drag=weatherPhysics().ground,arrival=through?11:7.2;
 // Extra pace for short combinations; long balls and through passes keep their timing.
 let boost=arcade&&!through?4.8*clamp((28-d)/16,0,1):0;
 return clamp(d*drag+arrival+boost,11,through?37:35);
}
// Predict a reachable meeting point for a runner; no teleports or guaranteed receptions.
function groundMeeting(q,human,arcade){
 // Invert exponential rolling drag. Limit the lead on long balls and sharp changes of direction.
 const drag=weatherPhysics().ground,vx=q.vx||0,vz=q.vz||0;
 let x=q.x,z=q.z;
 const limit=Math.min(1.12,6/Math.max(.01,Math.hypot(vx,vz)));
 for(let i=0;i<3;i++){
  const d=Math.hypot(x-ball.x,z-ball.z);
  const launch=human?assistedGroundSpeed(d,false,arcade):classicPassSpeed(d,false,false);
  const t=Math.min(limit,-Math.log(Math.max(.04,1-d*drag/launch))/drag);
  x=clamp(q.x+vx*t,-51.6,51.6);z=clamp(q.z+vz*t,-33.1,33.1);
 }
 return {x,z};
}
function throughTarget(q,s){let drag=weatherPhysics().ground,x=q.x,z=q.z,t=.35,vx=clamp(q.vx,-8,8),vz=clamp(q.vz,-8,8);let speed=Math.hypot(vx,vz),forward=vx*s;for(let i=0;i<3;i++){let d=Math.hypot(x-ball.x,z-ball.z),launch=assistedGroundSpeed(d,true),ratio=clamp(1-d*drag/launch,.08,.98);t=clamp(-Math.log(ratio)/drag,.18,1.65);let lead=clamp((forward>1?0.8:forward<-1?0:2.2)+d*.06,.3,4);x=clamp(q.x+vx*t+s*lead,-50.7,50.7);z=clamp(q.z+vz*t,-31.5,31.5)}return {x,z,t}}
function pass(p,through=false,cross=false,targetId=null){if(kickoff){kickoffPass(p);return}if(!p||p.sent||ball.owner!==p.id||deadBall&&deadBall.id!==p.id)return;
let restartLabel=deadBall?.label,throwing=restartLabel==='LATERAL',corner=restartLabel==='ESCANTEIO',goalKick=restartLabel==='TIRO DE META',s=side(p.t),[dx,dz]=humanDirection(p),manual=Math.hypot(dx,dz)>.2,human=isHumanAthlete(p);
if(throwing){cross=false;through=false;if(!manual){dx=s*.25;dz=-Math.sign(ball.z||1)}else dz=-Math.sign(ball.z||1)*Math.max(.15,Math.abs(dz))}
else if(!manual){if(human&&!corner&&!goalKick){dx=p.fx;dz=p.fz;if(Math.hypot(dx,dz)<.2){dx=s;dz=0}}else {dx=s;dz=0}}
let n=Math.hypot(dx,dz)||1;dx/=n;dz/=n;let candidates=[];const ground=!restartLabel&&!through&&!cross;
for(let q of players){if(q.sent||q.t!==p.t||q.id===p.id||(targetId!==null&&q.id!==targetId))continue;let d=dist(p,q);if(d<1.3||throwing&&(d>28||Math.abs(q.z)>32))continue;if(corner&&cross&&(q.x*s<30||Math.abs(q.z)>21))continue;if(corner&&!cross&&d>16)continue;if(goalKick&&!cross&&d>38)continue;
let lead=through?clamp(d*.13,1.5,5):0,look=restartLabel?0:human&&!cross&&!through?.10:classicMode()?clamp(d/30,.12,.60):.24,x=clamp(q.x+q.vx*look+s*lead,-51,51),z=clamp(q.z+q.vz*look,-32,32);
if(ground){({x,z}=groundMeeting(q,human,classicMode()&&p.role!=='GOL'))}
else if(through&&!restartLabel){let meet=throughTarget(q,s);x=meet.x;z=meet.z}let ax=q.x-ball.x,az=q.z-ball.z,dot=(ax*dx+az*dz)/Math.max(.001,Math.hypot(ax,az)),lane=passLane(p,x,z),mark=nearest(1-p.t,q),space=mark?Math.min(5,dist(mark,q)):5;
let v=dot*(manual?(classicMode()?6:4):1.7)-d*.035+(q.x-p.x)*s*.018+space*.12-lane*(cross?.5:2.4)-(q.role==='GOL'?1.8:0)+collectivePassBonus(p,q,manual,through);
if(cross)v=-Math.abs(z)*.10+x*s*.075-d*.009+space*.16-lane*.45;
if(human&&!cross)v=-d*.075+space*.07-lane*.45-(q.role==='GOL'?.6:0)+(throwing&&!manual?dot*2:0);
if(human&&ground)v+=space*.10-lane*1.8-Math.max(0,d-25)*.08;
if(corner&&!cross)v-=d*.12;
candidates.push({q,x,z,d,ax,az,v})}
let directional=human&&manual&&(!cross||corner)||human&&!manual&&!cross&&!corner&&!goalKick&&!throwing;
let target=directional?directionalPassTarget(candidates,dx,dz,ground):candidates.sort((a,b)=>b.v-a.v||a.q.id-b.q.id)[0];
if(!target&&targetId===null&&restartLabel){let q=nearest(p.t,{x:p.x,z:clamp(p.z-Math.sign(p.z||1)*8,-31,31)},p.id,true);if(q)target={q,x:q.x,z:clamp(q.z,-31,31),d:dist(p,q)}}
if(!target)return;let {q,x,z,d}=target,error=human?clamp((100-(p.rating?.pass??75))*.008/footSkill(p,x,z),.02,.48):(100-(p.rating?.pass??75))*.026/footSkill(p,x,z);if(ground)error*=human?.40:.65;
if(!cross){const mx=ground?51.6:51,mz=ground?33.1:32;x=clamp(x+(rnd()-.5)*error,-mx,mx);z=clamp(z+(rnd()-.5)*error,-mz,mz)}
let distance=Math.hypot(x-ball.x,z-ball.z),speed=cross==='low'?clamp(distance*.72+12,18,35):human&&!cross?assistedGroundSpeed(distance,through,classicMode()&&!restartLabel&&p.role!=='GOL'):classicPassSpeed(distance,through,cross);
stats.passes[p.t]++;let loft=throwing||cross&&cross!=='low'?loftedDelivery(distance,throwing):null;kick(p,x,z,loft?loft.speed:speed,loft?loft.lift:cross==='low'?.12:through?.45:0);
if(throwing){ball.y=1.87;ball.directThrow=p.t;ball.lock=.11;}
p.pose={type:throwing?'throwin':'pass',start:simTime,duration:throwing?.48:cross&&cross!=='low'?.40:.26,foot:kickFoot(p,x,z)};ball.receiver=q.id;if(classicMode()&&!throwing&&(!cross||cross==='low'))ball.lock=.085;
let defenders=players.filter(a=>!a.sent&&a.t!==p.t).map(a=>a.x*s).sort((a,b)=>b-a);if(!throwing&&!ball.exempt&&q.x*s>Math.max(0,ball.x*s,defenders[1]??defenders[0]??52.5)+.15)offside={id:q.id,t:p.t};ball.exempt=false;selectHuman(q);if(cross)sayFootball('cross',namedPlayer(p),2);else if(through)sayFootball('through',namedPlayer(p),2);else if(!throwing)sayFootball('pass',namedPlayer(p),1);
}
function shotPower(){return clamp((simTime-(charge?.start??simTime))/classicTune().charge+.22,.22,1)}
// Aim at the goal plane, accounting for air drag and lateral spin, not a point behind the net.
function shotTrajectory(p,power,style,aimZ){let s=side(p.t),gx=s*52.72,dx=gx-ball.x,dz=aimZ-ball.z,d=Math.hypot(dx,dz),skill=deadBall||penalty?freeKickSkill(p):(p.rating?.shot??75),foot=footSkill(p,gx,aimZ),curve=style==='r'?-traits(p).foot*s*(2.3+(p.rating?.shot??75)*.025):0;
let speed=(style==='f'?14+power*12:style==='r'?19+power*11:19+power*20)*(.72+skill/270)*(.91+.09*foot),low=style==='k'&&power<.42,drag=low?weatherPhysics().ground:.24;if(low)speed*=.91;
let ratio=clamp(1-d*drag/Math.max(1,speed),.035,.995),t=clamp(-Math.log(ratio)/drag,.08,3),f=(1-Math.exp(-drag*t))/drag,l=1.4,offset=curve*(f-(1-Math.exp(-l*t))/l)/(l-drag),vz=(dz-offset)/f,vx=dx/f,n=Math.hypot(vx,vz),targetHeight=style==='f'?1.55:style==='r'?.85:clamp(.55+power*1.25+(power>.94&&d>22?.55:0),.55,2.55),lift=low?0:clamp((targetHeight-.22+4.9*t*t)/t,.3,12);
return {x:ball.x+vx,z:ball.z+vz,speed:Math.min(n,speed*1.035),lift,curve,time:t,aimZ,targetHeight}}
function shoot(p,power=.65,style='k'){if(kickoff){kickoffPass(p);return}if(!p||p.sent||ball.owner!==p.id)return;if(deadBall&&['LATERAL','ESCANTEIO','TIRO DE META','IMPEDIMENTO'].includes(deadBall.label)){pass(p,false,['ESCANTEIO','TIRO DE META'].includes(deadBall.label));return}power=clamp(power,.22,1);let s=side(p.t),[dx,dz]=humanDirection(p),human=isHumanAthlete(p),goalZ=human?clamp(dz*2.95,-2.95,2.95):(rnd()-.5)*4.8,d=dist(p,{x:s*52,z:0}),skill=deadBall||penalty?freeKickSkill(p):(p.rating?.shot??75),foot=footSkill(p,s*52.72,goalZ),opp=nearest(1-p.t,p,-1,true),pressure=opp?clamp((2.6-dist(p,opp))/2.6,0,1):0,alignment=clamp((p.fx*s+1)/2,0,1),spread=(100-skill)*.031+(1-foot)*1.7+pressure*.65+(1-alignment)*.75+(100-(p.stamina??100))*.007+(power>.94&&d>22?1.6:0);goalZ+=(rnd()-.5)*spread*(style==='r'?.70:style==='f'?1.12:1);let shot=shotTrajectory(p,power,style,goalZ);stats.shots[p.t]++;broadcastAction('shot',p);kick(p,shot.x,shot.z,shot.speed,shot.lift);ball.curve=shot.curve;sayFootball(style==='r'?'placed':style==='f'?'lob':d>25?'longshot':'shot',namedPlayer(p),2);ball.exempt=false;if(penalty)penalty=null;}

function header(p,clearance=false){if(ball.owner!==-1||ball.y<.95||ball.y>2.65||dist(p,ball)>2||p.cd>0||p.sent||p.role==='GOL')return false;if(offside?.id===p.id){setupRestart(1-p.t,'IMPEDIMENTO',p.x,p.z);return true}let y=ball.y,s=side(p.t),defending=clearance||p.x*s<-24,dir=humanDirection(p),human=isHumanAthlete(p),targetZ=defending?clamp(p.z+Math.sign(p.z||1)*14,-31,31):clamp(human?dir[1]*2.8:p.z*.15,-2.8,2.8);if(!defending){stats.shots[p.t]++;broadcastAction('shot',p)}kick(p,defending?s*Math.min(36,p.x*s+30):s*52.72,targetZ,defending?25:20+(p.rating?.shot??70)*.045,defending?2.8:.55);ball.y=y;p.pose={type:'header',start:simTime,duration:.5};if(!defending)sayFootball('header',namedPlayer(p),2);else announce('CORTE DE CABEÇA',1);return true;}
