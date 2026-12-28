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
const tacticalProfiles=[{shift:0,width:1,press:1},{shift:-8,width:.87,press:.72},{shift:7,width:1.14,press:1.05},{shift:4,width:.94,press:1.65}];function tacticalShape(t){return tacticalProfiles[tactics[t]||0]}
function solveBodyContact(a,b){let x=b.x-a.x,z=b.z-a.z,d2=x*x+z*z,limit=shielded(a)||shielded(b)?.83:.72;if(d2>=limit*limit)return;let d=Math.sqrt(d2);if(d<.0001){x=a.id<b.id?1:-1;z=0;d=1}else{x/=d;z/=d}let ma=(shielded(a)?2.1:1)*traits(a).strength,mb=(shielded(b)?2.1:1)*traits(b).strength,overlap=limit-Math.sqrt(d2);a.x=clamp(a.x-x*overlap*mb/(ma+mb),-51.9,51.9);a.z=clamp(a.z-z*overlap*mb/(ma+mb),-33.8,33.8);b.x=clamp(b.x+x*overlap*ma/(ma+mb),-51.9,51.9);b.z=clamp(b.z+z*overlap*ma/(ma+mb),-33.8,33.8);// Transfer the unfulfilled separation to the player with room near a boundary.
let remaining=limit-((b.x-a.x)*x+(b.z-a.z)*z);
if(remaining>1e-6){
 const shift=(p,dx,dz,amount)=>{let oldX=p.x,oldZ=p.z;p.x=clamp(p.x+dx*amount,-51.9,51.9);p.z=clamp(p.z+dz*amount,-33.8,33.8);return (p.x-oldX)*dx+(p.z-oldZ)*dz};
 remaining-=shift(a,-x,-z,remaining);if(remaining>1e-6)shift(b,x,z,remaining);
}
let approach=(a.vx-b.vx)*x+(a.vz-b.vz)*z;if(approach>0){let k=approach*.82;a.vx-=x*k*mb/(ma+mb);a.vz-=z*k*mb/(ma+mb);b.vx+=x*k*ma/(ma+mb);b.vz+=z*k*ma/(ma+mb)}}
function aerialRank(p){if(p.sent||p.role==='GOL'||p.cd>0)return -Infinity;let d=dist(p,ball);if(d>1.8)return -Infinity;let facing=((ball.x-p.x)*p.fx+(ball.z-p.z)*p.fz)/Math.max(.1,d);return 2.5-d+traits(p).strength*.30+facing*.20+(p.rating?.def??70)*.008+(p.rating?.shot??70)*.004+(p.stamina||0)*.003}
function aerialContest(dt){if(ball.owner!==-1||ball.lock>0||ball.y<1.45||ball.y>2.5)return;let best=null,v=-Infinity;for(let p of players){if(p.id===selected||secondHuman()&&p.id===second.id||mode==='training'&&p.t===1)continue;let rank=aerialRank(p);if(rank>v){v=rank;best=p}}if(best&&rnd()<dt*(ball.vy<0?7.5:3.2))header(best,best.x*side(best.t)<-24)}
function keeperDive(p,targetZ,targetY=1.25){if(p.diveUntil>simTime||p.cd>0)return;let delta=targetZ-p.z;if(Math.abs(delta)<=.65){
 if(targetY>1.55&&!(p.pose?.type==='keeperhigh'&&simTime<p.pose.start+p.pose.duration))
  p.pose={type:'keeperhigh',start:simTime,duration:.52,dir:0,h:clamp(targetY,1.55,2.48)};
 return;
}p.diveDir=Math.sign(delta);p.diveUntil=simTime+clamp(.34+(p.rating?.keep??70)*.0014,.40,.48);p.pose={type:'dive',start:simTime,duration:p.diveUntil-simTime,dir:p.diveDir,h:clamp(targetY,.22,2.48),diving:true};p.vz+=p.diveDir*(2.2+(p.rating?.keep??70)*.014)}
function keeperReach(p){return p.diveUntil>simTime?{radius:1.85+(p.rating?.keep??75)/125,height:2.25+(p.rating?.keep??75)*.003}:{radius:1.35+(p.rating?.keep??75)/125,height:2.08+(p.rating?.keep??75)*.003}}
function restartHint(d){return d.label==='LATERAL'?'LATERAL • DIREÇÃO + J arremessar':d.label==='ESCANTEIO'?'ESCANTEIO • J curto / L cruzar':d.label==='TIRO DE META'?'TIRO DE META • J curto / L lançamento':d.label==='IMPEDIMENTO'?'IMPEDIMENTO • J passe':d.label+' • J passe / L cruzar / K chute'}
function setupDeadBall(p,r){if(!['FALTA','ESCANTEIO','LATERAL','TIRO DE META','IMPEDIMENTO'].includes(r.label))return;let s=side(p.t),edge=Math.sign(r.z||1);deadBall={id:p.id,t:r.t,label:r.label,x:r.x,z:r.z,until:simTime+2.2};for(let q of players){q.vx=q.vz=0}
let used=new Set([p.id]);function place(t,x,z){let q=players.filter(q=>!q.sent&&q.t===t&&q.role!=='GOL'&&!used.has(q.id)).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)||a.id-b.id)[0];if(!q)return;used.add(q.id);q.x=clamp(x,-51.5,51.5);q.z=clamp(z,-33,33);q.fx=side(t);q.fz=0;q.cd=0}
if(r.label==='LATERAL'){p.x=r.x;p.z=edge*34.1;p.fx=0;p.fz=-edge;place(p.t,r.x,edge*26);place(p.t,r.x+s*8,edge*28);place(p.t,r.x-s*7,edge*24)}
if(r.label==='ESCANTEIO'){p.x=s*51.7;p.z=edge*33.9;p.fx=-s*.3;p.fz=-edge*.954;for(let [x,z] of [[46,edge*26],[43,edge*7],[39,0],[46,-edge*6],[32,-edge*13]])place(p.t,s*x,z);for(let [x,z] of [[47,edge*5],[44,edge*9],[44,-edge*6],[39,-edge*2],[35,edge*12]])place(1-p.t,s*x,z)}
if(r.label==='TIRO DE META'){p.x=r.x-s*.65;p.z=r.z;p.fx=s;p.fz=0;place(p.t,-s*33,-13);place(p.t,-s*33,13);place(p.t,-s*21,0);for(let q of players)if(!q.sent&&q.t!==p.t&&q.x*s<-36&&Math.abs(q.z)<20.16){q.x=-s*35.5;q.vx=q.vz=0}}
if(r.label==='FALTA'&&r.x*s>18){let gx=s*52.5-r.x,gz=-r.z,len=Math.hypot(gx,gz)||1,ux=gx/len,uz=gz/len;let wall=players.filter(q=>!q.sent&&q.t!==p.t&&q.role!=='GOL').sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,4);wall.forEach((q,i)=>{let offset=(i-(wall.length-1)/2)*.78;q.x=clamp(r.x+ux*9.3-uz*offset,-51,51);q.z=clamp(r.z+uz*9.3+ux*offset,-33,33)})}
let radius=r.label==='LATERAL'?2:r.label==='TIRO DE META'?0:9.15;for(let q of players){if(q.sent||q.t===p.t||!radius||Math.hypot(q.x-r.x,q.z-r.z)>=radius)continue;let angle=Math.atan2(q.z-r.z,q.x-r.x),best=null,score=Infinity;for(let i=0;i<24;i++){let a=angle+i*Math.PI/12,x=r.x+Math.cos(a)*(radius+.1),z=r.z+Math.sin(a)*(radius+.1);if(Math.abs(x)>51.9||Math.abs(z)>33.8)continue;let cost=Math.hypot(x-q.x,z-q.z)+players.reduce((n,k)=>n+(k!==q&&!k.sent&&Math.hypot(k.x-x,k.z-z)<.9?5:0),0);if(cost<score){best={x,z};score=cost}}if(best)Object.assign(q,best)}
p.cd=0;announce(restartHint(deadBall),3)}
function releaseDeadBall(p){if(deadBall?.id===p.id)deadBall=null}
function tickDeadBall(){if(!deadBall)return false;let d=deadBall,p=byId(d.id);if(!p||p.sent||ball.owner!==p.id){deadBall=null;return false}ball.x=d.x;ball.z=d.z;ball.y=d.label==='LATERAL'?1.87:.22;ball.vx=ball.vz=ball.vy=0;if(d.label==='LATERAL')p.pose={type:'throwready',start:simTime-.25,duration:1};if(simTime>=d.until&&!humanTeam(p.t)){if(d.label==='ESCANTEIO')pass(p,false,true);else if(d.label==='FALTA'&&dist(p,{x:side(p.t)*52,z:0})<30)shoot(p,.72,'r');else pass(p);return !!deadBall}if(simTime>=messageUntil)announce(restartHint(d),2.8);return true}

// World-space save path, shared by Canvas, WebGL and replay snapshots.
function keeperMotion(p){
 const a=p.pose;
 if(!a||p.role!=='GOL'||!['dive','keeperlow','keeperhigh','keeperparry'].includes(a.type))return null;
 const t=(simTime-a.start)/a.duration;
 if(!(t>=0&&t<1))return null;
 const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
 const front=side(p.t),dir=Math.sign(Number.isFinite(a.dir)?a.dir:0);
 const h=Number.isFinite(a.h)?clamp(a.h,.22,2.6):1.25;
 const diving=a.type==='dive'||a.diving===true;
 const stretch=a.contact?1-smooth((t-.14)/.78):Math.sin(Math.PI*t);
 const bend=diving?1.13:0;
 const tilt=dir*bend*stretch*(1-.45*clamp(h-1,0,1));
 const lift=Math.max(0,h-1.55)*.73+(diving?.24:0);
 const hip=.89+stretch*(lift-(diving?.34:0)-Math.max(0,1-h)*.45);
 const held=ball.owner===p.id&&a.contact===true&&a.type!=='keeperparry';
 const liftHand=clamp(h,.35,2.4);
 const handX=held?ball.x:p.x+front*(.13+.37*stretch);
 const handY=held?ball.y:1.02+(liftHand-1.02)*stretch;
 const handZ=held?ball.z:p.z+dir*(diving?1.42:.28)*stretch;
 // Shift the torso into the reach instead of stretching the forearms across the net.
 const ox=held?clamp((handX-p.x)-front*.44,-1.65,1.65)*(1-smooth((t-.63)/.30)):0;
 const oz=held?clamp((handZ-p.z)-Math.sin(tilt)*.84,-1.65,1.65)*(1-smooth((t-.63)/.30)):0;
 const grip=held?1-smooth((t-.69)/.24):stretch;
 return {front,tilt,hip,stretch,dir,h,held,handX,handY,handZ,ox,oz,grip};
}
function keeperHand(p,m,sign){
 const spread=.34-.16*m.grip;
 return [m.handX,m.handY,m.handZ+sign*spread];

}
function keeperGrip(p,tx,tz){
 const a=p.pose,t=clamp((simTime-a.start)/a.duration,0,1);
 const fold=1-Math.pow(1-clamp(t/.6,0,1),2),drop=clamp((t-.69)/.31,0,1);
 const mix=drop*drop*(3-2*drop),front=side(p.t);
 const x=p.x+a.dx*(1-fold)+front*.42*fold,z=p.z+a.dz*(1-fold);
 const y=a.h*(1-fold)+1.12*fold;
 return {x:clamp(x+(tx-x)*mix,-52.5,52.5),z:z+(tz-z)*mix,y:y+(.22-y)*mix};
}
