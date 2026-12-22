'use strict';
// Original arcade football tuning inspired by classic PS1 controls, not extracted game code.
const classic={buffer:[null,null],switchAt:[-99,-99],aim:[null,null]};
function resetClassic(){resetArcade();classic.buffer=[null,null];classic.switchAt=[-99,-99];classic.aim=[null,null];}
function classicMode(){return settings.gameplay!==0}
const classicProfiles=[{accel:10.5,brake:14,turn:6.8,face:13,control:20,charge:.85,run:8.9,jog:6.2},{accel:19,brake:25,turn:15,face:25,control:29,charge:.62,run:9.1,jog:6.8}];function classicTune(){return classicProfiles[classicMode()?1:0]}
function controlledTeam(t){return humanTeam(t)}
function teamSelection(t){return t===0?selected:second.id}
function intendedReceiver(p){return ball.owner===-1&&ball.last===p.t&&ball.receiver===p.id&&ball.y<2.8}
function classicSwitch(t,manual=true){let owner=byId(ball.owner);if(owner?.t===t&&!owner.sent){selectHuman(owner);return}let current=teamSelection(t),receiver=byId(ball.receiver);if(receiver&&!receiver.sent&&receiver.t===t&&ball.owner===-1){selectHuman(receiver);classic.switchAt[t]=simTime;return}let list=players.filter(p=>p.t===t&&!p.sent&&p.role!=='GOL').map(p=>({p,c:owner?dist(p,owner):interceptTime(p)*7})).sort((a,b)=>a.c-b.c||a.p.id-b.p.id);if(!list.length)return;let pick=list[0];if(manual&&list.length>1){let i=list.findIndex(a=>a.p.id===current);if(i>=0&&list[i].c-list[0].c<9)pick=list[(i+1)%list.length].c-list[0].c<9?list[(i+1)%list.length]:list[0]}selectHuman(pick.p);classic.switchAt[t]=simTime}
function classicAutoSwitch(){if(!classicMode()||penalty||deadBall||ball.owner!==-1)return;if(cooperative()){ensureCoop();let r=byId(ball.receiver);if(r&&r.t===0&&!r.sent)coopSelect(r);return}for(let t=0;t<2;t++){if(!controlledTeam(t)||simTime-classic.switchAt[t]<.85)continue;let current=byId(teamSelection(t)),rec=byId(ball.receiver);if(rec&&rec.t===t&&!rec.sent){if(current!==rec){selectHuman(rec);classic.switchAt[t]=simTime}continue}if(ball.receiver!=null&&ball.last!==t)continue;if((t===0?charge:second.charge)||current&&!current.sent&&current.pose?.type==='slide'&&simTime<current.pose.start+current.pose.duration)continue;let input=t===0?moveDir():[second.dx,second.dz];if(current&&!current.sent&&Math.hypot(...input)>.35&&simTime-classic.switchAt[t]<1.6)continue;let id=chooseChaser(t),next=byId(id);if(next&&(!current||current.sent||interceptTime(current)>interceptTime(next)+.70)){selectHuman(next);classic.switchAt[t]=simTime}}}
function receiveTarget(p){let speed=(classicTune().run*.91)*(p.rating?.speed!=null?.70+p.rating.speed/250:1),best=null,cost=Infinity;for(let t of [.10,.24,.42,.64,.90,1.18,1.48]){let pt=aiPredict(t);if(pt.y>1.12||Math.abs(pt.x)>51.9||Math.abs(pt.z)>33.5)continue;let d=dist(p,pt),travel=Math.max(0,d-.65)/Math.max(4,speed);if(travel<=t+.045)return pt;let c=travel-t;if(c<cost){best=pt;cost=c}}return best||predictBall(.20)}
function classicAssist(p,x,z,run,pressure){if(!classicMode()||deadBall||penalty)return [x,z,run];let d=Math.hypot(x,z),target=null,owner=byId(ball.owner);if(p.role==='GOL'&&d<.17&&arcade.rushUntil[p.t]>simTime){target=keeperRushTarget(p);if(target)run=true}if(!target&&pressure&&owner&&owner.t!==p.t){target=owner;run=true;if(dist(p,owner)<1.65&&p.cd<=0)tackle(p,false)}else if(!target&&intendedReceiver(p)){let pt=receiveTarget(p),rx=pt.x-p.x,rz=pt.z-p.z,m=Math.hypot(rx,rz);if(d<.17){target=pt;run=m>3.5&&p.stamina>8}else if(m>.5&&(x*rx+z*rz)/(d*m)>.65){let blend=.24;return [x*(1-blend)+rx/m*d*blend,z*(1-blend)+rz/m*d*blend,run]}}if(target){let dx=target.x-p.x,dz=target.z-p.z,m=Math.max(1,Math.hypot(dx,dz));return [dx/m,dz/m,run]}return [x,z,run]}
// Identify an easy ground reception without making wild passes or aerial balls magnetic.
function arcadeGroundTouch(p){return classicMode()&&controlledTeam(p.t)&&p.role!=='GOL'&&intendedReceiver(p)&&ball.y<=.55&&Math.abs(ball.vy||0)<2.3}
function clearClassicBuffer(){classic.buffer[0]=classic.buffer[1]=null}
function bufferClassic(p,a,power=.54){
 if(!classicMode()||!p||!intendedReceiver(p)||!['j','i','l','k','r','f'].includes(a))return false;
 const quick=a==='j'&&arcadeGroundTouch(p),range=quick?22:16;
 if(dist(p,ball)>range)return false;
 classic.buffer[p.t]={id:p.id,kicker:ball.kicker,a,power,until:simTime+(quick?.82:.55),aim:humanDirection(p)};
 return true;
}
// Only the intended receiver of this specific delivery can use the stored command.
function takeClassicBuffer(p,incoming){
 const b=classic.buffer[p.t];clearClassicBuffer();
 return incoming&&classicMode()&&controlledTeam(p.t)&&b?.id===p.id&&b.kicker===ball.kicker&&b.until>=simTime?b:null;
}
function flushClassic(p,b){
 if(!b)return false;
 classic.aim[p.t]=b.aim;
 try{if(['k','r','f'].includes(b.a))shoot(p,b.power,b.a);else pass(p,b.a==='i',b.a==='l')}finally{classic.aim[p.t]=null}
 return ball.owner!==p.id;
}
function classicPassSpeed(d,through,cross){if(!classicMode()||cross)return clamp(d*.69+9,12,through?29:25);let drag=weatherPhysics().ground,flight=clamp(d/(through?24:27),.20,1.35);return clamp(d*drag/(1-Math.exp(-drag*flight))+1.8,15,through?37:35)}
function classicInputField(e){let t=e.target;return !!t&&(t.isContentEditable||['INPUT','TEXTAREA','SELECT','BUTTON'].includes(t.tagName))}
