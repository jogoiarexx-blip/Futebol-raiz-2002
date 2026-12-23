'use strict';
// Procedural original artwork; cached canvas textures without external downloads.
// One reusable full-field canvas, painted only when match conditions change.
function paintRaizPitch(c,style,weather,night){
 const x=c.getContext('2d'),size=c.width;
 let seed=1729;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 x.save();x.scale(size/105,size/68);x.translate(52.5,34);
 const colors=raizGrassColors(weather,night),count=raizMowingBands[style],step=105/count;
 for(let i=0;i<count;i++){
  x.fillStyle=colors[i%2];x.fillRect(-52.5+i*step,-34,step+.23,68);
 }
 if(style===2||style===4){
  x.fillStyle='#dcffbc14';
  for(let z=-34;z<34;z+=13.6)x.fillRect(-52.5,z,105,6.8);
 }
 if(style===3){
  x.strokeStyle='#e2ffca18';x.lineWidth=3;
  for(let r=4;r<64;r+=8){x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.stroke()}
 }
 for(let i=0;i<18000;i++){
  x.fillStyle=i%2?'#c4dc8e22':'#0c351c25';
  x.fillRect(rand()*105-52.5,rand()*68-34,.12+rand()*.45,.13);
 }
 function pool(a,b,w,h,color){
  x.save();x.translate(a,b);x.scale(w,h);
  const g=x.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore();
 }
 for(const s of [-1,1]){
  pool(s*51,0,5,7,weather===2?'#b18a52cf':'#ad995969');
  pool(s*41.5,0,1.5,1.2,'#b99c5b88');
  if(night)for(const z of [-22,22])pool(s*31,z,36,30,'#dbfaff27');
 }
 pool(0,0,6,5,'#b39b583a');
 if(weather===2)for(let i=0;i<55;i++)pool(rand()*100-50,rand()*64-32,1+rand()*3,1,'#94673347');
 if(weather===1)for(let i=0;i<35;i++)pool(rand()*100-50,rand()*64-32,3,.55,'#c0e3ee29');
 if(!night&&weather===0&&style!==0){
  const shade=x.createLinearGradient(0,21,0,34);
  shade.addColorStop(0,'#09203900');shade.addColorStop(1,'#09203942');
  x.fillStyle=shade;x.fillRect(-52.5,21,105,13);
 }
 x.restore();
}
function makeShirtTexture(T,color,num,keeper=false){
 const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,128,128);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,0,12,128);x.fillRect(116,0,12,128);for(let i=0;i<128;i+=4){x.fillStyle='rgba(255,255,255,.035)';x.fillRect(0,i,128,1)}x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<128;i+=16)x.fillRect(i,0,2,128);
 x.fillStyle='#ecebd9';x.beginPath();x.moveTo(19,0);x.lineTo(32,14);x.lineTo(45,0);x.closePath();x.fill();x.fillStyle='#ecebd9';x.fillRect(18,18,28,2);x.fillRect(82,18,28,2);x.fillStyle='#f5e9cf';x.beginPath();x.arc(41,30,6,0,Math.PI*2);x.fill();x.fillStyle=color;x.fillRect(37,27,8,6);x.fillStyle='#ecebd9';x.font='bold 12px Arial';x.textAlign='center';x.fillText('RAIZ',32,48);x.font='bold 32px Arial';x.textBaseline='middle';x.strokeStyle='#202724';x.lineWidth=3;x.strokeText(String(num||''),96,66);x.fillText(String(num||''),96,66);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}

// Shared soft projected shadow; one tiny texture, no shadow map.
function makeActorShadow(T){let c=document.createElement('canvas');c.width=c.height=64;let x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'rgba(255,255,255,.96)');g.addColorStop(.45,'rgba(255,255,255,.67)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
