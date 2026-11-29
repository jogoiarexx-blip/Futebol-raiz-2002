'use strict';
// Original Brazilian Portuguese lines; speech uses the device's installed voice.
const commentary={last:-99,priority:0,captionUntil:0,serial:0,lastShot:0,touch:null,nextContext:0,voices:[],voiceAPI:null};
const commentaryLines={
 kickoff:['A bola vai rolar!','Tudo pronto para mais um grande jogo!','Começa a festa do futebol!','É dia de futebol, vamos nessa!'],
 shot:['Bateu para o gol!','Arriscou a finalização!','Olha a chance!','Soltou a bomba!','Mandou para o gol!','Experimentou de longe!'],
 save:['Defendeu o goleiro!','Boa defesa!','O goleiro apareceu na hora certa!','Que intervenção!'],
 pass:['Boa troca de passes.','Encontrou espaço para jogar.','A bola chegou ao companheiro.'],
 cross:['Levantou na área!','Bola chegando pelo lado!','A defesa precisa ficar atenta.'],
 dribble:['Belo drible!','Escapou da marcação!','Que mudança de direção!'],
 tackle:['Recuperou a bola!','Chegou firme na marcação.','Boa antecipação!'],
 header:['Subiu de cabeça!','Testou firme para o gol!'],
 volley:['Pegou de primeira!','Que finalização no ar!'],
 bicycle:['Tentou de bicicleta!','Olha a bicicleta!'],
 foul:['O árbitro marcou a falta.','Jogo interrompido, foi falta.'],
 penalty:['É pênalti! Grande chance de gol.','O árbitro apontou a marca da cal!'],
 offside:['Impedimento marcado.','A defesa deixou o atacante em impedimento.'],
 corner:['Escanteio, vem bola na área.','A cobrança é de escanteio.'],
 half:['Fim do primeiro tempo.','Vamos para o intervalo.'],
 end:['Apita o árbitro! Fim de jogo.','Está encerrada a partida!'],
 goal:['Gooooool! A torcida explode!','É gol! Que momento para a torcida!','Balançou a rede!','Olha a festa nas arquibancadas!'],
 post:['Na trave! Que perigo!','A bola encontrou o poste!'],
 champion:['É campeão!','O título é seu!','Pode comemorar, torcedor!']
};
function cacheSpeechVoices(){try{if(typeof window==='undefined'||!window.speechSynthesis)return;let api=window.speechSynthesis;if(commentary.voiceAPI!==api){commentary.voiceAPI=api;api.addEventListener?.('voiceschanged',()=>{commentary.voices=api.getVoices()||[]})}commentary.voices=api.getVoices()||[]}catch{}}
function cancelCommentary(){commentary.captionUntil=0;commentary.priority=0;let el=$('commentary');if(el)el.hidden=true;try{if(typeof window!=='undefined'&&window.speechSynthesis)window.speechSynthesis.cancel()}catch{}}
function resetCommentary(){cancelCommentary();commentary.last=-99;commentary.lastShot=0;commentary.serial=0;commentary.touch=null;commentary.nextContext=14;cacheSpeechVoices()}
function namedPlayer(p){return typeof p?.name==='string'?p.name.replace(/[<>\x00-\x1f]/g,'').slice(0,65):''}
function noteAudioTouch(p){if(p)commentary.touch={t:p.t,name:namedPlayer(p)}}
function goalComment(t){let a=commentary.touch,extra=(a?.t===t&&a.name?'Último toque de '+a.name+'. ':'')+club(t)[0]+'!';let diff=score[t]-score[1-t];if(diff===0)extra+=' Tudo igual no placar!';else if(diff===1)extra+=' Está na frente!';else if(diff<0)extra+=' Diminuiu a diferença!';sayFootball('goal',extra,4);commentary.touch=null}
function sayFootball(kind,extra='',priority=1){let captions=soundMix.captions!==false,voice=settings.sound&&soundMix.narration&&soundMix.master>0&&soundMix.voice>0;if(!voice&&!captions)return false;let now=performance.now()/1000,gap=soundMix.frequency===0?9:soundMix.frequency===2?3:5;if(priority<3&&now-commentary.last<gap)return false;if(now-commentary.last<1.3&&priority<=commentary.priority)return false;
 let pool=commentaryLines[kind]||[kind],line=pool[commentary.serial++%pool.length]+(extra?' '+extra:'');commentary.last=now;commentary.priority=priority;commentary.captionUntil=now+Math.min(8,Math.max(3.2,line.length*.055));let el=$('commentary');if(el){el.textContent=line;el.hidden=!captions}
 if(!voice)return true;
 try{if(typeof window==='undefined'||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return true;let api=window.speechSynthesis;if(priority>=3)api.cancel();else if(api.speaking||api.pending)return true;let u=new window.SpeechSynthesisUtterance(line);u.lang='pt-BR';u.rate=1.08;u.pitch=kind==='goal'?1.12:1;u.volume=soundMix.master*soundMix.voice;let v=commentary.voices.find(x=>x.lang.toLowerCase()==='pt-br')||commentary.voices.find(x=>x.lang.toLowerCase().startsWith('pt'));if(v)u.voice=v;api.speak(u)}catch{}
 return true}
function tickCommentary(){let el=$('commentary');if(el&&performance.now()/1000>=commentary.captionUntil)el.hidden=true;if(phase!=='play'||simTime<commentary.nextContext)return;commentary.nextContext=simTime+18;let m=(half-1)*45+elapsed/(settings.minutes*30)*45,delta=score[0]-score[1],total=stats.pos[0]+stats.pos[1];if(m>70)sayFootball(delta===0?'Reta final e tudo igual.':club(delta>0?0:1)[0]+' administra a vantagem na reta final.','',1);else if(total>8&&Math.abs(stats.pos[0]-stats.pos[1])/total>.22)sayFootball(club(stats.pos[0]>stats.pos[1]?0:1)[0]+' tem mais posse de bola.','',1);else if(derbyMatch())sayFootball('O clima de clássico toma conta do estádio.','',1)}
function narrateRestart(label){let k={'FALTA':'foul','PÊNALTI':'penalty','IMPEDIMENTO':'offside','ESCANTEIO':'corner','INTERVALO':'half'}[label];if(k)sayFootball(k,'',k==='penalty'||k==='half'?3:1)}
