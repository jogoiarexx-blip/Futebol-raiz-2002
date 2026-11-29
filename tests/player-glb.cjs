// Run: node tests/player-glb.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({TextEncoder});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/render/three/player-glb.js'),'utf8'),context);
const buf=vm.runInContext('makeRaizPlayerGLB()',context),d=new DataView(buf),u=new Uint8Array(buf);
assert.equal(d.getUint32(0,true),0x46546c67);assert.equal(d.getUint32(4,true),2);assert.equal(d.getUint32(8,true),buf.byteLength);
const j=d.getUint32(12,true),g=JSON.parse(new TextDecoder().decode(u.slice(20,20+j))),bin=28+j;
assert.equal(d.getUint32(16,true),0x4e4f534a);assert.equal(d.getUint32(24+j,true),0x004e4942);assert.equal(bin+g.buffers[0].byteLength,buf.byteLength);
const widths={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},size={5123:2,5126:4};
for(const v of g.bufferViews){assert.equal(v.byteOffset%4,0);assert.ok(v.byteOffset+v.byteLength<=g.buffers[0].byteLength)}
for(const a of g.accessors)assert.ok(a.count*widths[a.type]*size[a.componentType]<=g.bufferViews[a.bufferView].byteLength);
let triangles=0;for(const p of g.meshes[0].primitives){const a=g.accessors[p.attributes.POSITION],i=g.accessors[p.indices],iv=g.bufferViews[i.bufferView],w=g.accessors[p.attributes.WEIGHTS_0],wv=g.bufferViews[w.bufferView],jt=g.accessors[p.attributes.JOINTS_0],jv=g.bufferViews[jt.bufferView];assert.equal(a.count,w.count);assert.equal(a.count,jt.count);for(let n=0;n<i.count;n++)assert.ok(d.getUint16(bin+iv.byteOffset+n*2,true)<a.count);for(let n=0;n<a.count;n++){let sum=0;for(let k=0;k<4;k++){sum+=d.getFloat32(bin+wv.byteOffset+(n*4+k)*4,true);assert.ok(d.getUint16(bin+jv.byteOffset+(n*4+k)*2,true)<g.skins[0].joints.length)}assert.ok(Math.abs(sum-1)<1e-6)}triangles+=i.count/3}
for(const a of g.animations)for(const s of a.samplers){const i=g.accessors[s.input],o=g.accessors[s.output],v=g.bufferViews[o.bufferView];assert.equal(i.count,o.count);for(let n=0;n<o.count;n++){let sum=0;for(let k=0;k<4;k++)sum+=d.getFloat32(bin+v.byteOffset+(n*4+k)*4,true)**2;assert.ok(Math.abs(sum-1)<1e-5)}}
assert.equal(g.skins[0].joints.length,13);assert.equal(g.animations.length,12);assert.equal(triangles,1344);console.log('PASS: original GLB structure, skin weights, animation tracks and geometry.',buf.byteLength,'bytes');
