'use strict';
// Match mechanics, shared by local, host and CPU. No renderer dependencies.
const tacticalNames=['Equilibrado','Defensivo','Ofensivo','Pressão alta'];
const tactics=[0,0],oneTwo=[null,null];let deadBall=null;
function resetAdvanced(){tactics[0]=tactics[1]=0;clearAdvancedMoves()}
function clearAdvancedMoves(){oneTwo[0]=oneTwo[1]=null;deadBall=null;for(let p of players){p.shieldUntil=0;p.diveUntil=0;p.diveDir=0}}
function shielded(p){return !!p&&ball.owner===p.id&&p.shieldUntil>simTime}
function protectBall(p){if(ball.owner!==p.id||p.sent||p.stamina<4||deadBall||penalty)return false;p.shieldUntil=simTime+1.25;p.pose={type:'shield',start:simTime,duration:1.25};p.stamina=Math.max(0,p.stamina-3);return true}
function cycleTactic(t){tactics[t]=(tactics[t]+1)%tacticalNames.length;announce((t===0?'P1':'P2')+' • '+tacticalNames[tactics[t]],1.2)}
function beginOneTwo(p){if(ball.owner!==p.id||penalty||deadBall)return false;let prev=p.id,old=oneTwo[p.t];if(old&&old.receiver===p.id&&old.until>simTime){let target=byId(old.runner);if(target&&!target.sent&&dist(p,target)<32){pass(p,true,false,target.id);oneTwo[p.t]=null;return true}}pass(p);if(ball.owner!==-1||!Number.isInteger(ball.receiver))return false;oneTwo[p.t]={runner:prev,receiver:ball.receiver,until:simTime+3};return true}
function oneTwoTarget(p){let a=oneTwo[p.t];return a&&a.runner===p.id&&a.until>simTime&&ball.last===p.t?a:null}
function tacticalShape(t){return [{shift:0,width:1,press:1},{shift:-8,width:.87,press:.72},{shift:7,width:1.14,press:1.05},{shift:4,width:.94,press:1.65}][tactics[t]||0]}
function solveBodyContact(a,b){let x=b.x-a.x,z=b.z-a.z,d2=x*x+z*z,limit=shielded(a)||shielded(b)?.83:.72;if(d2>=limit*limit)return;let d=Math.sqrt(d2);if(d<.0001){x=a.id<b.id?1:-1;z=0;d=1}else{x/=d;z/=d}let ma=shielded(a)?2.1:1,mb=shielded(b)?2.1:1,overlap=limit-Math.sqrt(d2);a.x=clamp(a.x-x*overlap*mb/(ma+mb),-51.9,51.9);a.z=clamp(a.z-z*overlap*mb/(ma+mb),-33.8,33.8);b.x=clamp(b.x+x*overlap*ma/(ma+mb),-51.9,51.9);b.z=clamp(b.z+z*overlap*ma/(ma+mb),-33.8,33.8);let approach=(a.vx-b.vx)*x+(a.vz-b.vz)*z;if(approach>0){let k=approach*.48;a.vx-=x*k*mb/(ma+mb);a.vz-=z*k*mb/(ma+mb);b.vx+=x*k*ma/(ma+mb);b.vz+=z*k*ma/(ma+mb)}}
function aerialRank(p){if(p.sent||p.role==='GOL'||p.cd>0)return -Infinity;let d=dist(p,ball);if(d>1.8)return -Infinity;return 2.5-d+(p.rating?.def??70)*.008+(p.rating?.shot??70)*.004+(p.stamina||0)*.003}
function aerialContest(dt){if(ball.owner!==-1||ball.lock>0||ball.y<1.45||ball.y>2.5)return;let best=null,v=-Infinity;for(let p of players){if(p.id===selected||secondHuman()&&p.id===second.id||mode==='training'&&p.t===1)continue;let rank=aerialRank(p);if(rank>v){v=rank;best=p}}if(best&&rnd()<dt*5.5)header(best)}
function keeperDive(p,targetZ){if(p.diveUntil>simTime||p.cd>0)return;let delta=targetZ-p.z;if(Math.abs(delta)<.65)return;p.diveDir=Math.sign(delta);p.diveUntil=simTime+.43;p.pose={type:'dive',start:simTime,duration:.43,dir:p.diveDir};p.vz+=p.diveDir*3.2}
function keeperReach(p){return p.diveUntil>simTime?{radius:2.15+(p.rating?.keep??75)/180,height:2.48}:{radius:1.55+(p.rating?.keep??75)/150,height:2.3}}
function setupDeadBall(p,r){if(!['FALTA','ESCANTEIO'].includes(r.label))return;deadBall={id:p.id,t:r.t,label:r.label,x:r.x,z:r.z,until:simTime+3.2};if(r.label==='FALTA'){let s=side(p.t),wall=players.filter(q=>!q.sent&&q.t!==p.t&&q.role!=='GOL').sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,4);wall.forEach((q,i)=>{q.x=clamp(r.x+s*9.15,-49,49);q.z=clamp(r.z+(i-(wall.length-1)/2)*.78,-32,32);q.vx=q.vz=0})}announce(r.label+' • J passe / L cruzamento / K chute',2.8)}
function releaseDeadBall(p){if(deadBall?.id===p.id)deadBall=null}
function tickDeadBall(){if(!deadBall)return false;let d=deadBall,p=byId(d.id);if(!p||p.sent||ball.owner!==p.id){deadBall=null;return false}if(simTime>=d.until&&p.t===1&&!secondHuman()){if(d.label==='ESCANTEIO')pass(p,false,true);else if(dist(p,{x:side(p.t)*52,z:0})<30)shoot(p,.72,'r');else pass(p);return false}return true}
