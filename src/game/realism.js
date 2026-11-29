'use strict';
// Match-only fatigue, contact injuries and weather; no persistent injury changes to career saves.
const weatherNames=['Seco','Chuva','Gramado pesado'];let advantage=null;
function matchWeather(){return [0,1,2].includes(settings.weather)?settings.weather:0}
const weatherProfiles=[{ground:.8,bounce:.38,skid:.91,traction:1},{ground:.58,bounce:.29,skid:.96,traction:.94},{ground:1.15,bounce:.23,skid:.84,traction:.88}];function weatherPhysics(){return weatherProfiles[matchWeather()]}
function resetRealism(){advantage=null;for(let p of players){p.wear=0;p.injuryUntil=0;p.injuryCount=0}}
function injuryActive(p){return (p.injuryUntil||0)>simTime}
function playerCondition(p){return Math.max(0,100-(p.wear||0))}
function conditionSpeed(p){return weatherPhysics().traction*(.84+playerCondition(p)*.0016)*(injuryActive(p)?.66:1)*careerReadiness(p)}
function tickCondition(dt){for(let p of players){if(p.sent)continue;let intensity=clamp((p.vx*p.vx+p.vz*p.vz)/70,0,1.4);p.wear=clamp((p.wear||0)+dt*(.018+.045*intensity+(matchWeather()===2?.018:0)),0,55)}}
function contactInjury(q,slide,fromBack){if(!slide||injuryActive(q)||q.injuryCount>=2)return false;let risk=.075+(fromBack?.09:0)+(100-(q.stamina||0))*.001+(q.wear||0)*.001;if(rnd()>=risk)return false;q.injuryUntil=simTime+18;q.injuryCount=(q.injuryCount||0)+1;q.stamina=Math.max(0,q.stamina-14);return true}
function grantAdvantage(t,x,z){let s=side(t);if(ball.owner<0||byId(ball.owner)?.t!==t||x*s< -12||x*s>36&&Math.abs(z)<20.16)return false;let owner=byId(ball.owner);if(!owner||injuryActive(owner))return false;advantage={t,x,z,until:simTime+2.2};announce('VANTAGEM',1.5);return true}
function tickAdvantage(){let a=advantage;if(!a)return false;if(simTime>=a.until){advantage=null;return false}let p=byId(ball.owner);if(p&&p.t!==a.t||ball.owner<0&&ball.last!==a.t){advantage=null;setupRestart(a.t,'FALTA',a.x,a.z);return true}return false}
function updateWeatherVisual(){let el=$('weatherLayer');if(el){el.hidden=matchWeather()===0||!['play','restart','replay','intro'].includes(phase);el.className=matchWeather()===2?'heavy':'rain'}}
function playerStyle(p){let r=p.rating||{};if(p.role==='GOL')return 'Goleiro';let speed=r.speed??70,pass=r.pass??70,shot=r.shot??70,def=r.def??70,m=Math.max(speed,pass,shot,def);return m===speed?'Velocista':m===pass?'Armador':m===shot?'Finalizador':'Marcador'}
function freeKickSkill(p){return (p.rating?.shot??70)*.65+(p.rating?.pass??70)*.35}
function bestFreeKick(t,point){return players.filter(p=>!p.sent&&p.t===t&&p.role!=='GOL').sort((a,b)=>(freeKickSkill(b)-dist(b,point)*.12)-(freeKickSkill(a)-dist(a,point)*.12))[0]}
