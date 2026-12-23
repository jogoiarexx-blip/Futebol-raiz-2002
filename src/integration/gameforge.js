'use strict';
// GameForge-facing browser adapter v1. This is an interface to the current runtime, not an independent engine.
const footballAdapter=Object.freeze({
 version:1,
 networking:Object.freeze({protocol:32,coreVersion:1,diagnostics(){return net.metrics?GameForgeP2P.quality(net.metrics,net.rtt):null},simulate(options){return GameForgeP2P.simulate(options)}}),
 capabilities:Object.freeze({fixedTickHz:60,modelFormat:'glTF 2.0 binary',runtime:'browser',standalone:false}),
 sports:Object.freeze({version:1,step(b,dt,weather=0){return GameForgeSports.stepFreeBall({...b},dt,GameForgeSports.profiles[weather]||GameForgeSports.profiles[0])},sample(options){return GameForgeSports.sample(options)},delivery(d,throwing=false){return GameForgeSports.loftedDelivery(d,throwing)}}),
 football:Object.freeze({version:1,fixtures:GameForgeFootball.fixtures,table:GameForgeFootball.blankTable,sort:GameForgeFootball.sortTable,addResult:GameForgeFootball.addResult,validXI:GameForgeFootball.validXI}),
 modelGLB(){return makeRaizPlayerGLB()},
 modelAnimations:Object.freeze(['Idle','Walk','Run','Kick','Header','DiveLeft','DiveRight','Catch','Celebrate','Shield','Slide','Feint','Pass','Receive','Volley','Bicycle','KeeperLow','KeeperHigh','KickLeft','PassLeft','ReceiveLeft','VolleyLeft','BicycleLeft','KeeperReady','KeeperShuffle','KeeperParry','ThrowReady','ThrowIn','Sprint','DribbleWalk','DribbleRun','StepOver','Elastic','Cutback','Tackle','Burst','StepOverLeft','ElasticLeft','CutbackLeft']),
 field:Object.freeze({length:105,width:68,goalWidth:7.32,goalHeight:2.44,tickRate:60}),
 read(){return {version:1,mode,phase,time:simTime,half,elapsed,score:[...score],selected,weather:matchWeather(),tactics:[...tactics],deadBall:deadBall?{...deadBall}:null,ball:{x:ball.x,y:ball.y,z:ball.z,vx:ball.vx,vy:ball.vy,vz:ball.vz,owner:ball.owner},players:players.map(p=>({id:p.id,team:p.t,x:p.x,z:p.z,vx:p.vx,vz:p.vz,fx:p.fx,fz:p.fz,role:p.role,pose:p.pose?{...p.pose}:null,stamina:p.stamina,condition:playerCondition(p),injured:injuryActive(p),style:playerStyle(p),sent:!!p.sent}))}},
 input(a){if(mode!=='friendly'&&mode!=='training'||phase!=='play'||!a||typeof a!=='object')return false;if(Number.isFinite(a.x)&&Number.isFinite(a.z)){let d=Math.max(1,Math.hypot(a.x,a.z));stick={x:a.x/d,z:a.z/d}}if(typeof a.run==='boolean'){if(a.run)keys.add('shift');else keys.delete('shift')}if(['j','i','l','q','e','h','t','b','u','g','n','v'].includes(a.action))queued.push(a.action);if(['k','r','f'].includes(a.action)){if(a.down===false)endShot(a.action);else beginShot(a.action)}return true}
});
if(typeof window!=='undefined')window.RaizFootball=footballAdapter;
