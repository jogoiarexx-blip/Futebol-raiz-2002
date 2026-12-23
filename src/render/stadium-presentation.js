'use strict';
// Stadium variants are presentation-only and deterministic for online matches.
const stadiumVariants=['Municipal','Arena das Bandeiras','Caldeirão Nacional','Parque das Arquibancadas','Arena do Brasil'];
function stadiumStyle(){return settings.home===valeClubId?4:((settings.home%5)+5)%5}
function stadiumName(){return settings.home===valeClubId?'Arena Alviverde':stadiumVariants[stadiumStyle()]}
function replayCamera(){if(phase!=='replay'||!goalReplay.goal)return null;let g=goalReplay.goal,age=goalReplay.clock;return {x:clamp(g.x*.62+ball.x*.18,-39,39),z:clamp(ball.z*.32,-12,12),height:age<2?19:14,depth:age<2?34:27,fov:43}}
const awardScene={title:'',clock:0,group:null,stage:null,players:null};
function openAward(title){if(phase!=='finished'||!title)return;awardScene.title=title;awardScene.clock=0;phase='ceremony';$('screen').style.display='none';$('hud').style.display='none';let el=$('awardOverlay');el.hidden=false;$('awardTitle').textContent=title;$('awardClub').textContent=club(0)[0];$('awardClose').onclick=closeAward}
function closeAward(){if(phase!=='ceremony')return;phase='finished';$('awardOverlay').hidden=true;$('screen').style.display='flex';$('hud').style.display='block';awardScene.clock=0}
function awardRoster(){return players.filter(p=>p.t===0&&!p.sent).slice(0,11)}
function awardLayout(){let roster=awardRoster();return roster.map((p,i)=>({...p,x:(i-(roster.length-1)/2)*.95,z:i===Math.floor(roster.length/2)?1.25:0,fx:0,fz:1,vx:0,vz:0,anim:0,pose:{type:'celebrate',start:0,duration:4},sent:false}))}
function buildAward(T,scene){let group=new T.Group(),cup=new T.Group(),gold=new T.MeshLambertMaterial({color:0xd9ae38,emissive:0x382300}),dark=new T.MeshLambertMaterial({color:0x242b2f}),stage=new T.Mesh(new T.BoxGeometry(12,.22,3.8),dark);stage.position.y=-.11;group.add(stage,cup);function part(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);cup.add(o);return o}part(new T.CylinderGeometry(.24,.32,.14,12),dark,0,.08,0);part(new T.CylinderGeometry(.09,.13,.26,10),gold,0,.25,0);part(new T.CylinderGeometry(.32,.13,.45,14),gold,0,.59,0);for(let s of [-1,1]){let h=part(new T.TorusGeometry(.19,.035,6,12,Math.PI*1.7),gold,s*.28,.6,0);h.rotation.z=s*Math.PI*.2}group.visible=false;scene.add(group);return {group,cup}}
function drawAwardThree(v,dt){if(!v.award)return false;awardScene.clock=Math.min(10,awardScene.clock+dt);let live={players,ball,simTime,selected};try{players=awardLayout();ball={x:0,y:-5,z:0,vx:0,vz:0};simTime=awardScene.clock%4;selected=-1;v.award.group.visible=true;v.award.cup.position.set(0,1.25+Math.min(1,awardScene.clock/1.8)*.95,1.65);v.award.cup.rotation.y=Math.sin(awardScene.clock*.8)*.25;v.camera.position.set(Math.sin(awardScene.clock*.25)*2,3.8,12);v.camera.fov=45;v.camera.updateProjectionMatrix();v.camera.lookAt(0,1.35,0);v.actors.update(dt);v.renderer.render(v.scene,v.camera);return true}finally{players=live.players;ball=live.ball;simTime=live.simTime;selected=live.selected;v.award.group.visible=false}}
function drawAwardCanvas(dt){awardScene.clock=Math.min(10,awardScene.clock+dt);let live={players,ball,simTime,selected,camX,camZ};try{players=awardLayout();ball={x:0,y:-5,z:0,vx:0,vz:0};simTime=awardScene.clock%4;selected=-1;camX=camZ=0;setupCamera(dt);stadium();for(let p of players)drawPlayer(p);let x=W/2,y=H*.38-Math.min(1,awardScene.clock/1.8)*H*.09;ctx.fillStyle='#d9ae38';ctx.fillRect(x-3,y,6,22);ctx.fillRect(x-15,y+20,30,7);ctx.beginPath();ctx.moveTo(x-23,y-25);ctx.lineTo(x+23,y-25);ctx.quadraticCurveTo(x+18,y,x,y+4);ctx.quadraticCurveTo(x-18,y,x-23,y-25);ctx.fill()}finally{players=live.players;ball=live.ball;simTime=live.simTime;selected=live.selected;camX=live.camX;camZ=live.camZ}}

const raizMowingBands=[10,14,12,16,18];
const raizGrassPalettes=[
 ['#419650','#358348'],['#338458','#28734b'],['#748c43','#657e39'],
 ['#368a50','#2d7c46'],['#327f5a','#276d4e'],['#647f45','#59733c']
];
function raizGrassColors(weather,night){return raizGrassPalettes[weather+(night?3:0)]}
