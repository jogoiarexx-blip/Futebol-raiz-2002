'use strict';
// Original synthetic stadium sound; no samples, music or external service required.
const soundMix={master:0.75,crowd:0.55,effects:0.7,voice:0.8,narration:true};
const soundscape={ctx:null,master:null,crowd:null,fx:null,noise:null,filter:null,energy:0,boost:0,nextBeat:0,clock:0,failed:false};
function loadSoundMix(){let m=read('raiz2002_audio_v1',{});for(let k of ['master','crowd','effects','voice'])if(Number.isFinite(m[k]))soundMix[k]=clamp(m[k],0,1);if(typeof m.narration==='boolean')soundMix.narration=m.narration;if(typeof m.enabled==='boolean')settings.sound=m.enabled}
function saveSoundMix(){write('raiz2002_audio_v1',{...soundMix,enabled:settings.sound})}
function audioUnlock(){if(!settings.sound||soundscape.failed||typeof window==='undefined')return;try{
 let A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 if(!soundscape.ctx){let c=new A(),master=c.createGain(),crowd=c.createGain(),fx=c.createGain(),filter=c.createBiquadFilter();master.gain.value=0;crowd.gain.value=0;fx.gain.value=0;master.connect(c.destination);crowd.connect(master);fx.connect(master);
 let b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),a=b.getChannelData(0),n=0,v=9173;for(let i=0;i<a.length;i++){v=(Math.imul(v,1664525)+1013904223)>>>0;n=n*.91+(v/2147483648-1)*.09;a[i]=n*2.7}
 let noise=c.createBufferSource();noise.buffer=b;noise.loop=true;filter.type='bandpass';filter.frequency.value=720;filter.Q.value=.55;noise.connect(filter).connect(crowd);noise.start();Object.assign(soundscape,{ctx:c,master,crowd,fx,noise,filter});}
 if(soundscape.ctx.state==='suspended'){let p=soundscape.ctx.resume();if(p?.catch)p.catch(()=>{})}
 }catch(e){soundscape.failed=true}
}
function gainTo(node,value,seconds=.08){let c=soundscape.ctx;if(!node||!c)return;node.gain.setTargetAtTime(value,c.currentTime,seconds)}
function soundTone(hz,end,len,volume,type='sine'){let s=soundscape,c=s.ctx;if(!c||c.state!=='running'||!settings.sound||soundMix.master===0||soundMix.effects===0)return;try{let o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(Math.max(25,end),t+len);g.gain.setValueAtTime(Math.max(.001,volume),t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(s.fx);o.start(t);o.stop(t+len+.01)}catch{}}
function fieldSound(type){if(!settings.sound)return;audioUnlock();if(type==='kick')soundTone(145,48,.13,.20,'triangle');else if(type==='whistle')soundTone(1620,1210,.25,.11,'sine');else if(type==='post'){soundTone(630,360,.23,.18,'triangle');soundTone(1180,790,.12,.06)}else if(type==='goal'){soundscape.boost=1; soundTone(82,49,.36,.25,'triangle')}else if(type==='save')soundTone(105,55,.17,.13,'triangle')}
function derbyMatch(){return settings.home!==settings.away&&stateCodes[settings.home]&&stateCodes[settings.home]===stateCodes[settings.away]}
function updateSoundscape(dt){let s=soundscape,c=s.ctx;if(!c)return;let active=settings.sound&&['play','restart','replay'].includes(phase),target=active?(.16+(derbyMatch()?.09:0)+(Math.abs(ball.x||0)>35?.09:0)+s.boost*.42):0;
 s.boost=Math.max(0,s.boost-dt*.25);s.energy+=(target-s.energy)*Math.min(1,dt*3);gainTo(s.master,settings.sound?soundMix.master:0);gainTo(s.crowd,s.energy*soundMix.crowd);gainTo(s.fx,soundMix.effects);if(s.filter)s.filter.frequency.setTargetAtTime(680+s.energy*650,c.currentTime,.2);
 s.clock+=dt;if(active&&soundMix.crowd>0&&s.clock>=s.nextBeat){s.nextBeat=s.clock+(derbyMatch()?.49:.76);if(soundMix.effects>0)soundTone(74,45,.15,.055*soundMix.crowd,'triangle')}
}
function stopStadiumSound(){soundscape.boost=0;soundscape.energy=0;gainTo(soundscape.crowd,0);cancelCommentary()}
