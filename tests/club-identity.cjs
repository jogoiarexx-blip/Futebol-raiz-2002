// Stable club indexes and unique, self-contained Série A badges.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),context=vm.createContext({});
function load(file){vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file})}
load('src/data/clubs.js');
vm.runInContext(`const validColor=s=>/^#[0-9a-f]{6}$/i.test(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');const settings={home:0,away:2};`,context);
load('src/ui/identity.js');
const result=vm.runInContext(`JSON.stringify({
 size:clubs.length,domestic:domesticIds.length,series:domesticIds.filter(i=>clubLabel(i)==='A').length,
 clubZero:clubs[valeClubId][0],states:stateCodes.slice(0,20),ratings:clubs.slice(0,20).map(a=>a[4]),
 names:clubs.map(a=>a[0]),codes:clubs.map(a=>a[1]),badges:clubs.slice(0,20).map((_,i)=>crestMarkup(i,true)),
 fallback:crestMarkup(20),kits:[raizKitForClub(0),raizKitForClub(2),raizKitForClub(3)]
})`,context);
const a=JSON.parse(result);
assert.equal(a.size,167);assert.equal(a.domestic,104);assert.equal(a.series,20);assert.equal(a.clubZero,'Palestra Verde');
assert.equal(new Set(a.names).size,a.size);assert.equal(new Set(a.codes).size,a.size);
assert.deepEqual(a.ratings,[85,80,83,76,77,74,75,73,79,81,82,80,79,77,75,74,76,73,74,75]);
assert.equal(a.states[1],'SP');assert.equal(a.states[9],'RJ');
assert.equal(new Set(a.badges.map(b=>b.match(/<g[^>]+>(.*?)<\/g>/)[1])).size,20);
for(const [i,svg] of a.badges.entries()){
 assert.match(svg,new RegExp('data-crest="'+a.codes[i]+'"'));assert.match(svg,/viewBox="0 0 64 64"/);
 assert.doesNotMatch(svg,/<image|<script|href=|url\(/i);
}
assert.doesNotMatch(a.fallback,/data-crest/);assert.equal(new Set(a.kits).size,3);
vm.runInContext(`clubs[2][1]='<&"';`,context);
assert.match(vm.runInContext('crestMarkup(2)',context),/&lt;&amp;&quot;/);
console.log('PASS: 20 unique badges and identities, stable club slots and escaped editor values.');
