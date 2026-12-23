// Run: node tests/input-stability.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),listeners=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(name,fn){listeners.set(name,fn)},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});

vm.runInContext(`mode='online';net.role='guest';net.match=7;net.inputSeq=100;phase='play';keys.add('j');stick={x:1,z:0};stickId=4;$('knob').style.transform='translate(5px,0)';charge={key:'k'};queued.push('j');var sent=[];netSend=(msg,essential)=>sent.push({msg,essential});`,context);
listeners.get('blur')();
assert.equal(vm.runInContext('sent[0].msg.seq',context),101,'focus loss sends sequenced neutral input');
assert.equal(vm.runInContext('sent[0].msg.press',context),false);
assert.equal(vm.runInContext('keys.size+queued.length',context),0);
assert.equal(vm.runInContext('stickId',context),null,'pointer capture invalidated after blur');
assert.equal(elements.get('knob').style.transform,'none');
vm.runInContext("mode='friendly';phase='restart';var paused=0;pause=()=>paused++",context);
listeners.get('blur')();
assert.equal(vm.runInContext('paused',context),1,'pause offline restart on focus loss');
console.log('PASS: focus loss neutralizes sequenced input and stick, pauses offline restart.');

vm.runInContext("mode='online';net.role='guest';phase='play';var actions=[];guestAction=(a,down)=>actions.push([a,down])",context);
listeners.get('keyup')({key:'j'});
listeners.get('keyup')({key:'ArrowRight'});
listeners.get('keyup')({key:'k'});
assert.equal(vm.runInContext('JSON.stringify(actions)',context),'[["j",false],["k",false]]','release only actionable keys, no duplicate pass');
console.log('PASS: guest key release emits only the intended actions.');
