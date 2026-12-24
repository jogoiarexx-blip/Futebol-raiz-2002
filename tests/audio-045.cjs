// Run: node tests/experience.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const tones=[],samples=[];
const param=()=>({setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},exponentialRampToValueAtTime(){}});
function node(){return {gain:param(),Q:param(),frequency:param(),connect(n){return n},disconnect(){},start(){},stop(){this.onended?.()}}}
class AudioMock{
 constructor(){this.currentTime=0;this.sampleRate=8000;this.state='running'}
 createBuffer(n,size){return {getChannelData:()=>new Float32Array(size)}}
 createBufferSource(){const n=node();samples.push(n);return n}
 createOscillator(){const n=node();tones.push(n);return n}
 createBiquadFilter(){return node()}
 createGain(){return node()}
}
context.window={AudioContext:AudioMock};
const run=s=>vm.runInContext(s,context);
run("settings.sound=true;seed=451;previewStands();for(let i=0;i<40;i++)updateSoundscape(.1)");
assert.equal(run('soundscape.preview'),0);
assert.equal(run('seed'),451);
assert(tones.length>3&&samples.length>1);
const n=tones.length;
run('updateSoundscape(.1);soundMix.chants=false;previewStands();updateSoundscape(.1)');
assert.equal(tones.length,n);
run("fieldSound('kick',8);fieldSound('kick',28)");
assert(tones.at(-2).frequency.value>tones.at(-1).frequency.value);
run("phase='shootout';penaltyAudio(1,'DEFENDEU')");
assert.equal(run('soundscape.side'),0);
const boost=run('soundscape.boost');
run("penaltyAudio(1,'GOL')");
assert.equal(run('soundscape.side'),1);
assert(run('soundscape.boost')<boost);
run("stopStadiumSound();settings.sound=false;settings.weather=1;settings.night=true;phase='intro';resetCommentary();broadcastOpening()");
assert.match(run("$('commentary').textContent"),/noite, debaixo de chuva/);
run("phase='restart';score=[1,0];goalComment(0);goalReplay.clip=[{}];commentary.captionUntil=0;runAnalyst(12)");
assert(run('commentary.analystReply?.goal'));
run('stopGoalReplay();runAnalyst(13)');
assert.equal(run('commentary.role'),'analyst');
run("queueAnalyst('analysisGoalLead','A',true);score=[1,1];runAnalyst(14)");
assert.equal(run('commentary.analystReply'),null);
assert.equal(run('soundscape.voices'),0);
console.log('PASS: crowd, preview, kick strength, penalties, weather and post-replay commentary.');
