'use strict';
// Visual snapshots only. Never replay the match logic or update career results.
let raizReplayPct=-1;
function raizReplayProgress(value){let pct=Math.round(value*100);if(pct===raizReplayPct)return;raizReplayPct=pct;let bar=$('replayProgress')?.firstElementChild;if(bar)bar.style.transform='scaleX('+(pct/100)+')'}
const goalReplay={frames:[],clip:null,clock:0,tick:0,goal:null};
function clearReplay(){goalReplay.frames=[];goalReplay.clip=null;goalReplay.clock=0;goalReplay.tick=0;goalReplay.goal=null;let el=$('replayOverlay');if(el)el.hidden=true}
function snapshotReplay(){return {t:simTime,players:players.map(p=>({id:p.id,t:p.t,role:p.role,x:p.x,z:p.z,vx:p.vx,vz:p.vz,fx:p.fx,fz:p.fz,anim:p.anim,skin:p.skin,num:p.num,athlete:p.athlete,sent:p.sent,pose:p.pose?{...p.pose}:null})),ball:{...ball},selected}}
function recordReplay(force=false){if(!force&&++goalReplay.tick%4!==0)return;goalReplay.frames.push(snapshotReplay());if(goalReplay.frames.length>72)goalReplay.frames.shift()}
function beginGoalReplay(){recordReplay(true);goalReplay.goal={x:ball.x,y:ball.y,z:ball.z,t:simTime};if(goalReplay.frames.length<2)return;goalReplay.clip=goalReplay.frames.slice();goalReplay.frames=[];goalReplay.clock=0;let el=$('replayOverlay');if(el)el.hidden=false;let label=$('replayLabel');if(label)label.textContent=club(0)[1]+' '+score.join(' × ')+' '+club(1)[1]+' • 0,8×';raizReplayProgress(0)}
function stopGoalReplay(){goalReplay.clip=null;goalReplay.clock=0;goalReplay.frames=[];let el=$('replayOverlay');if(el)el.hidden=true}
function playGoalReplay(dt){let c=goalReplay.clip;if(!c)return false;if(phase!=='restart'){stopGoalReplay();return false}goalReplay.clock+=Math.max(0,dt);let time=c[0].t+goalReplay.clock*.8;raizReplayProgress(clamp((time-c[0].t)/Math.max(.001,c[c.length-1].t+.35-c[0].t),0,1));if(time>=c[c.length-1].t+.35){stopGoalReplay();return false}
 let i=0;while(i+1<c.length&&c[i+1].t<=time)i++;let a=c[i],b=c[Math.min(i+1,c.length-1)],k=clamp((time-a.t)/Math.max(.001,b.t-a.t),0,1),lerp=(x,y)=>x+(y-x)*k;
 let live={players,ball,selected,simTime,phase,camX,camZ,referee:{...referee}};
 try{players=a.players.map((p,j)=>{let q=b.players[j]||p;return {...p,x:lerp(p.x,q.x),z:lerp(p.z,q.z),anim:lerp(p.anim,q.anim)}});ball={...a.ball,x:lerp(a.ball.x,b.ball.x),y:lerp(a.ball.y,b.ball.y),z:lerp(a.ball.z,b.ball.z)};selected=-1;simTime=time;phase='replay';renderFrame(dt)}finally{players=live.players;ball=live.ball;selected=live.selected;simTime=live.simTime;phase=live.phase;camX=live.camX;camZ=live.camZ;Object.assign(referee,live.referee)}
 return true
}
