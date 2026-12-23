// Run: node tests/experience.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const versions=[...html.matchAll(/(?:src|href)="\.\/(?:src|assets)\/[^"?]+\?v=([0-9.]+)"/g)].map(m=>m[1]);
assert.equal(versions.length,paths.length+3);
assert.equal(new Set(versions).size,1);
assert(fs.readFileSync(path.join(root,'src/ui/menu.js'),'utf8').includes('EDIÇÃO '+versions[0]+'<'));
assert(html.includes('id="halfTrack"'));
vm.runInContext(`
settings.sound=false;settings.presentation=true;settings.minutes=4;mode='friendly';
settings.night=false;settings.weather=0;
bindMatchStrip();
for(const [id,key] of [['timeSel','minutes'],['nightSel','night'],['weatherSel','weather']]){
 $(id).onchange=e=>{settings[key]=+e.target.value;refreshMatchStrip()};
}
$('quickTime').onclick();$('quickWeather').onclick();$('quickNight').onclick();
if(settings.minutes!==6||$('quickNight').textContent!=='Noite'||$('quickWeather').textContent!=='Chuva')throw Error('shortcuts');
startMatch();openMatchIntro();
if(!$('introVenue').textContent.includes(stadiumName())||!$('introVenue').textContent.includes('Chuva'))throw Error('venue');
closeMatchIntro();elapsed=settings.minutes*15;
players[1].sent=true;players[2].sent=true;updateHUD();
if($('homeRed').hidden||$('homeRed').textContent!=='2'||!$('awayRed').hidden)throw Error('red cards');
if($('halfTrack').firstElementChild.style.transform!=='scaleX(0.5)')throw Error('clock');
players[1].sent=players[2].sent=false;elapsed=0;half=2;updateHUD();
if(!$('homeRed').hidden||$('halfTrack').firstElementChild.style.transform!=='scaleX(0)')throw Error('reset');
setEnergy($('p2Stamina'),-1);if($('p2Stamina').style.width!=='0%')throw Error('energy');
`,context);
console.log('PASS: versioned assets, conditions, intro, dismissals, half clock and stamina.');
