'use strict';
// Procedural original artwork; cached canvas textures without external downloads.
function makePitchTexture(T){
 const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');let seed=1729;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 x.fillStyle='#d5e5c8';x.fillRect(0,0,512,512);
 // Fine tonal mowing patterns; tileable and generated once.
 for(let i=0;i<512;i+=16){x.fillStyle=i%32?'#c6d8b7':'#dbe8cf';x.fillRect(i,0,8,512)}
 for(let i=0;i<512;i+=64){x.fillStyle='#9eb69730';x.fillRect(0,i,512,2)}
 for(let i=0;i<16000;i++){let a=rand()*512,b=rand()*512,h=1+rand()*5,v=160+Math.floor(rand()*85);x.fillStyle='rgba('+v+','+Math.min(255,v+12)+','+(v-16)+',0.23)';x.fillRect(a,b,1,h)}
 let tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,8);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;return tex;
}
function makeShirtTexture(T,color,num,keeper=false){
 const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,128,128);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,0,12,128);x.fillRect(116,0,12,128);x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<128;i+=16)x.fillRect(i,0,2,128);
 x.fillStyle='#ecebd9';x.beginPath();x.moveTo(50,0);x.lineTo(64,14);x.lineTo(78,0);x.closePath();x.fill();x.fillStyle='#ecebd9';x.fillRect(18,13,28,3);x.fillRect(82,13,28,3);x.fillStyle='#f5e9cf';x.beginPath();x.arc(41,30,7,0,Math.PI*2);x.fill();x.fillStyle=color;x.fillRect(37,27,8,6);x.fillStyle='#ecebd9';x.font='bold 12px Arial';x.textAlign='center';x.fillText('RAIZ',32,50);x.font='bold 32px Arial';x.textBaseline='middle';x.strokeStyle='#202724';x.lineWidth=3;x.strokeText(String(num||''),96,66);x.fillText(String(num||''),96,66);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
