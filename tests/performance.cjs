// Run: node tests/performance.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),store=new Map(),el={hidden:true},context=vm.createContext({console,settings:{quality:1},phase:'play',threeView:{status:'ready',renderer:{info:{render:{calls:22}}}},rendererMode:()=>1,read:(k,d)=>store.get(k)||d,write:(k,v)=>store.set(k,v),$:()=>el,draws:0});
vm.runInContext('function renderFrame(){draws++}',context);
vm.runInContext(fs.readFileSync(path.join(root,'src/core/performance.js'),'utf8'),context);
assert.equal(vm.runInContext('setPerformanceProfile(2); for(let i=0;i<120;i++)drawPaced(1/120);draws',context),30);
assert.equal(vm.runInContext('draws=0;setPerformanceProfile(1); for(let i=0;i<120;i++)drawPaced(1/120);draws',context),60);
assert.ok(vm.runInContext('setPerformanceProfile(0); for(let i=1;i<12;i++)samplePerformance(i*1600,.035);performanceScale()<1',context));
assert.ok(vm.runInContext('for(let i=0;i<100;i++)drawPaced(.1);perfView.drawDebt<.017',context));
assert.equal(vm.runInContext('showPerformance(true);loadPerformance();perfView.show',context),true);
console.log('PASS: 30/60 draw caps, adaptive scale, no backlog, preference.');
