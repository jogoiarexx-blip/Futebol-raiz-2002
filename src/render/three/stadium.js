'use strict';
// Procedural stadium, no external assets. Geometry is created once.
function buildThreeStadium(T,scene){
 const mats=new Map(),boxGeo=new T.BoxGeometry(1,1,1);
 const material=(color)=>{if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));return mats.get(color)};
 function box(x,y,z,w,h,d,color){let m=new T.Mesh(boxGeo,material(color));m.position.set(x,y,z);m.scale.set(w,h,d);scene.add(m);return m}
 function batch(spec,color){if(!spec.length)return;let m=new T.InstancedMesh(boxGeo,material(color),spec.length),o=new T.Object3D();spec.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true;scene.add(m);return m}
 const nets=[],turf=box(0,-.045,0,105,.08,68,0xffffff);
 turf.material=new T.MeshLambertMaterial({color:0xffffff});
 let pitchTexture=null,pitchKey='';
 function syncGrass(quality,style){
  const weather=matchWeather(),night=!!settings.night;
  const key=style+5*weather+15*Number(night)+30*Number(!!quality);
  if(key===pitchKey)return;
  pitchKey=key;
  if(quality){
   if(!pitchTexture){
    const c=document.createElement('canvas');c.width=c.height=512;
    pitchTexture=new T.CanvasTexture(c);turf.material.map=pitchTexture;turf.material.needsUpdate=true;pitchTexture.colorSpace=T.SRGBColorSpace;pitchTexture.anisotropy=2;
   }
   paintRaizPitch(pitchTexture.image,style,weather,night);pitchTexture.needsUpdate=true;
  }
  turf.visible=!!quality;
  lowGrass.forEach((m,i)=>{m.visible=!quality;m.material.color.set(raizGrassColors(weather,night)[i])});
 }
 const lowGrass=[[],[]];
 for(let i=0;i<14;i++)lowGrass[i%2].push([-52.5+(i+.5)*7.5,-.045,0,7.5,.08,68]);
 lowGrass.forEach((a,i)=>lowGrass[i]=batch(a,i?0x28793c:0x348b45));
 box(0,-.18,0,146,.22,106,0x526c45);
 const goalFrames=[];const white=new T.LineBasicMaterial({color:0xf3f4d9});let coords=[];
 function line(x,z,a,b){coords.push(x,.025,z,a,.025,b)}
 function rectangle(x,z,a,b){line(x,z,a,z);line(a,z,a,b);line(a,b,x,b);line(x,b,x,z)}
 function arc(x,z,r,start,end){for(let i=0;i<48;i++){let a=start+(end-start)*i/48,b=start+(end-start)*(i+1)/48;line(x+Math.cos(a)*r,z+Math.sin(a)*r,x+Math.cos(b)*r,z+Math.sin(b)*r)}}
 for(let x of [-52.5,52.5])for(let z of [-34,34]){let a=x<0?0:Math.PI,b=(x<0)===(z<0)?1:-1;arc(x,z,1,a,a+b*Math.PI/2)}
 rectangle(-52.5,-34,52.5,34);line(0,-34,0,34);arc(0,0,9.15,0,Math.PI*2);
 for(let s of [-1,1]){rectangle(s*36,-20.16,s*52.5,20.16);rectangle(s*47,-9.16,s*52.5,9.16);arc(s*41.5,0,9.15,s===1?Math.PI*.70:-Math.PI*.30,s===1?Math.PI*1.30:Math.PI*.30);box(s*41.5,.03,0,.22,.035,.22,0xf4f4dd);
 let x=s*52.5,b=x+s*2.2,w=3.66,h=2.44;for(const z of [-w,w])goalFrames.push([x,h/2,z,.115,h,.115],[b,h/2,z,.08,h,.08]);
 goalFrames.push([x,h,0,.115,.115,2*w],[b,h,0,.08,.08,2*w]);
 let net=[];const n=(a,b,c,d,e,f)=>net.push(a,b,c,d,e,f);for(let z=-w;z<=w+.01;z+=.305){n(x,h,z,b,h,z);n(b,0,z,b,h,z)}for(let y=0;y<=h+.01;y+=.305){n(b,y,-w,b,y,w);for(let z of [-w,w])n(x,y,z,b,y,z)}for(let k=0;k<=6;k++){let q=x+(b-x)*k/6;for(let z of [-w,w])n(q,0,z,q,h,z);n(q,h,-w,q,h,w)}
 let ng=new T.BufferGeometry();ng.setAttribute('position',new T.Float32BufferAttribute(net,3));scene.add(new T.LineSegments(ng,new T.LineBasicMaterial({color:0xe8eee0,transparent:true,opacity:.58})));nets.push({s,geometry:ng,base:Float32Array.from(net)});
 }
 batch(goalFrames,0xf6f6ef);
 box(0,.03,0,.24,.035,.24,0xf4f4dd);let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));scene.add(new T.LineSegments(g,white));
 const seats=[],rail=[],ads=[],crowd=[[],[],[],[],[]],roof=[];for(let s of [-1,1]){
 for(let row=0;row<7;row++){let z=s*(41+row*1.8),y=.6+row*.85;seats.push([0,y,z,130,.9,1.8]);for(let i=0;i<90;i++){let x=(i-44.5)*1.4;let n=(i*71+row*29+(s+1)*13)%11;if(n<2)continue;crowd[(i*13+row*7)%5].push([x,y+.83,z,.48,.75,.45])}}
 roof.push([0,8.8,s*52,132,.35,6]);for(let i=0;i<7;i++)rail.push([(i-3)*21,4.4,s*54,.25,8.8,.25]);
 for(let i=0;i<13;i++)ads.push([(i-6)*10,.85,s*37.5,9.6,1.7,.24]);
 }
 batch(seats,0x707e77);const support=batch(rail,0x52636a),canopy=batch(roof,0x849a9e);const adGold=batch(ads.filter((_,i)=>i%2),0xf1ce46),adBlue=batch(ads.filter((_,i)=>!(i%2)),0x174b3d);
 // Two shared procedural ad textures, no extra geometry or draw calls.
 function paintAd(texture,bg,fg,title,subtitle){const c=texture.image;const p=c.getContext('2d');p.fillStyle=bg;p.fillRect(0,0,512,96);p.fillStyle=fg;p.fillRect(0,0,512,4);p.fillRect(0,92,512,4);p.font='italic bold 38px Arial';p.textAlign='center';p.fillText(title,256,45);p.font='bold 17px Arial';p.fillText(subtitle,256,73);texture.needsUpdate=true}
 const adSets=[
  [['#e4c22e','#0b2042','FUTEBOL RAIZ 2002','A ESSÊNCIA DO FUTEBOL'],['#102952','#f5e25d','PAIXÃO NACIONAL','BRASIL • DIA DE JOGO']],
  [['#ffffff','#0f5c35','PALESTRA VERDE','VAI, PALESTRA!'],['#0f5c35','#ffffff','ARENA ALVIVERDE','FUTEBOL RAIZ 2002']]
 ];
 const adMaps=[adGold,adBlue].map(board=>{
  const c=document.createElement('canvas');c.width=512;c.height=96;
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  board.material.color.set(0xffffff);board.material.map=map;return map;
 });
 let lastPalAds=null;
 const technical=new T.Group();scene.add(technical);let shells=[],seatsBench=[],railsBench=[],people=[],heads=[],officials=[];for(let s of [-1,1]){let x=s*10,z=-36.2;shells.push([x,2.05,z,9,.13,2.1]);railsBench.push([x,1,z-.95,9,1.9,.12]);seatsBench.push([x,.55,z,8.1,.3,.8]);for(let i=0;i<7;i++){let q=x+(i-3)*1.05;people.push([q,1.05,z,.48,.72,.4]);heads.push([q,1.58,z,.29,.29,.29])}officials.push([s*17,.75,-35.2,.44,1.45,.4])}for(let [spec,col] of [[shells,0x9db2b9],[railsBench,0x324b57],[seatsBench,0x22363d],[people,0x354d61],[heads,0xc79a77],[officials,0xe1bd46]])technical.add(batch(spec,col));
 const detail=new T.Group();scene.add(detail);const banners=new T.Group();scene.add(banners);const bannerMaterial=new T.MeshLambertMaterial({color:0xffffff});const flagRows=[];
 for(const side of [-1,1])for(let i=0;i<9;i++)flagRows.push([(i-4)*13,7.1,side*49,9,1.15,.12]);
 const flagBatch=batch(flagRows,0xffffff),flagPose=new T.Object3D();
 flagBatch.material=bannerMaterial;banners.add(flagBatch);flagPose.scale.set(9,1.15,.12);
 flagBatch.instanceMatrix.setUsage?.(T.DynamicDrawUsage);
 function waveFlags(cheer){
  for(let i=0;i<flagRows.length;i++){
   const row=flagRows[i];
   flagPose.rotation.y=Math.sin(simTime*2.7+i*.7)*.075*cheer;
   flagPose.position.set(row[0],7.1+Math.sin(simTime*3+i*.6)*.065*cheer,row[2]);
   flagPose.updateMatrix();flagBatch.setMatrixAt(i,flagPose.matrix);
  }
  flagBatch.instanceMatrix.needsUpdate=true;
 }
 const tunnels=[];for(let side of [-1,1]){let t=box(0,1.8,side*41,5,3.6,3,0x25312c);tunnels.push(t)}for(let i=0;i<5;i++){let m=batch(crowd[i],[0xe8e5d1,0x1c5d49,0xa9423c,0xceb04e,0x465f96][i]);if(m)detail.add(m)}
 const poles=[],panels=[],pins=[],pennants=[];
 for(const x of [-64,64])for(const z of [-47,47]){
  poles.push([x,8,z,.45,16,.45]);panels.push([x,16,z,4,1.4,.5]);
 }
 batch(poles,0x677982);const lamps=[batch(panels,0xf3eee0)];
 for(const x of [-52.5,52.5])for(const z of [-34,34]){
  pins.push([x,.8,z,.07,1.6,.07]);pennants.push([x+.23,1.42,z,.45,.33,.055]);
 }
 batch(pins,0xf4f4df);batch(pennants,0xf1cf42);
 const ends=new T.Group();scene.add(ends);for(let s of [-1,1]){let a=[];for(let row=0;row<6;row++)a.push([s*(59+row*1.35),.65+row*.8,0,1.4,.9,72]);ends.add(batch(a,0x687b70))}
 // End terraces share the existing crowd palette. Keep aisles clear.
 const endFans=[[],[]],fascia=[],trusses=[],upperFans=[[],[]];
 for(const side of [-1,1]){
  for(let row=0;row<6;row++)for(let i=0;i<60;i++){
   if(i%12<2||(i*17+row*7)%13===0)continue;
   endFans[(i+row)%2].push([side*(59+row*1.35),1.48+row*.8,(i-29.5)*1.18,.46,.76,.5]);
  }
  for(let row=0;row<4;row++)for(let i=0;i<100;i++){
   if(i%10===0)continue;
   upperFans[(Math.floor(i/5)+row)%2].push([(i-49.5)*1.3,8.39+row*.9,side*(54+row*1.45),.52,.72,.46]);
  }
  fascia.push([0,7.13,side*52.94,134,1.1,.26]);
  for(let i=-5;i<=5;i++){
   trusses.push([i*12,9.16,side*51.5,.23,.4,7],[i*12,7.4,side*54, .3,3.6,.3]);
  }
 }
 const upper=new T.Group(),arches=new T.Group(),mosaic=new T.Group();scene.add(upper,arches,mosaic);const upperSpec=[],archSpec=[],mosaicSpec=[[],[]];for(let s of [-1,1]){for(let row=0;row<4;row++)upperSpec.push([0,7.6+row*.9,s*(54+row*1.45),134,.86,1.45]);for(let i=0;i<9;i++){let x=(i-4)*15;archSpec.push([x,6.8,s*53,.38,13.6,.38],[x,13.4,s*50,.38,.38,6.2])}for(let row=0;row<3;row++)for(let i=0;i<32;i++){let x=(i-15.5)*2.9;mosaicSpec[(Math.floor(i/4)+row)%2].push([x,2.9+row*.85,s*(44+row*1.8),2.6,.63,.16])}}upper.add(batch(upperSpec,0x687b80));arches.add(batch(archSpec,0xb1c4c9));let mosaicA=batch(mosaicSpec[0],0xffffff),mosaicB=batch(mosaicSpec[1],0xece9cb);mosaicA.material=new T.MeshLambertMaterial({color:0xffffff});mosaicB.material=new T.MeshLambertMaterial({color:0xece9cb});mosaic.add(mosaicA,mosaicB);for(let i=0;i<2;i++){
  const a=batch(endFans[i],0xffffff),b=batch(upperFans[i],0xffffff);
  a.material=b.material=i?mosaicB.material:mosaicA.material;ends.add(a);upper.add(b);
 }
 const rim=batch(fascia,0xffffff);rim.material=bannerMaterial;upper.add(rim);
 const braces=batch(trusses,0xb8cbd0);
 let lastKit='',lastStyle=-1,lastQuality=-1,netActive=false;function update(){let kit=club(0),key=kit[2]+':'+kit[3],quality=presentationQuality(),style=stadiumStyle(),pal=settings.home===valeClubId,palChanged=pal!==lastPalAds;syncGrass(quality,style);if(palChanged){lastPalAds=pal;adMaps.forEach((map,i)=>paintAd(map,...adSets[Number(pal)][i]))}if(key!==lastKit){lastKit=key;bannerMaterial.color.set(kit[2]);mosaicA.material.color.set(kit[2]);mosaicB.material.color.set(kit[3])}if(palChanged||style!==lastStyle||quality!==lastQuality){lastStyle=style;lastQuality=quality;braces.visible=!!quality&&(style===1||style===2||pal);banners.visible=!!quality;technical.visible=!!quality;canopy.visible=support.visible=style===1||style===2||pal;tunnels.forEach(t=>t.visible=style!==0);ends.visible=!!quality&&(style===2||style===4);upper.visible=!!quality&&style===4;arches.visible=!!quality&&style===3;mosaic.visible=!!quality&&(style===1||style===2||style===4);}if(quality){let age=goalReplay.goal?simTime-goalReplay.goal.t:99,cheer=age>=0&&age<2?1.8:1;let wave=Math.sin(simTime*3)*.06*cheer;mosaic.position.y=wave;waveFlags(cheer)}
 let g=goalReplay.goal,age=g?simTime-g.t:99,active=!!g&&age>=0&&age<1.35;if(!active&&!netActive)return;netActive=active;
 for(let n of nets){let arr=n.geometry.attributes.position.array;for(let i=0;i<arr.length;i+=3){let x=n.base[i],y=n.base[i+1],z=n.base[i+2],push=active&&Math.sign(g.x)===n.s?Math.sin(age*15)*Math.exp(-age*3.8)*.72*Math.exp(-((z-g.z)**2+(y-g.y)**2)/3)*clamp((Math.abs(x)-52.5)/2.2,0,1):0;arr[i]=x+n.s*push;arr[i+1]=y;arr[i+2]=z}n.geometry.attributes.position.needsUpdate=true}
 }
 return {detail,lamps,update}; // releaseThree owns all attached textures.
}
