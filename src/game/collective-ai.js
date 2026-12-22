'use strict';
// Team planning at 4 Hz, steering at 60 Hz. Deterministic and shared by the host.
const collectiveProfiles=[
 {name:'Posse de bola',width:1.04,depth:0,press:1,vertical:.15,mark:'zona'},
 {name:'Contra-ataque',width:1.08,depth:-3,press:.88,vertical:.8,mark:'zona'},
 {name:'Pressão alta',width:.93,depth:4,press:1.35,vertical:.45,mark:'individual'},
 {name:'Jogo pelas pontas',width:1.19,depth:1,press:1,vertical:.5,mark:'zona'},
 {name:'Bloco compacto',width:.84,depth:-6,press:.85,vertical:.3,mark:'individual'}];
const collective={next:0,lastOwner:-1,transition:[0,0],teams:[null,null],targets:new Map(),subs:[[],[]],nextSub:[0,0],subCount:[0,0]};
const valeTacticalProfile={name:'Pressão coordenada e transição rápida',width:.94,depth:1,press:1.15,vertical:.76,mark:'zona'};
function teamProfile(t){let c=t?settings.away:settings.home;if(c===valeClubId)return valeTacticalProfile;return collectiveProfiles[((c*7+3)%collectiveProfiles.length+collectiveProfiles.length)%collectiveProfiles.length]}
function resetCollective(){collective.next=0;collective.lastOwner=-1;collective.transition=[0,0];collective.teams=[null,null];collective.targets.clear();collective.subs=[[],[]];collective.nextSub=[0,0];collective.subCount=[0,0]}
function isHumanAthlete(p){return p.id===selected||secondHuman()&&p.id===second.id}
function cpuTeam(t){return !humanTeam(t)&&mode!=='training'}
function collectivePlan(t,owner){let s=side(t),profile=teamProfile(t),manual=tacticalShape(t),minute=(half-1)*45+elapsed/(settings.minutes*30)*45,diff=score[t]-score[1-t],cpu=cpuTeam(t),late=minute>=65,attack=cpu&&late&&diff<0,hold=cpu&&late&&diff>0,poss=owner?.t===t;
 let vertical=cpu?profile.vertical:.38,depth=manual.shift+(cpu?profile.depth:0)+(attack?8:hold?-7:0),width=manual.width*(cpu?profile.width:1),press=manual.press*(cpu?profile.press:1)*(attack?1.25:hold?.8:1),counter=poss&&collective.transition[t]>simTime;
 let defenders=players.filter(p=>p.t===t&&!p.sent&&p.role!=='GOL'&&p.bx<-23),line=clamp(-31+ball.x*s*.32+depth*.65,-45,-13);
 // Step together only when the carrier is far away; never chase blindly behind the line.
 let trap=!!(cpu&&settings.difficulty>=2&&!poss&&owner&&owner.x*s>2&&owner.vx*s>-.8&&defenders.length>=3&&!hold);
 if(trap)line=clamp(line+3,-43,-12);
 let mark=cpu?profile.mark:'zona',a={name:profile.name,depth,width,press,vertical,counter,line,trap,mark,attack,hold};collective.teams[t]=a;
 let lineOff=GameForgeFootball.secondDefender(players,t,s);
 let enemies=players.filter(p=>p.t!==t&&!p.sent&&p.role!=='GOL'&&p.id!==owner?.id),used=new Set(),assigned=[];let danger=!!(owner&&owner.t!==t&&owner.x*s<-19);
 // Use the spare midfielder to protect a pass into the middle rather than doubling the carrier.
 let presser=danger?chooseChaser(t):null,screen=danger?players.filter(p=>p.t===t&&!p.sent&&!isHumanAthlete(p)&&p.id!==presser&&p.bx>=-23&&p.bx<3)
  .sort((a,b)=>dist(a,{x:owner.x-s*7,z:owner.z*.45})-dist(b,{x:owner.x-s*7,z:owner.z*.45})||a.id-b.id)[0]:null;
 for(let p of players){if(p.t!==t||p.sent||p.role==='GOL')continue;let bx=p.bx,bz=p.bz*s,x=clamp(bx+ball.x*s*.31+(poss?5:-3)+depth,-46,46),z=clamp(bz*width+ball.z*.16,-31,31);
 if(!poss&&bx<-23){x=Math.min(line+(bx+32)*.18,ball.x*s-3);if(mark==='individual'||danger){let best=null,bd=Infinity;for(let e of enemies){if(used.has(e.id)||e.x*s>12)continue;let d=(e.x-s*x)**2+(e.z-z)**2,cost=d+(danger?Math.abs(e.z)*4+Math.max(0,e.x*s+28)*2:0);if(cost<bd&&d<400){bd=cost;best=e}}if(best){used.add(best.id);x=clamp(best.x*s-2.2,line-(danger?9:5),line+3);z=z*(danger?.18:.40)+best.z*(danger?.82:.60)}}else z=clamp(z,bz-9,bz+9)}
 if(danger&&bx>=-23&&bx<3&&!isHumanAthlete(p)){let zone=bz>=0?1:-1;x=clamp(owner.x*s-6,-42,-17);z=clamp(owner.z*.35+zone*(6+Math.abs(bz)*.25),-27,27);if(p===screen){x=clamp(owner.x*s-7,-45,-21);z=clamp(owner.z*.45,-13,13)}}
 if(poss&&owner&&p.id!==owner.id){if(bx>=3){let ahead=counter?9+vertical*6:4+vertical*5;x+=ahead;x=Math.min(x,Math.max(owner.x*s,lineOff)-.8);if(Math.abs(bz)>12)z=clamp(z*1.12,-30,30)}else if(bx>-23){let band=bz>=0?1:-1;x=clamp(owner.x*s-6-Math.abs(bx)*.18,-43,43);z=clamp(owner.z+band*(8+Math.abs(bz)*.22),-30,30)}}
 // Stagger support runs; preserve existing offside cap.
 if(poss&&owner&&p.id!==owner.id&&bx>-23){let gap=Math.hypot(s*x-owner.x,z-owner.z);if(gap<6)z=clamp(owner.z+(bz>=0?1:-1)*7,-30,30);if(bx>=3&&Math.abs(bz)<12)z=clamp(z+(p.id%3-1)*2.2,-28,28)}
 // Seek an open passing lane around the planned position; bounded work at 4 Hz.
 if(poss&&owner&&p.id!==owner.id&&bx>-23&&!isHumanAthlete(p)){let bestZ=z,best=Infinity;for(let shift of [0,-4,4,-8,8]){let zz=clamp(z+shift,-30,30),xx=s*clamp(x,-48,48),risk=GameForgeSports.segmentRisk(owner,{x:xx,z:zz},enemies),space=Infinity;for(let e of enemies)space=Math.min(space,Math.hypot(e.x-xx,e.z-zz));let cost=risk*3+Math.max(0,3.5-space)*.65+Math.abs(shift)*.12;if(cost<best){best=cost;bestZ=zz}}z=bestZ}
 if(poss&&cooperative()&&t===0&&!isHumanAthlete(p)){let partner=byId(second.id);if(partner&&Math.hypot(s*x-partner.x,z-partner.z)<5)z=clamp(z+(z>=partner.z?5:-5),-31,31)}if(counter&&bx>=3&&p.id!==owner.id){z=clamp(z*.7+(bz*1.15+owner.z*.12)*.3,-30,30)}if(!poss&&!isHumanAthlete(p)){for(let q of assigned){if(Math.hypot(s*x-q.x,z-q.z)<3.2)z=clamp(z+(z>=q.z?3.2:-3.2),-31,31)}assigned.push({x:s*x,z})}if(poss&&owner&&bx>=3&&p.id!==owner.id)x=Math.min(x,Math.max(owner.x*s,lineOff)-.8);collective.targets.set(p.id,{x:s*clamp(x,-48,48),z:clamp(z,-31,31)})}
 return a}
function updateCollective(){let owner=byId(ball.owner);if(owner&&owner.t!==collective.lastOwner){if(collective.lastOwner>=0)collective.transition[owner.t]=simTime+4;collective.lastOwner=owner.t;collective.next=0}if(simTime<collective.next)return;collective.next=simTime+.25;collective.targets.clear();for(let t=0;t<2;t++)collectivePlan(t,owner)}
function collectiveTarget(p,dt,owner,speed){let target=collective.targets.get(p.id),a=collective.teams[p.t];if(!target||!a)return false;let scale=a.counter&&p.bx>=3?1.12:a.trap&&p.bx<-23?1.05:.88,dx=target.x-p.x,dz=target.z-p.z,v=GameForgeFootball.arrival(dx,dz);move(p,v.x,v.z,speed*scale,dt);return true}
function collectivePassBonus(p,q,manual,through){if(manual||isHumanAthlete(p))return 0;let a=collective.teams[p.t];if(!a)return 0;let forward=(q.x-p.x)*side(p.t);return clamp(forward*.025,-.7,.9)*(a.counter?2:a.vertical)+ (a.name==='Posse de bola'&&!through?Math.max(0,1-dist(p,q)/22)*.65:0)}
function cpuSubstitute(){for(let t=0;t<2;t++){if(!cpuTeam(t)||collective.subCount[t]>=3||simTime<collective.nextSub[t])continue;let minute=(half-1)*45+elapsed/(settings.minutes*30)*45;if(minute<55)continue;collective.nextSub[t]=simTime+12;let c=t?settings.away:settings.home,r=roster(c),used=new Set([...plan(c).xi,...collective.subs[t]]);let candidates=players.filter(p=>p.t===t&&!p.sent&&p.role!=='GOL'&&p.id!==ball.owner&&p.id!==restart?.id).sort((a,b)=>(a.stamina-(injuryActive(a)?45:0))-(b.stamina-(injuryActive(b)?45:0)));let p=candidates[0];if(!p||(!injuryActive(p)&&p.stamina>68&&minute<76))continue;let role=p.rating?.role,bench=r.filter(a=>!used.has(a.id)&&a.role===role).sort((a,b)=>(b.speed+b.pass+b.shot+b.def)-(a.speed+a.pass+a.shot+a.def));if(!bench.length)continue;let old=p.name;applyAthlete(p,bench[0]);p.cd=.25;p.pose=null;p.feintUntil=p.shieldUntil=p.diveUntil=0;p.vx=p.vz=0;collective.subs[t].push(bench[0].id);collective.subCount[t]++;announce('SUBSTITUIÇÃO • '+club(t)[1]+' • '+old+' → '+p.name,2);sayFootball('substitution','Sai '+old+'. Entra '+p.name+'.',2);}}
