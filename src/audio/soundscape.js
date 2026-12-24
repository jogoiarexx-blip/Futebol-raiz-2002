'use strict';
// Original synthetic stadium sound; no samples, music or external service required.
const soundMix={master:0.75,crowd:0.55,effects:0.7,voice:0.8,narration:true,captions:true,frequency:1,chants:true,voiceURI:'',voiceStyle:1,analyst:true,analystURI:''};
const soundscape={ctx:null,master:null,crowd:null,fx:null,noise:null,filter:null,energy:0,boost:0,nextBeat:0,clock:0,failed:false,voices:0,beat:0,chant:null,preview:0,reaction:0,side:-1};
function loadSoundMix(){let m=read('raiz2002_audio_v1',{});for(let k of ['master','crowd','effects','voice'])if(Number.isFinite(m[k]))soundMix[k]=clamp(m[k],0,1);if(typeof m.narration==='boolean')soundMix.narration=m.narration;for(let k of ['captions','chants'])if(typeof m[k]==='boolean')soundMix[k]=m[k];if([0,1,2].includes(m.frequency))soundMix.frequency=m.frequency;if(typeof m.analyst==='boolean')soundMix.analyst=m.analyst;if(typeof m.analystURI==='string')soundMix.analystURI=m.analystURI.slice(0,200);if(typeof m.voiceURI==='string')soundMix.voiceURI=m.voiceURI.slice(0,200);if([0,1,2].includes(m.voiceStyle))soundMix.voiceStyle=m.voiceStyle;if(typeof m.enabled==='boolean')settings.sound=m.enabled}
function saveSoundMix(){write('raiz2002_audio_v1',{...soundMix,enabled:settings.sound})}
function audioUnlock(){if(!settings.sound||soundscape.failed||typeof window==='undefined')return;try{
 let A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 if(!soundscape.ctx){let c=new A(),master=c.createGain(),crowd=c.createGain(),fx=c.createGain(),chant=c.createGain(),filter=c.createBiquadFilter();master.gain.value=0;crowd.gain.value=0;fx.gain.value=0;master.connect(c.destination);crowd.connect(master);fx.connect(master);chant.gain.value=0;chant.connect(master);
 let b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),a=b.getChannelData(0),n=0,v=9173;for(let i=0;i<a.length;i++){v=(Math.imul(v,1664525)+1013904223)>>>0;n=n*.91+(v/2147483648-1)*.09;a[i]=n*2.7}
 let noise=c.createBufferSource();noise.buffer=b;noise.loop=true;filter.type='bandpass';filter.frequency.value=720;filter.Q.value=.55;noise.connect(filter).connect(crowd);noise.start();Object.assign(soundscape,{ctx:c,master,crowd,fx,chant,noise,filter});}
 if(soundscape.ctx.state==='suspended'){let p=soundscape.ctx.resume();if(p?.catch)p.catch(()=>{})}
 }catch(e){soundscape.failed=true}
}
function gainTo(node,value,seconds=.08){let c=soundscape.ctx;if(!node||!c)return;node.gain.setTargetAtTime(value,c.currentTime,seconds)}
function soundTone(hz,end,len,volume,type='sine',bus='fx'){let s=soundscape,c=s.ctx;if(!c||c.state!=='running'||!settings.sound||soundMix.master===0||(bus==='fx'?soundMix.effects===0:soundMix.crowd===0)||s.voices>=16)return;try{let o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(Math.max(25,end),t+len);g.gain.setValueAtTime(Math.max(.001,volume),t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(s[bus]);s.voices++;o.onended=()=>{s.voices=Math.max(0,s.voices-1);o.disconnect();g.disconnect()};o.start(t);o.stop(t+len+.01)}catch{}}
function noiseHit(len,volume,frequency,bus='fx'){let s=soundscape,c=s.ctx;if(!c||c.state!=='running'||!settings.sound||!soundMix.master||!(bus==='fx'?soundMix.effects:soundMix.crowd)||s.voices>=16)return;try{let n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;n.buffer=s.noise.buffer;f.type='lowpass';f.frequency.value=frequency;g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+len);n.connect(f).connect(g).connect(s[bus]);s.voices++;n.onended=()=>{s.voices=Math.max(0,s.voices-1);n.disconnect();f.disconnect();g.disconnect()};n.start(t);n.stop(t+len)}catch{}}
// Presentation-only. No timers or draws from the match random generator.
function resetStands(){
 Object.assign(soundscape,{boost:0,reaction:0,side:-1,preview:0,energy:0,beat:0,nextBeat:0,clock:0});
}
function crowdGoal(team){
 if(!settings.sound)return;
 const s=soundscape;
 s.side=team;s.reaction=4;s.boost=team===0?1:.56;
 s.beat=0;s.nextBeat=s.clock;
}
function previewStands(){
 if(!settings.sound)return;
 audioUnlock();resetStands();soundscape.preview=4;crowdGoal(0);
}
function penaltyAudio(team,result){
 fieldSound('kick',25);
 if(result==='GOL'){fieldSound('goal');crowdGoal(team)}
 else if(result==='DEFENDEU'){fieldSound('save');crowdGoal(1-team)}
 else if(settings.sound)soundscape.boost=.35;
}
function fieldSound(type,speed=15){if(!settings.sound)return;audioUnlock();if(type==='kick'){const force=clamp(speed/30,.16,1);
 soundTone(165-52*force,46,.07+.08*force,.065+.14*force,'triangle');
 noiseHit(.04+.06*force,.06+.17*force,900+900*force)}else if(type==='whistle')soundTone(1620,1210,.25,.11,'sine');else if(type==='post'){soundscape.boost=Math.max(.75,soundscape.boost);soundTone(630,360,.23,.18,'triangle');soundTone(1180,790,.12,.06)}else if(type==='goal'){soundscape.boost=1; soundTone(82,49,.36,.25,'triangle')}else if(type==='save'){soundTone(105,55,.17,.13,'triangle');noiseHit(.13,.13,850);soundscape.boost=Math.max(soundscape.boost,.55)}else if(type==='dribble')soundscape.boost=Math.max(soundscape.boost,.36);else if(type==='tackle'){noiseHit(.09,.11,600);soundscape.boost=Math.max(soundscape.boost,.22)}else if(type==='champion')soundscape.boost=1}
function derbyMatch(){return !!palmeirasDerby(settings.home,settings.away)||!!(settings.home!==settings.away&&stateCodes[settings.home]&&stateCodes[settings.home]===stateCodes[settings.away])}
function updateSoundscape(dt){let s=soundscape,c=s.ctx;if(!c)return;let preview=s.preview>0,active=settings.sound&&(preview||['play','restart','replay','intro','shootout','ceremony'].includes(phase)),celebration=settings.sound&&phase==='finished'&&s.boost>0,profile=settings.home%3,alviverde=settings.home===valeClubId,classic=!!palmeirasDerby(settings.home,settings.away),pressure=clamp((Math.abs(ball.x||0)-25)/26,0,1),late=half===2&&elapsed>settings.minutes*30*.7&&Math.abs(score[0]-score[1])<=1?.045:0,target=active?(.13+profile*.025+(derbyMatch()?.10:0)+(alviverde?.045:0)+(classic?.04:0)+pressure*.12+late+s.boost*.48):celebration?s.boost*.42:0;
 s.preview=s.preview<=dt+1e-8?0:s.preview-dt;s.reaction=Math.max(0,s.reaction-dt);
 if(!s.reaction)s.side=-1;
 if(active&&s.side===1)target*=.72;
 if(active&&phase==='shootout'&&!s.reaction)target*=.55;
 s.boost=Math.max(0,s.boost-dt*.25);s.energy+=(target-s.energy)*Math.min(1,dt*3);gainTo(s.master,settings.sound?soundMix.master:0);let duck=commentary.speaking?.55:1;gainTo(s.crowd,s.energy*soundMix.crowd*duck);gainTo(s.fx,soundMix.effects*(commentary.speaking?.82:1));gainTo(s.chant,(active||celebration)&&soundMix.chants?soundMix.crowd*duck:0);if(s.filter)s.filter.frequency.setTargetAtTime(680+s.energy*650,c.currentTime,.2);
 if(!active&&!celebration)return;
 s.clock+=dt;
 if(!soundMix.chants||!soundMix.crowd||s.clock<s.nextBeat)return;
 const beat=s.beat++%8,away=s.side===1;
 const tempo=classic?.45:derbyMatch()?.50:.59+profile*.045;
 s.nextBeat=s.clock+Math.max(.35,tempo-pressure*.07-s.boost*.08);
 const accented=(alviverde?0b01001101:[0b01010011,0b10010101,0b01101001][profile])&(1<<beat);
 const level=away?.42:s.side===0?1.28:1;
 if(beat%2===0||accented)soundTone(alviverde?84:74,45,.16,.085*level,'triangle','chant');
 if(accented){
  const base=(alviverde?110:[104,117,98][profile])*(beat>=4?1.125:1);
  soundTone(base,base*.97,.35,.028*level,'triangle','chant');
  soundTone(base*2.01,base*1.95,.28,.014*level,'sine','chant');
 }
 if(beat===2||beat===6||s.reaction>2)noiseHit(.095,.16*level,4200,'chant');
}
function stopStadiumSound(){resetStands();gainTo(soundscape.crowd,0);gainTo(soundscape.chant,0);cancelCommentary()}
