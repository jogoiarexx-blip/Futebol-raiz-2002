'use strict';
// Futebol Raiz 2002 — src/game/ai.js
// Cache trajectories only while the actual ball state and weather are unchanged.
const aiPrediction={key:null,points:new Map(),calls:0,hits:0};
function aiPredict(t){let key=[ball.x,ball.y,ball.z,ball.vx,ball.vy,ball.vz,ball.curve||0,matchWeather()].join('|');if(aiPrediction.key!==key){aiPrediction.key=key;aiPrediction.points.clear()}let k=Math.round(t*10000)/10000;if(aiPrediction.points.has(k)){aiPrediction.hits++;return aiPrediction.points.get(k)}let pt=predictBall(k);aiPrediction.calls++;aiPrediction.points.set(k,pt);return pt}
function keeperPosition(p){let s=side(p.t),gx=-s*52.5,depth=ball.x*s+52.5,advance=clamp(depth*.13,1.25,5.6),z=clamp(ball.z*advance/Math.max(advance,depth),-3.15,3.15);return {x:gx+s*advance,z}}
function interceptTime(p,trajectory=null){let best=Infinity;for(let {t,pt} of trajectory||[0,.22,.46,.75,1.1].map(t=>({t,pt:aiPredict(t)}))){let d=dist(p,pt);if(pt.y<2.6)best=Math.min(best,t+Math.max(0,d-.8)/(6.5+(p.rating?.speed??70)*.02))}return best}
// Keep the back line intact when a midfielder can get there nearly as quickly.
function pressCost(p,owner,s){
 let d=dist(p,owner), highBack=p.bx<-23&&owner.x*s>-25;
 return d+(highBack?4:0)+(p.x*s>owner.x*s+2?2:0)+clamp((55-(p.stamina??100))*.05,0,2);
}
function chooseChaser(t,trajectory=null){let best,bestD=Infinity;let owner=byId(ball.owner),s=side(t);for(let p of players){if(p.sent||p.t!==t||p.role==='GOL')continue;let d=owner?pressCost(p,owner,s):interceptTime(p,trajectory)*8;if(d<bestD){bestD=d;best=p}}return best?.id}

// Compare the goal mouth, not just distance. A screened central shot is worse than a clear one.
function cpuShotQuality(p,opponents,s){
 let depth=52.5-p.x*s,d=Math.hypot(depth,p.z);
 if(depth<.4||d>29||Math.abs(p.z)>22)return 0;
 let aperture=Math.atan2(3.66-p.z,depth)-Math.atan2(-3.66-p.z,depth);
 let risk=Math.min(...[-2,0,2].map(z=>GameForgeSports.segmentRisk(p,{x:s*52.5,z},opponents)));
 return clamp(Math.min(1,aperture*2.2+(29-d)*.02)-risk*.65,0,1);
}
function cpuPassOption(p,opponents,shape,pressure){
 let s=side(p.t),line=Math.max(0,ball.x*s,GameForgeFootball.secondDefender(players,p.t,s)),best=null;
 for(let q of players){
  if(q.sent||q.id===p.id||q.t!==p.t||q.role==='GOL'||q.x*s>line+.15)continue;
  let d=dist(p,q),gain=(q.x-p.x)*s;
  if(d<3||d>34)continue;
  let space=5;for(let e of opponents)space=Math.min(space,dist(q,e));
  let look=clamp(d/32,.12,.48),x=clamp(q.x+(q.vx||0)*look,-51,51),z=clamp(q.z+(q.vz||0)*look,-31,31);
  let risk=GameForgeSports.segmentRisk(ball,{x,z},opponents);
  let score=space*.19-risk*1.6-d*.016+clamp(gain,-14,18)*(.015+(shape.vertical??.30)*.02);
  // Pressure makes a safe reset preferable to losing the ball in a busy lane.
  if(pressure<3.5&&gain<0)score+=.12;
  if(!best||score>best.score||score===best.score&&q.id<best.id)
   best={id:q.id,score,through:gain>7&&(q.vx||0)*s>1.5&&risk<.25&&space>2.5};
 }
 return best;
}

const cpuLevels=[{speed:4.85,press:.72,shot:.78},{speed:5.55,press:1,shot:1},{speed:6.1,press:1.2,shot:1.14}];function cpuLevel(t){return cpuLevels[t===1?clamp(settings.difficulty|0,0,2):1]}function ai(p,dt,owner,chasers){let s=side(p.t),difficulty=p.t===1?settings.difficulty:1,level=cpuLevel(p.t),speed=level.speed,poss=owner?.t===p.t,enemy=owner&&owner.t!==p.t,shape=collective.teams[p.t]||tacticalShape(p.t);
if(p.role==='GOL'){let home=keeperPosition(p),gx=home.x,gz=home.z;if(owner?.id===p.id){move(p,0,0,0,dt);if(p.cd<=0&&!isHumanAthlete(p))pass(p);return}
let rush=keeperRushTarget(p);if(rush){move(p,(rush.x-p.x)*.9,(rush.z-p.z)*.9,8.8,dt);if(owner&&owner.t!==p.t&&dist(p,owner)<1.7&&p.cd<=0)tackle(p,false);return}
if(ball.owner<0&&ball.vx*s<-3){for(let t=.1;t<=1.5;t+=.1){let pt=aiPredict(t);if(pt.x*s<-49){if(Math.abs(pt.z)<5.8&&pt.y<3){gz=clamp(pt.z,-4.7,4.7);gx=-s*50;if(Math.abs(p.z-gz)>.65&&t<.30+(p.rating?.keep??70)*.002)keeperDive(p,gz)}break}}}
else if(enemy&&ball.x*s<-38&&Math.abs(ball.z)<15){gx=s*clamp(ball.x*s-3.2,-51.1,-46);gz=clamp(home.z*.65+ball.z*.35,-5.2,5.2)}
move(p,(gx-p.x)*.9,(gz-p.z)*.9,p.diveUntil>simTime?9.6:6.6,dt);return}
if(supportPress(p,dt))return;
if(owner?.id===p.id){let goal={x:s*52,z:0},d=dist(p,goal),opp=nearest(1-p.t,p,-1,true),pressure=opp?dist(opp,p):99;
if(p.cd<=0){let style=playerStyle(p),urgent=pressure<3.8;
 let rate=urgent?5.1:d<26?3.4:style==='Armador'?1.5:.95;
 if(rnd()<dt*rate){let rivals=players.filter(q=>!q.sent&&q.t!==p.t&&q.role!=='GOL'),quality=cpuShotQuality(p,rivals,s);
  let option=cpuPassOption(p,rivals,shape,pressure),shootBias=(style==='Finalizador'?.12:style==='Armador'?-.08:0)+(level.shot-1)*.30;
  if(quality+shootBias>Math.max(.32,(option?.score??0)*.72)){shoot(p,clamp(.45+d*.012,.5,.85),d<15?'r':'k');return}
  if(option&&option.score>(urgent?-.08:.26)){pass(p,option.through,false,option.id);return}
  if(classicMode()&&difficulty>=2&&pressure<2.2&&shortDribble(p))return;
  if(classicMode()&&d<29&&Math.abs(p.z)>17&&option&&option.score>-.12){pass(p,false,'low',option.id);return}
 }}
let targetZ=Math.abs(p.z)>11?p.z*.70:p.z*.28;if(classicMode()&&p.bx>10&&Math.abs(p.bz)>10&&d>22)targetZ=p.bz*.72*s;if(pressure<4&&opp)targetZ+=p.z>=opp.z?3:-3;move(p,s,clamp((targetZ-p.z)*.18,-.8,.8),speed*.98,dt);return}
let overlap=oneTwoTarget(p);if(overlap&&owner?.id!==p.id){let s=side(p.t),line=players.filter(q=>!q.sent&&q.t!==p.t).map(q=>q.x*s).sort((a,b)=>b-a)[1]??48;let tx=s*Math.min(p.x*s+8,Math.max(ball.x*s,line)-.8,48);move(p,(tx-p.x)*.6,clamp(-p.z*.025,-.4,.4),speed*1.2,dt);return}if(!owner&&ball.receiver===p.id){let pt=receiveTarget(p);move(p,(pt.x-p.x)*.65,(pt.z-p.z)*.65,speed*1.25,dt);return}
if(chasers[p.t]===p.id&&!poss&&(!enemy||!humanTeam(p.t)||!players.some(q=>q.t===p.t&&isHumanAthlete(q)&&!q.sent&&q.role!=='GOL'&&dist(q,owner)<2.8))&&(p.t===1||mode!=='training')){let pt=owner?ball:aiPredict(clamp(interceptTime(p)*.65,.08,.75));move(p,(pt.x-p.x)*.8,(pt.z-p.z)*.8,speed*(settings.difficulty>=2&&p.t===1?1.15:1.08),dt);if(enemy&&dist(p,owner)<1.45&&p.cd<=0&&rnd()<dt*1.9*level.press*shape.press)tackle(p,false);return}
if(collectiveTarget(p,dt,owner,speed))return;
let bx=p.bx*s,bz=p.bz*s,shift=clamp(ball.x*.36,-17,17)+(poss?s*5:-s*3)+s*shape.shift,tx=clamp(bx+shift,-46,46),tz=clamp(bz*shape.width+ball.z*.18,-31,31);
if(enemy&&p.bx<0){let mark=nearest(1-p.t,{x:tx,z:tz},owner.id,true);if(mark){tx=tx*.66+(mark.x-s*2.6)*.34;tz=tz*.70+mark.z*.30}if(p.bx<-25)tx=s*Math.min(tx*s,ball.x*s-3);if(classicMode()&&p.bx<-25)tz=clamp(tz,bz-8,bz+8)}
if(poss){let relative=(p.x-owner.x)*s;if(p.bx>=3){tx=clamp(tx+s*(relative<3?10:5),-48,48);let defender=nearest(1-p.t,{x:tx,z:tz},-1,true);if(defender&&dist(defender,{x:tx,z:tz})<3)tz=clamp(tz+(tz>=defender.z?3.5:-3.5),-31,31)}
else if(p.bx>-25){tx=clamp(owner.x-s*(classicMode()?6+Math.abs(p.bx)*.12:5),-42,42);tz=clamp(owner.z+(p.bz>=0?9:-9)+(classicMode()?p.bz*s*.22:0),-30,30)}}
move(p,(tx-p.x)*.35,(tz-p.z)*.35,speed*.85,dt)
}
