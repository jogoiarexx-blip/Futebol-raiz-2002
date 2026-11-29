'use strict';
// Futebol Raiz 2002 — src/game/players.js
function nearest(t,point,exclude=-1,fieldOnly=false){let best,bestD=Infinity;for(let p of players){if(p.sent||p.t!==t||p.id===exclude||(fieldOnly&&p.role==='GOL'))continue;let d=(p.x-point.x)**2+(p.z-point.z)**2;if(d<bestD){bestD=d;best=p}}return best}

function move(p,dx,dz,speed,dt){if(p.rating)speed*=(.70+p.rating.speed/250)*conditionSpeed(p);let d=Math.hypot(dx,dz);if(d>1){dx/=d;dz/=d}let current=Math.hypot(p.vx,p.vz),turn=d>.09&&current>.25?clamp((p.vx*dx+p.vz*dz)/(current*Math.max(.09,Math.hypot(dx,dz))),-1,1):1;
let tune=classicTune(),smooth=1-Math.exp(-dt*(d<.09?tune.brake:turn<-.2?tune.turn:tune.accel));p.vx+=(dx*speed-p.vx)*smooth;p.vz+=(dz*speed-p.vz)*smooth;p.x=clamp(p.x+p.vx*dt,-51.9,51.9);p.z=clamp(p.z+p.vz*dt,-33.5,33.5);
if(d>.09){let target=Math.atan2(dz,dx),old=Math.atan2(p.fz,p.fx),delta=Math.atan2(Math.sin(target-old),Math.cos(target-old));old+=clamp(delta,-dt*tune.face,dt*tune.face);p.fx=Math.cos(old);p.fz=Math.sin(old)}p.anim+=Math.hypot(p.vx,p.vz)*dt*2.2;}

function applyAthlete(p,a){Object.assign(p,{athlete:a.id,name:a.name,num:a.num,skin:a.skin,rating:a,stamina:100,wear:0,injuryUntil:0,injuryCount:0});noteCareerParticipant(p,a)}
function makePlayers(){players=[];for(let t=0;t<2;t++){let c=t?settings.away:settings.home,P=plan(c),r=roster(c),s=side(t),xi=t===0&&mode==='career'&&careerMatch?effectiveCareerXI():P.xi;formations[P.f].forEach((f,i)=>{let p={id:t*11+i,t,x:f[0]*s,z:f[1]*s,bx:f[0],bz:f[1],role:f[3],vx:0,vz:0,fx:s,fz:0,anim:i,cd:0,yellows:0,sent:false,feintUntil:0};applyAthlete(p,r[xi[i]]);players.push(p)})}subs=0;usedBench=new Set(players.filter(p=>p.t===0).map(p=>p.athlete));matchFormation=plan(settings.home).f;}
