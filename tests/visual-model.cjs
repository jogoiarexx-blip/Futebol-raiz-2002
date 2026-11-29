'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{TextEncoder}=require('node:util');
const src=fs.readFileSync(path.join(__dirname,'../src/render/three/player-glb.js'),'utf8');
const b=vm.runInNewContext(src+'\nmakeRaizPlayerGLB()', {TextEncoder}),dv=new DataView(b),len=dv.getUint32(12,true),g=JSON.parse(Buffer.from(b,20,len).toString('utf8')),bin=28+len;
assert.equal(dv.getUint32(0,true),0x46546c67);assert.equal(dv.getUint32(8,true),b.byteLength);assert.equal(g.buffers[0].byteLength,b.byteLength-bin);
assert.equal(g.animations.length,26);assert.equal(g.materials.length,11);
for(const v of g.bufferViews){assert.equal(v.byteOffset%4,0);assert.ok(v.byteOffset+v.byteLength<=g.buffers[0].byteLength)}
for(const p of g.meshes[0].primitives){const a=g.accessors[p.attributes.POSITION],w=g.accessors[p.attributes.WEIGHTS_0],j=g.accessors[p.attributes.JOINTS_0],i=g.accessors[p.indices];assert.equal(a.count,w.count);assert.equal(a.count,j.count);const W=new Float32Array(b,bin+g.bufferViews[w.bufferView].byteOffset,w.count*4),J=new Uint16Array(b,bin+g.bufferViews[j.bufferView].byteOffset,j.count*4),I=new Uint16Array(b,bin+g.bufferViews[i.bufferView].byteOffset,i.count);for(let k=0;k<W.length;k+=4)assert.ok(Math.abs(W[k]+W[k+1]+W[k+2]+W[k+3]-1)<.00001);assert.ok(J.every(v=>v<g.skins[0].joints.length));assert.ok(I.every(v=>v<a.count))}
function track(name,node){const a=g.animations.find(a=>a.name===name),c=a.channels.find(c=>g.nodes[c.target.node].name===node),v=g.accessors[a.samplers[c.sampler].output];return new Float32Array(b,bin+g.bufferViews[v.bufferView].byteOffset,v.count*4)}
for(const n of ['Kick','Pass','Receive','Volley','Bicycle']){const a=track(n,'RightThigh'),c=track(n+'Left','LeftThigh');for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-c[i]*(i%4===1||i%4===2?-1:1))<1e-6)}
console.log('PASS: GLB V0.30, buffers, joint weights and mirrored clips');
