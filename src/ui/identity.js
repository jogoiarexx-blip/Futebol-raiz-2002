'use strict';
// Presentation-only UI. Club emblems are original procedural marks, not official crests.
const hubGroups=[
 ['Jogar',[['friendly','Amistoso','11 × 11 contra a CPU','01'],['localVersus','Dois jogadores','Versus ou cooperativo local','02'],['multiplayer','Multiplayer online','P2P por convite','03']]],
 ['Competições',[['master','Liga Master Brasileira','Carreira e gestão do clube','04'],['league','Campeonato Brasileiro','Séries A, B, C e D','05'],['cup','Copa Nacional','32 clubes • mata-mata','06']]],
 ['Personalizar',[['training','Treinamento','Domínio, passe e chute','07'],['squad','Escalação e tática','Formações e titulares','08'],['editor','Editor de clubes','Nomes e uniformes','09']]],
 ['Configurações',[['controls','Controles','Teclado, toque e gamepad','10'],['audio','Áudio e apresentação','Volumes e narração','11'],['performance','Desempenho','FPS e qualidade','12']]]];
// Four silhouettes, custom regional symbols and contrast-safe trim. No external artwork.
const crestShapes={
 round:'M32 3a29 29 0 1 1 0 58 29 29 0 0 1 0-58Z',
 shield:'M7 6Q32 1 57 6V33Q57 49 32 61Q7 49 7 33Z',
 diamond:'M32 3 60 16 54 43 32 61 10 43 4 16Z',
 pennant:'M5 8H59L53 42 32 61 11 42Z',
 arch:'M6 15Q32-7 58 15V34Q57 50 32 60Q7 50 6 34Z',
};
const crestStar='M0-9 2.8-3.2 9-2.6 4.5 1.7 5.7 8 0 5-5.7 8-4.5 1.7-9-2.6-2.8-3.2Z';
const starAt=(x,y,s=1)=>'<path d="'+crestStar+'" transform="translate('+x+' '+y+') scale('+s+')"/>';
const serieACrests=[
 ['round','leaf','#e4ce8a','solid'],    // Palestra Verde: palm frond
 ['round','helm','#cd343e','solid'],    // Coríntios: boat wheel
 ['shield','flame','#f5d28d','hoops'],
 ['arch','star','#e9eaf0','stripes'],
 ['round','peaks','#f3f8ff','stripes'],
 ['shield','lion','#efc15b','hoops'],
 ['round','sail','#f9f7ef','hoops'],
 ['pennant','tower','#fff8e7','sash'],
 ['pennant','horizon','#c93241','band'],
 ['arch','caravel','#da3b43','sash'],
 ['shield','waves','#ddba66','stripes'],
 ['diamond','spur','#e9edf4','stripes'],
 ['round','sky','#f5f6ff','solid'],
 ['round','sun','#f5f3e8','solid'],
 ['shield','island','#f5f6fb','stripes'],
 ['arch','flower','#f0eadf','stripes'],
 ['diamond','gem','#f0ead6','solid'],
 ['shield','oar','#e5f2fd','solid'],
 ['pennant','bridge','#d6b66a','band'],
 ['diamond','rose','#fff0da','hoops'],
];
const crestGlyphs={
 leaf:'<path d="M29 36q1-14 12-22M30 29q-11-1-14-10 10-1 15 6m3-4q-7-6-5-13 8 2 9 9m-2 8q6-8 13-5-3 8-13 8m-7 6q-8 2-13-3 6-5 14-2" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"/>',
 helm:'<circle cx="32" cy="24" r="10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 10v28M18 24h28M22 14l20 20m0-20L22 34" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="24" r="3"/>',
 flame:'<path d="M30 37c-12-4-14-14-7-20-1 5 1 7 4 8-1-9 7-10 8-17 5 4 8 11 5 17 4-1 5-4 5-7 7 11-1 19-12 20 4-3 4-7 0-11 0 4-5 6-3 10Z"/>',
 star:starAt(32,25,1.3),
 peaks:'<path d="m12 33 12-17 8 9 7-13 14 21H12Zm13-11-4 6h8m10-9-5 9h12" fill-rule="evenodd"/>',
 lion:'<path d="M22 16l-2-6 9 5 3-4 4 4 9-5-3 9 3 8-5 9-8 3-8-3-5-9Zm4 8 4 2-4 2Zm12 0v4l-4-2Zm-10 7 4 4 4-4Z" fill-rule="evenodd"/>',
 sail:'<path d="M31 9v22H16Zm4 5 11 17H35ZM16 34h33l-6 5H23Z"/>',
 tower:'<path d="M22 12h6v6h8v-6h6v11l-4 3v8h6v4H20v-4h6v-8l-4-3Zm8 16v6h4v-6Z" fill-rule="evenodd"/>',
 horizon:'<path d="M14 22h36v4H14Zm7-5h22v3H21Zm-2 12h26v3H19Z"/><path d="m32 12 5 5H27Z"/>',
 caravel:'<path d="M32 9v23H17l8-8Zm4 8 8 5-8 7Zm-17 18h28l-5 5H25Z"/><path d="M13 32h39" stroke="currentColor" stroke-width="2"/>',
 waves:'<path d="M16 19q8-8 16 0t16 0M16 27q8-8 16 0t16 0M16 35q8-8 16 0t16 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
 spur:'<path d="m32 10 4 8 9-2-5 8 6 6-9 1-5 9-5-9-9-1 6-6-5-8 9 2Zm0 10-4 7 4 5 4-5Z" fill-rule="evenodd"/>',
 sky:starAt(19,24,.48)+starAt(31,14,.58)+starAt(43,21,.48)+starAt(36,33,.62)+starAt(25,32,.35),
 sun:'<circle cx="32" cy="24" r="7"/><path d="M32 11v4m0 18v4M19 24h4m18 0h4M22 14l4 4m12 12 4 4m0-20-4 4M26 30l-4 4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>',
 island:'<path d="M16 31q6-4 10-4l4-9 6-4 4 10 8 7ZM16 35h32v3H16Z"/>',
 flower:'<path d="M32 26c-16-2-12-18-1-13 4-9 17-3 12 6 10 6 1 17-8 11-4 7-15 5-14-3 5 4 8 2 11-1Z"/><circle cx="33" cy="22" r="3" fill="#17272b"/>',
 gem:'<path d="m32 10 15 13-15 15-15-15Zm0 6-8 7 8 8 8-8Z" fill-rule="evenodd"/>',
 oar:'<path d="m20 35 23-23 4 4-23 23Zm24 0L21 12l-4 4 23 23Z"/><circle cx="32" cy="25" r="5"/>',
 bridge:'<path d="M14 29h36v4H14Zm5-13h4v18h-4Zm22 0h4v18h-4Z"/><path d="M22 18q10 17 20 0" fill="none" stroke="currentColor" stroke-width="2.5"/>',
 rose:'<path d="M32 11c5-3 10 0 10 5 6 0 8 7 3 11 2 4-3 10-9 8l-4 5-4-5c-6 2-11-4-9-8-5-4-3-11 3-11 0-5 5-8 10-5Z"/><path d="M26 24q0-7 7-6t6 7q-3 6-9 4" fill="none" stroke="#1b2531" stroke-width="2"/>',
};
function serieACrest(c,a,color,trim,large){
 let [shape,icon,accent,pattern]=serieACrests[c],outline=crestShapes[shape];
 let light=(.2126*parseInt(color.slice(1,3),16)+.7152*parseInt(color.slice(3,5),16)+.0722*parseInt(color.slice(5,7),16))>145,ink=light?'#142231':'#fff8e5';
 let graphic=pattern==='stripes'?'M18 14h5v20h-5zm10 0h7v23h-7zm13 0h5v20h-5z':pattern==='hoops'?'M12 15h40v6H12zm0 10h40v6H12z':pattern==='sash'?'M18 13h9l20 22h-9z':pattern==='band'?'M15 19h34v12H15z':'';
 return '<svg class="clubCrest '+(large?'large':'')+'" viewBox="0 0 64 64" aria-hidden="true" data-crest="'+esc(a[1])+'">'+
  '<path d="'+outline+'" fill="'+color+'" stroke="'+accent+'" stroke-width="2.6"/>'+
  '<path d="'+outline+'" transform="translate(3.2 3.2) scale(.9)" fill="none" stroke="'+ink+'" stroke-opacity=".38" stroke-width="1.15"/>'+
  (graphic?'<path d="'+graphic+'" fill="'+trim+'" opacity=".27"/>':'')+
  '<g fill="'+ink+'" color="'+ink+'">'+crestGlyphs[icon]+'</g>'+
  '<rect x="16" y="41" width="32" height="11" rx="3" fill="#101b29"/>'+
  '<text x="32" y="49.5" fill="#fff" font-family="Arial,sans-serif" font-size="8.4" font-weight="900" letter-spacing="1" text-anchor="middle">'+esc(a[1])+'</text></svg>';
}
function crestMarkup(c,large=false){
 let a=clubs[c]||clubs[0],color=validColor(a[2])?a[2]:'#23634a',trim=validColor(a[3])?a[3]:'#f0dfb0';
 if(serieACrests[c])return serieACrest(c,a,color,trim,large);
 let style=c%3,outline=style===0?'M6 5H58V34Q58 48 32 60Q6 48 6 34Z':style===1?'M32 3L59 14L54 43L32 61L10 43L5 14Z':crestShapes.round;
 return '<svg class="clubCrest '+(large?'large':'')+'" viewBox="0 0 64 64" aria-hidden="true"><path d="'+outline+'" fill="'+color+'" stroke="'+trim+'" stroke-width="3"/><path d="M15 18H49M15 46H49" stroke="'+trim+'" stroke-width="2" opacity=".8"/><rect x="8" y="23" width="48" height="18" rx="3" fill="#101b22"/><text x="32" y="36" fill="#fff" font-family="Arial,sans-serif" font-size="13" font-weight="900" text-anchor="middle">'+esc(a[1])+'</text></svg>';
}
function hubNavigation(){return hubGroups.map(([group,items])=>'<section class="hubGroup"><h2>'+group+'</h2>'+items.map(([v,t,d,n])=>'<button class="mode '+(mode===v?'active':'')+'" data-mode="'+v+'"><span class="hubNum">'+n+'</span><span>'+t+'<small>'+d+'</small></span><span class="hubArrow">›</span></button>').join('')+'</section>').join('')}
// Uniform preview uses the same automatic clash rule as both match renderers.
function raizKitColors(i,visitor=false){const a=clubs[i]||clubs[0],home=clubs[settings.home]||clubs[0];let shirt=validColor(a[2])?a[2]:'#23634a',shorts=validColor(a[3])?a[3]:'#222e31',alternate=false;if(visitor&&colorDistance(home[2],shirt)<105){shirt=colorDistance(home[2],'#f3e5ca')>105?'#f3e5ca':'#20242b';alternate=true}return {shirt,shorts,alternate}}
function raizKitSVG(shirt,shorts,pattern='solid',accent=shorts){shirt=validColor(shirt)?shirt:'#23634a';shorts=validColor(shorts)?shorts:'#222e31';accent=validColor(accent)?accent:shorts;
 let panel={stripes:'M20 19h4v28h-4zm10 0h4v28h-4zm10 0h4v28h-4z',hoops:'M18 22h28v6H18zm0 12h28v6H18z',sash:'M18 20h8l20 23v4h-5z',band:'M18 22h28v8H18z'}[pattern];
 let trim=panel?'<path d="'+panel+'" fill="'+accent+'" opacity=".9"/>':'';
 return '<svg class="raizKit" viewBox="0 0 64 82" aria-hidden="true"><path d="M22 5L8 11 2 28 14 34 18 25V48H46V25L50 34 62 28 56 11 42 5Q32 15 22 5Z" fill="'+shirt+'" stroke="#b9c8df" stroke-width="1.3"/>'+trim+'<path d="M24 6Q32 19 40 6M8 13L14 28M56 13L50 28" fill="none" stroke="'+shorts+'" stroke-width="2.5"/><path d="M19 50H45L49 73 35 77 32 61 29 77 15 73Z" fill="'+shorts+'" stroke="#b9c8df" stroke-width="1.2"/><path d="M25 20H39" stroke="#ffffff60" stroke-width="1.2"/></svg>'}
function raizKitForClub(i,visitor=false){let k=raizKitColors(i,visitor);let style=serieACrests[i];return raizKitSVG(k.shirt,k.shorts,k.alternate?'solid':style?.[3]??'solid',i===8?'#bf263a':k.shorts)}
function teamTile(t){let i=t?settings.away:settings.home,a=clubs[i]||clubs[0];return '<button class="teamTile" data-team="'+t+'"><span class="raizKitRow">'+crestMarkup(i,true)+raizKitForClub(i,!!t)+'</span><span class="teamLabel">'+(t?'VISITANTE':'MANDANTE')+'</span><strong>'+esc(a[0])+'</strong><small>'+esc(clubLabel(i))+' · GER '+a[4]+'</small>'+(i===valeClubId?'<small>4-2-3-1 padrão · Transição rápida</small>':'')+'<span class="raizKitInfo">'+(raizKitColors(i,!!t).alternate?'Uniforme alternativo automático':'Uniforme principal')+'</span><span class="teamChange">Alterar clube ›</span></button>'}
function matchHubPreview(){return '<div class="hubMatchLabel">PRÓXIMA PARTIDA <span>'+esc(mode==='league'?'BRASILEIRÃO':mode==='cup'?'COPA NACIONAL':mode==='training'?'TREINO':'AMISTOSO')+'</span></div><div class="hubVersus">'+teamTile(0)+'<b class="versusMark">VS</b>'+teamTile(1)+'</div>'}
function bindHubPreview(){let p=$('hubPreview');if(!p)return;p.innerHTML=matchHubPreview();refreshMatchStrip();for(let b of p.querySelectorAll('[data-team]'))b.onclick=()=>openClubPicker(+b.dataset.team)}
function openClubPicker(t){let p=$('clubPicker');if(!p)return;let lim=t?clubs.length:104;p.hidden=false;p.innerHTML='<div class="pickerHead"><h2>Escolher '+(t?'visitante':'mandante')+'</h2><button id="clubPickerClose" class="secondary">Voltar</button></div><label>BUSCAR CLUBE<input id="clubSearch" type="search" placeholder="Nome ou sigla"></label><label>COMPETIÇÃO<select id="clubFilter"><option value="">Todas</option>'+[...new Set(clubs.slice(0,lim).map((a,i)=>clubLabel(i)))].map(k=>'<option value="'+esc(k)+'">'+esc(k)+'</option>').join('')+'</select></label><div id="clubResults" class="clubResults"></div>';
 let normalized=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();function results(){let query=normalized($('clubSearch').value),filter=$('clubFilter').value,list=clubs.slice(0,lim).map((a,i)=>({a,i})).filter(({a,i})=>(!filter||clubLabel(i)===filter)&&normalized(a[0]+' '+a[1]).includes(query));$('clubResults').innerHTML=list.length?list.map(({a,i})=>'<button class="clubChoice" data-club="'+i+'" aria-current="'+(i===(t?settings.away:settings.home))+'">'+crestMarkup(i)+'<span><b>'+esc(a[0])+'</b><small>'+esc(clubLabel(i))+' • GER '+a[4]+'</small></span>'+raizKitForClub(i,!!t)+'</button>').join(''):'<p>Nenhum clube encontrado.</p>';for(let b of $('clubResults').querySelectorAll('[data-club]'))b.onclick=()=>{let i=+b.dataset.club;if(t)settings.away=i;else settings.home=i;$(t?'awaySel':'homeSel').value=String(i);p.hidden=true;bindHubPreview()}}$('clubSearch').oninput=$('clubFilter').onchange=results;$('clubPickerClose').onclick=()=>{p.hidden=true;bindHubPreview()};results();if(typeof $('clubSearch').focus==='function')$('clubSearch').focus()}
let broadcastKey='';
function updateBroadcast(){let key=settings.home+':'+settings.away+':'+club(0).join(':')+':'+club(1).join(':');if(key!==broadcastKey){broadcastKey=key;for(let t=0;t<2;t++){
 $(t?'awayTag':'homeTag').style.setProperty('--kit',raizKitColors(t?settings.away:settings.home,!!t).shirt);
 let e=$(t?'awayCrest':'homeCrest');if(e)e.innerHTML=crestMarkup(t?settings.away:settings.home)}}let el=$('broadcastMode');if(el){let v=mode==='career'?'LIGA MASTER':mode==='league'?'BRASILEIRÃO':mode==='cup'?'COPA':mode==='online'?'ONLINE':mode==='local'?'LOCAL':mode==='training'?'TREINO':'AMISTOSO';if(el.textContent!==v)el.textContent=v}}
function lineupBoard(t){let s=players.filter(p=>p.t===t),c=t?settings.away:settings.home;return '<div class="lineupHeader">'+crestMarkup(c)+'<strong>'+esc(club(t)[0])+'</strong>'+raizKitForClub(c,!!t)+'</div><div class="broadcastPitch" aria-label="Formação tática">'+s.map(p=>'<span style="left:'+clamp(50+p.bz/68*88,6,94)+'%;top:'+clamp(50-p.bx/105*88,6,94)+'%"><b>'+p.num+'</b></span>').join('')+'</div>'}
function raizMatchScore(label){const team=t=>'<div class="raizScoreClub">'+crestMarkup(t?settings.away:settings.home,true)+'<strong>'+esc(club(t)[0])+'</strong><small>'+(t?'VISITANTE':'MANDANTE')+'</small></div>';return '<div class="raizMatchScore">'+team(0)+'<div class="raizScoreMiddle"><span class="raizScoreDigits">'+score.join(' × ')+'</span><small>'+esc(label)+'</small></div>'+team(1)+'</div>'}
function matchReport(compact=false){let total=stats.pos[0]+stats.pos[1],p=total?Math.round(stats.pos[0]/total*100):50,items=[['Posse de bola',p,100-p,'%'],['Finalizações',stats.shots[0],stats.shots[1],''],['Passes tentados',stats.passes[0],stats.passes[1],''],['Gols',score[0],score[1],''],['Amarelos',...([0,1].map(t=>players.filter(q=>q.t===t).reduce((a,q)=>a+(q.yellows||0),0))),''],['Expulsões',players.filter(q=>q.t===0&&q.sent).length,players.filter(q=>q.t===1&&q.sent).length,'']];return (compact?'':'<div class="reportHead">'+crestMarkup(settings.home)+'<strong>'+score.join(' × ')+'</strong>'+crestMarkup(settings.away)+'</div>')+'<div class="matchReport"><h3 class="raizReportTitle">ESTATÍSTICAS DA PARTIDA</h3>'+items.map(([n,a,b,s])=>{let pct=a+b?100*a/(a+b):50;return '<div class="reportRow"><div><b>'+a+s+'</b><span>'+n+'</span><b>'+b+s+'</b></div><div class="reportBar"><i style="width:'+pct+'%"></i></div></div>'}).join('')+'</div><p class="sub">Cartões: situação dos jogadores ao fim da partida; passes tentados, não precisão.</p>'}
function trophyIcon(){return '<svg viewBox="0 0 80 80" class="trophyIcon" aria-hidden="true"><path d="M20 11H60V23Q60 42 44 48V61H55V69H25V61H36V48Q20 42 20 23Z" fill="#d9b954" stroke="#f7df91" stroke-width="2"/><path d="M20 16H9V25Q9 38 25 39M60 16H71V25Q71 38 55 39" fill="none" stroke="#d9b954" stroke-width="5"/><path d="M27 16V25Q27 35 35 39" fill="none" stroke="#fff0ae" stroke-width="3"/></svg>'}
function renderTrophyGallery(body){let list=career.trophies;body.innerHTML='<div class="eyebrow">Memória do clube</div><h2>Galeria de troféus</h2><p class="sub">'+list.length+' títulos conquistados</p><div class="trophyGrid">'+(list.length?list.map(t=>'<article>'+trophyIcon()+'<b>'+esc(t.name)+'</b><small>Temporada '+t.year+'</small></article>').join(''):'<p>Seu primeiro título ainda está por vir.</p>')+'</div><h3>Histórico de temporadas</h3>'+career.history.map(h=>'<p>Temporada '+h.year+' • Série '+['A','B','C','D'][h.division]+' • '+h.position+'º</p>').join('')}
