'use strict';
// Original PT-BR commentary. Presentation only: never consumes match RNG or changes simulation.
const commentary={last:-99,priority:0,captionUntil:0,serial:0,lastShot:0,touch:null,nextContext:0,voices:[],voiceAPI:null,used:Object.create(null),speaking:false,voiceUntil:0,token:0,pending:null,context:null,analystReply:null,role:'narrator',lastAnalysis:-99};
const commentaryLines={
 kickoff:['A bola vai rolar!','Tudo pronto para mais um grande jogo!','Está chegando a hora da bola rolar!','É dia de futebol, vamos nessa!','O estádio está em festa!','Preparados para o primeiro toque?'],
 shot:['{p} bateu para o gol!','Olha a finalização de {p}!','{p} arriscou!','{p} soltou a bomba!','{p} mandou para o gol!','Vai tentar, {p}!'],
 placed:['{p} tentou com categoria!','Chute colocado de {p}!','{p} buscou o cantinho!','Bateu buscando a curva, {p}!'],
 lob:['{p} tentou por cobertura!','Olha a cavadinha de {p}!','{p} levantou sobre o goleiro!','Tentativa por cima, de {p}!'],
 longshot:['{p} experimentou de longe!','Arriscou de fora, {p}!','{p} encheu o pé de longe!','Olha o chute de longa distância de {p}!'],
 save:['{p} fez a defesa!','Boa intervenção de {p}!','Apareceu o goleiro, {p}!','{p} estava atento!','Defende, {p}!','O goleiro {p} salvou a jogada!'],
 pass:['{p} trabalha a bola.','{p} procura o companheiro.','Toque de {p}.','{p} faz a distribuição.','Sai o passe de {p}.'],
 through:['{p} tentou o passe em profundidade!','Bola nas costas da defesa, de {p}!','{p} procura o atacante no espaço!','{p} tentou a enfiada!'],
 cross:['{p} levantou na área!','Cruzamento de {p}!','Vem a bola pelo lado, de {p}!','{p} manda para a área!'],
 dribble:['{p} tentou o drible!','Olha a finta de {p}!','{p} mudou de direção!','{p} vai para cima da marcação!','Tentativa de habilidade de {p}!'],
 tackle:['{p} recuperou a bola!','Boa antecipação de {p}!','{p} ganhou a disputa!','Desarme de {p}!'],
 header:['{p} subiu de cabeça!','Cabeçada de {p}!','{p} testou para o gol!','Olha a bola aérea de {p}!'],
 volley:['{p} pegou de primeira!','Finalização no ar de {p}!','{p} tentou o voleio!'],
 bicycle:['{p} tentou de bicicleta!','Olha a bicicleta de {p}!','Que tentativa acrobática de {p}!'],
 foul:['O árbitro marcou a falta.','Jogo interrompido, foi falta.','O juiz parou o lance.','Tem falta marcada.'],
 penalty:['É pênalti! Grande chance de gol.','O árbitro apontou a marca da cal!','Pênalti marcado!','Momento de enorme tensão.'],
 yellow:['Cartão amarelo para {p}.','{p} recebeu a advertência.','O árbitro mostrou o amarelo a {p}.'],
 red:['Está expulso, {p}!','Cartão vermelho para {p}!','{p} está fora da partida!'],
 offside:['Impedimento marcado.','A bandeira subiu.','O ataque estava em posição irregular.','O lance não valeu, impedimento.'],
 corner:['Escanteio, vem bola na área.','A cobrança é de escanteio.','Mais uma oportunidade na bola parada.'],
 throwin:['É lateral.','Reposição pela linha lateral.','A bola saiu pela lateral.'],
 goalkick:['Tiro de meta.','A reposição é do goleiro.','A bola saiu pela linha de fundo.'],
 half:['Fim do primeiro tempo.','Vamos para o intervalo.','O árbitro encerra a primeira etapa.'],
 secondhalf:['Começa o segundo tempo!','A bola volta a rolar!','Está aberta a segunda etapa!'],
 end:['Apita o árbitro! Fim de jogo.','Está encerrada a partida!','Acabou o jogo!','O árbitro encerra o confronto!'],
 goal:['Goooool!','É gol!','Balançou a rede!','A bola entrou! É gol!','Gol, gol, gol!','Explode a torcida! Gol!'],
 post:['Na trave! Que perigo!','A bola encontrou o poste!','Não entrou! Na trave!','A trave salvou!'],
 champion:['É campeão!','Pode comemorar, torcedor!','Chegou a hora de levantar a taça!'],
 attack:['{p} chega ao campo de ataque.','{p} tenta criar espaço.','{p} tem a bola no ataque.'],
 possession:['{p} mantém a posse de bola.','{p} controla mais a bola.','A posse está favorecendo {p}.'],
 shootout:['Vamos para a disputa de pênaltis!','Tudo será decidido na marca da cal!'],
 pengoal:['{p} converteu a cobrança!','Bateu e marcou, {p}!'],
 penmiss:['{p} não converteu a cobrança!','Não entrou a cobrança de {p}!'],
 substitution:['Substituição em campo.','O treinador muda a equipe.','Mudança na escalação.'],
 analysisLead:['{p} tem a vantagem e precisa administrar o jogo.','Com o resultado a favor, {p} pode escolher melhor a hora de acelerar.','{p} está à frente. O equilíbrio defensivo será importante.'],
 analysisDraw:['O empate mantém o jogo aberto. Uma chance pode mudar tudo.','Tudo igual. É preciso ter paciência para construir as jogadas.','O placar está equilibrado. A bola parada pode fazer a diferença.'],
 analysisChase:['{p} precisa buscar o gol sem se expor demais.','O desafio de {p} é aumentar a presença ofensiva.','{p} tem de encontrar espaços, mas também cuidar do contra-ataque.'],
 analysisPossession:['{p} tem mais posse de bola. Falta transformar esse controle em chances.','A circulação de bola favorece {p}. É importante encontrar espaço entre as linhas.','{p} fica mais tempo com a bola; isso não garante a vitória.'],
 analysisShots:['{p} finalizou mais vezes. Agora é questão de caprichar nas próximas chances.','O volume de finalizações favorece {p}.','{p} está tentando mais o gol, mas é a qualidade da chance que conta.'],
 analysisPress:['{p} precisa de apoio entre as linhas para manter a jogada.','É importante oferecer opções de passe a quem está com a bola.','O ataque de {p} pode aproveitar a largura do campo.'],
 analysisRed:['Com um jogador a menos, {p} precisa fechar os espaços.','A inferioridade numérica exige atenção defensiva de {p}.','{p} terá de reorganizar a marcação após a expulsão.'],
 analysisFinal:['Em uma final, cada decisão pesa. A concentração é fundamental.','É jogo valendo título. Não dá para desperdiçar as oportunidades.','Numa decisão, o equilíbrio entre atacar e defender é essencial.'],
 analysisDerby:['Clássico é um jogo de muita concentração.','A rivalidade aumenta a pressão, mas o time precisa manter a cabeça no lugar.','Num clássico, o controle emocional também decide.'],
 analysisPal:['O Palmeiras tem um perfil de transição rápida neste jogo.','A proposta do Palmeiras é pressionar em conjunto e acelerar quando recuperar a bola.','O perfil alviverde valoriza a compactação e os espaços para os pontas.'],
 analysisGoalTie:['Esse gol muda o cenário. As duas equipes voltam a ter as mesmas condições no placar.','O empate dá outra dinâmica à partida.','Agora ninguém tem a vantagem no marcador.'],
 analysisGoalLead:['O gol coloca {p} em vantagem. A reação do adversário será importante.','{p} está na frente. Ainda há jogo pela frente.','Com esse gol, {p} passa a controlar o resultado.'],
 analysisGoalMore:['{p} aumenta a vantagem. O adversário terá de reagir.','O placar fica mais confortável para {p}.','{p} tem uma margem maior, mas não pode relaxar.'],
 analysisGoalChase:['{p} diminui a diferença e volta a ter esperança.','Esse gol mantém {p} na disputa.','A reação de {p} já apareceu no placar.'],
 analysisHalf:['O intervalo é a oportunidade de reorganizar o time.','Os treinadores têm tempo para ajustar a estratégia.','Vamos observar como as equipes voltam para a segunda etapa.'],
 analysisEnd:['O resultado está definido. Agora é avaliar o desempenho das equipes.','Fim de jogo. Os números ajudam a entender o que aconteceu.','A partida terminou. Vale observar os acertos e os pontos a corrigir.'] 
};
function cacheSpeechVoices(){try{if(typeof window==='undefined'||!window.speechSynthesis)return;let api=window.speechSynthesis;if(commentary.voiceAPI!==api){commentary.voiceAPI=api;api.addEventListener?.('voiceschanged',()=>{commentary.voices=api.getVoices()||[]})}commentary.voices=api.getVoices()||[]}catch{}}
function portugueseVoices(){return commentary.voices.filter(v=>/^pt(?:[-_]|$)/i.test(v.lang||'')).sort((a,b)=>Number(/^pt[-_]br$/i.test(b.lang))-Number(/^pt[-_]br$/i.test(a.lang)))}
function commentaryVoice(role='narrator'){let voices=portugueseVoices(),main=voices.find(v=>v.voiceURI===soundMix.voiceURI)||voices[0]||null;if(role!=='analyst')return main;return voices.find(v=>v.voiceURI===soundMix.analystURI)||voices.find(v=>v.voiceURI!==main?.voiceURI)||main}
function cancelCommentary(){commentary.captionUntil=0;commentary.priority=0;commentary.speaking=false;commentary.voiceUntil=0;commentary.pending=null;commentary.analystReply=null;commentary.role='narrator';commentary.token++;let el=$('commentary');if(el)el.hidden=true;try{if(typeof window!=='undefined'&&window.speechSynthesis)window.speechSynthesis.cancel()}catch{}}
function resetCommentary(){cancelCommentary();commentary.last=-99;commentary.lastShot=0;commentary.serial=0;commentary.touch=null;commentary.nextContext=11;commentary.used=Object.create(null);commentary.context=null;commentary.lastAnalysis=-99;cacheSpeechVoices()}
function namedPlayer(p){return typeof p?.name==='string'?p.name.replace(/[<>\x00-\x1f]/g,'').slice(0,65):''}
function noteAudioTouch(p){if(p)commentary.touch={t:p.t,name:namedPlayer(p)}}
function matchMinute(){return Math.min(90,Math.max(0,Math.floor((half-1)*45+elapsed/Math.max(1,settings.minutes*30)*45)))}
function scoreSpeech(values=score){return club(0)[0]+' '+values[0]+', '+club(1)[0]+' '+values[1]+'.'}
function goalComment(t){let a=commentary.touch,extra=(a?.t===t&&a.name?'Último toque de '+a.name+'. ':'')+'Gol de '+club(t)[0]+'!';let diff=score[t]-score[1-t],minute=matchMinute();if(diff===0)extra+=' Tudo igual!';else if(diff===1)extra+=' Está na frente!';else if(diff<0)extra+=' Diminuiu a diferença!';else extra+=' Amplia a vantagem!';if(minute>=80)extra+=' Na reta final!';extra+=' '+scoreSpeech();sayFootball('goal',extra,4);queueAnalyst(diff===0?'analysisGoalTie':diff===1?'analysisGoalLead':diff>1?'analysisGoalMore':'analysisGoalChase',diff===0?'':club(t)[0],true);commentary.touch=null}
function commentaryLine(kind,extra){let pool=commentaryLines[kind]||[kind],i=commentary.used[kind]||0;commentary.used[kind]=i+1;let line=pool[i%pool.length];return line.includes('{p}')?line.replace('{p}',extra||'o jogador'):line+(extra?' '+extra:'')}
function speechEnabled(){return settings.sound&&soundMix.narration&&soundMix.master>0&&soundMix.voice>0}
function displayCommentary(kind,extra,priority,now,role='narrator'){let line=commentaryLine(kind,extra),captions=soundMix.captions!==false,voice=speechEnabled(),duration=Math.min(12,Math.max(2.6,line.length*.065));commentary.last=now;commentary.priority=priority;commentary.role=role;if(role==='analyst')commentary.lastAnalysis=now;commentary.captionUntil=now+duration;let el=$('commentary');if(el){el.textContent=(role==='analyst'?'COMENTARISTA: ':'NARRADOR: ')+line;el.dataset.kind=kind;el.dataset.role=role;el.hidden=!captions}
 if(!voice)return true;
 try{if(typeof window==='undefined'||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return true;let api=window.speechSynthesis,v=commentaryVoice(role);if(!v){cacheSpeechVoices();v=commentaryVoice(role)}if(!v)return true;let token=++commentary.token;if(api.speaking||api.pending)api.cancel();let u=new window.SpeechSynthesisUtterance(line),style=soundMix.voiceStyle??1;u.lang=v.lang;u.voice=v;u.rate=(style===0?.98:style===2?1.19:1.09)+(kind==='goal'?.02:0);u.pitch=kind==='goal'?(style===2?1.22:1.12):priority>=3?1.05:1;if(role==='analyst'){u.rate=.99;u.pitch=.9}u.volume=soundMix.master*soundMix.voice;commentary.speaking=true;commentary.voiceUntil=now+duration+3;let end=()=>{if(token!==commentary.token)return;commentary.speaking=false;commentary.voiceUntil=0};u.onend=end;u.onerror=end;api.speak(u)}catch{commentary.speaking=false;commentary.voiceUntil=0}
 return true}
function sayFootball(kind,extra='',priority=1,role='narrator'){if(!speechEnabled()&&soundMix.captions===false)return false;let now=performance.now()/1000,gap=soundMix.frequency===0?8:soundMix.frequency===2?2.6:4.5;let busy=commentary.speaking||now<commentary.captionUntil&&commentary.priority>=3;if(priority===1&&now-commentary.last<gap)return false;if(priority===2&&now-commentary.last<Math.min(gap,1.4))return false;
 if(busy&&priority<=commentary.priority){if(priority===4&&kind==='goal'&&commentary.priority===4){commentary.pending=null;return displayCommentary(kind,extra,priority,now)}if(priority>=3&&(!commentary.pending||priority>=commentary.pending.priority))commentary.pending={kind,extra,priority,role,until:now+6};return false}
 if(busy&&priority<3)return false;if(priority>=3){commentary.pending=null;commentary.analystReply=null}return displayCommentary(kind,extra,priority,now,role)}

// One bounded follow-up, never a growing speech queue. A new major event replaces it.
function finalContext(){if(mode==='cup'&&typeof cup!=='undefined'&&cup?.teams?.length===2)return 'Final da Copa Nacional';if(mode==='career'&&typeof careerEvent!=='undefined'&&careerEvent&&typeof career!=='undefined'){let e=career?.events?.find(x=>x.key===careerEvent);if(e?.teams?.length===2)return 'Final: '+e.name}return ''}
function broadcastOpening(){let special=finalContext(),derby=typeof palmeirasDerby==='function'?palmeirasDerby(settings.home,settings.away):'';let extra=club(0)[0]+' enfrenta '+club(1)[0]+'.'+(special?' '+special+'.':derby?' Hoje tem clássico do Palmeiras!':derbyMatch()?' Hoje tem clássico!':'');sayFootball('kickoff',extra,3);if(special)queueAnalyst('analysisFinal');else if(derby||derbyMatch())queueAnalyst('analysisDerby');else if(settings.home===0||settings.away===0)queueAnalyst('analysisPal')}
function queueAnalyst(kind,extra='',goal=false){if(soundMix.analyst===false)return;let now=performance.now()/1000;commentary.analystReply={kind,extra,goal,notBefore:now+.65,until:now+16,score:score.join(':'),phase}}
function runAnalyst(now){let a=commentary.analystReply;if(!a)return;if(soundMix.analyst===false||now>=a.until||score.join(':')!==a.score||(!a.preview&&!['intro','play','restart','finished'].includes(phase))){commentary.analystReply=null;return}if(commentary.pending||commentary.speaking||now<commentary.captionUntil||now<a.notBefore)return;commentary.analystReply=null;displayCommentary(a.kind,a.extra,1,now,'analyst')}
function analystContext(){let d=score[0]-score[1],m=matchMinute(),total=stats.pos[0]+stats.pos[1],red=[0,1].map(t=>players.filter(p=>p.t===t&&p.sent).length);if(red[0]!==red[1]){let t=red[0]>red[1]?0:1;return ['red:'+t,'analysisRed',club(t)[0]]}if(m>=75){let t=d>0?0:1;return d===0?['late:draw','analysisDraw','']:['late:'+d,'analysisLead',club(t)[0]]}if(total>8&&Math.abs(stats.pos[0]-stats.pos[1])/total>.24){let t=stats.pos[0]>stats.pos[1]?0:1;return ['pos:'+t,'analysisPossession',club(t)[0]]}if(Math.abs(stats.shots[0]-stats.shots[1])>=3){let t=stats.shots[0]>stats.shots[1]?0:1;return ['shots:'+t,'analysisShots',club(t)[0]]}let p=byId(ball.owner);if(p&&p.x*side(p.t)>24)return ['attack:'+p.t,'analysisPress',club(p.t)[0]];if(d!==0)return ['chase:'+d,'analysisChase',club(d>0?1:0)[0]];if(finalContext())return ['final','analysisFinal',''];if(derbyMatch())return ['derby','analysisDerby',''];return ['draw','analysisDraw','']}

function tickCommentary(){let now=performance.now()/1000,el=$('commentary');if(el&&!el.hidden&&!commentary.speaking&&now>=commentary.captionUntil)el.hidden=true;if(commentary.speaking&&now>=commentary.voiceUntil){commentary.speaking=false;commentary.voiceUntil=0;commentary.token++;try{commentary.voiceAPI?.cancel()}catch{}}let pending=commentary.pending;if(pending&&(!commentary.speaking&&now>=commentary.captionUntil||now>=pending.until)){commentary.pending=null;if(now<pending.until)displayCommentary(pending.kind,pending.extra,pending.priority,now,pending.role)}
 runAnalyst(now);if(phase!=='play'||simTime<commentary.nextContext)return;commentary.nextContext=simTime+(soundMix.frequency===2?10:soundMix.frequency===0?28:17);if(soundMix.analyst!==false&&now-commentary.lastAnalysis>10&&!commentary.analystReply){let [key,kind,extra]=analystContext();if(key!==commentary.context&&sayFootball(kind,extra,1,'analyst'))commentary.context=key}else if(soundMix.analyst===false){let key='score:'+score.join(':');if(key!==commentary.context&&sayFootball('O placar neste momento.',scoreSpeech(),1))commentary.context=key}}

function narrateRestart(label){let k={'FALTA':'foul','PÊNALTI':'penalty','IMPEDIMENTO':'offside','ESCANTEIO':'corner','LATERAL':'throwin','TIRO DE META':'goalkick','INTERVALO':'half'}[label];if(k){sayFootball(k,k==='half'?scoreSpeech():'',k==='penalty'||k==='half'?3:k==='foul'||k==='offside'?2:1);if(k==='half')queueAnalyst('analysisHalf')}}
