'use strict';
// Futebol Raiz 2002 — src/core/state.js
const $=id=>document.getElementById(id), canvas=$('game'), ctx=canvas.getContext('2d'), radar=$('radar').getContext('2d');

let W=innerWidth,H=innerHeight,DPR=1, mode='friendly',settings={home:0,away:2,minutes:4,difficulty:1,night:false,sound:true,camera:0,quality:1},players=[],ball={},score=[0,0],selected=9,half=1,elapsed=0,phase='menu',resumePhase='play',restart=null,messageUntil=0,simTime=0,stats={shots:[0,0],pos:[0,0],passes:[0,0]},league=null,camX=0,camZ=0,keys=new Set(),stick={x:0,z:0},queued=[],padPrev=[],last=performance.now(),acc=0, audio=null, seed=123;
let charge=null,offside=null,penalty=null;
const active=p=>!p.sent;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}, side=t=>t===0?(half===1?1:-1):(half===1?-1:1), club=t=>clubs[t===0?settings.home:settings.away], byId=i=>players[i];
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,1.65);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);document.body.classList.toggle('mobile',matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0)}addEventListener('resize',resize);resize();
function beep(type){if(!settings.sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type=type==='kick'?'triangle':'sine';o.frequency.setValueAtTime(type==='kick'?125:type==='goal'?660:1050,t);o.frequency.exponentialRampToValueAtTime(type==='goal'?420:type==='kick'?60:790,t+.16);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.23)}catch(e){}}
