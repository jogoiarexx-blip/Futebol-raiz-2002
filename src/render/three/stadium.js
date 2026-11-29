'use strict';
// Procedural stadium, no external assets. Geometry is created once.
function buildThreeStadium(T,scene){
 const mats=new Map(),boxGeo=new T.BoxGeometry(1,1,1),cylinderGeo=new T.CylinderGeometry(1,1,1,8);
 const material=(color)=>{if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));return mats.get(color)};
 function box(x,y,z,w,h,d,color){let m=new T.Mesh(boxGeo,material(color));m.position.set(x,y,z);m.scale.set(w,h,d);scene.add(m);return m}
 function batch(spec,color){if(!spec.length)return;let m=new T.InstancedMesh(boxGeo,material(color),spec.length),o=new T.Object3D();spec.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true;scene.add(m);return m}
 const pitchTexture=makePitchTexture(T),nets=[];const turf=[];for(let i=0;i<14;i++)turf.push([-52.5+(i+.5)*7.5,-.045,0,7.5,.08,68]);
 const stripes=[batch(turf.filter((_,i)=>i%2===0),0x348b45),batch(turf.filter((_,i)=>i%2),0x28793c)];for(let m of stripes){m.material.map=pitchTexture;m.material.needsUpdate=true}
 box(0,-.18,0,146,.22,106,0x526c45);
 const white=new T.LineBasicMaterial({color:0xf3f4d9});let coords=[];
 function line(x,z,a,b){coords.push(x,.025,z,a,.025,b)}
 function rectangle(x,z,a,b){line(x,z,a,z);line(a,z,a,b);line(a,b,x,b);line(x,b,x,z)}
 function arc(x,z,r,start,end){for(let i=0;i<48;i++){let a=start+(end-start)*i/48,b=start+(end-start)*(i+1)/48;line(x+Math.cos(a)*r,z+Math.sin(a)*r,x+Math.cos(b)*r,z+Math.sin(b)*r)}}
 for(let x of [-52.5,52.5])for(let z of [-34,34]){let a=x<0?0:Math.PI,b=(x<0)===(z<0)?1:-1;arc(x,z,1,a,a+b*Math.PI/2)}
 rectangle(-52.5,-34,52.5,34);line(0,-34,0,34);arc(0,0,9.15,0,Math.PI*2);
 for(let s of [-1,1]){rectangle(s*36,-20.16,s*52.5,20.16);rectangle(s*47,-9.16,s*52.5,9.16);arc(s*41.5,0,9.15,s===1?Math.PI*.70:-Math.PI*.30,s===1?Math.PI*1.30:Math.PI*.30);box(s*41.5,.03,0,.22,.035,.22,0xf4f4dd);
 let x=s*52.5,b=x+s*2.2,w=3.66,h=2.44;for(let z of [-w,w]){box(x,h/2,z,.115,h,.115,0xf6f6ef);box(b,h/2,z,.08,h,.08,0xf6f6ef)}box(x,h,0,.115,.115,2*w,0xf6f6ef);box(b,h,0,.08,.08,2*w,0xf6f6ef);
 let net=[];const n=(a,b,c,d,e,f)=>net.push(a,b,c,d,e,f);for(let z=-w;z<=w+.01;z+=.305){n(x,h,z,b,h,z);n(b,0,z,b,h,z)}for(let y=0;y<=h+.01;y+=.305){n(b,y,-w,b,y,w);for(let z of [-w,w])n(x,y,z,b,y,z)}for(let k=0;k<=6;k++){let q=x+(b-x)*k/6;for(let z of [-w,w])n(q,0,z,q,h,z);n(q,h,-w,q,h,w)}
 let ng=new T.BufferGeometry();ng.setAttribute('position',new T.Float32BufferAttribute(net,3));scene.add(new T.LineSegments(ng,new T.LineBasicMaterial({color:0xe8eee0,transparent:true,opacity:.58})));nets.push({s,geometry:ng,base:Float32Array.from(net)});
 }
 box(0,.03,0,.24,.035,.24,0xf4f4dd);let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));scene.add(new T.LineSegments(g,white));
 const seats=[],rail=[],ads=[],crowd=[[],[],[],[],[]],roof=[];for(let s of [-1,1]){
 for(let row=0;row<7;row++){let z=s*(41+row*1.8),y=.6+row*.85;seats.push([0,y,z,130,.9,1.8]);for(let i=0;i<90;i++){let x=(i-44.5)*1.4;let n=(i*71+row*29+(s+1)*13)%11;if(n<2)continue;crowd[(i*13+row*7)%5].push([x,y+.83,z,.48,.75,.45])}}
 roof.push([0,8.8,s*52,132,.35,6]);for(let i=0;i<7;i++)rail.push([(i-3)*21,4.4,s*54,.25,8.8,.25]);
 for(let i=0;i<13;i++)ads.push([(i-6)*10,.85,s*37.5,9.6,1.7,.24]);
 }
 batch(seats,0x707e77);const support=batch(rail,0x52636a),canopy=batch(roof,0x849a9e);const adGold=batch(ads.filter((_,i)=>i%2),0xf1ce46),adBlue=batch(ads.filter((_,i)=>!(i%2)),0x174b3d);
 // Two shared procedural ad textures, no extra geometry or draw calls.
 function adTexture(bg,fg,title,subtitle){const c=document.createElement('canvas');c.width=512;c.height=96;const p=c.getContext('2d');p.fillStyle=bg;p.fillRect(0,0,512,96);p.fillStyle=fg;p.fillRect(0,0,512,4);p.fillRect(0,92,512,4);p.font='italic bold 38px Arial';p.textAlign='center';p.fillText(title,256,45);p.font='bold 17px Arial';p.fillText(subtitle,256,73);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
 adGold.material=new T.MeshLambertMaterial({color:0xffffff,map:adTexture('#e4c22e','#0b2042','FUTEBOL RAIZ 2002','A ESSÊNCIA DO FUTEBOL')});
 adBlue.material=new T.MeshLambertMaterial({color:0xffffff,map:adTexture('#102952','#f5e25d','PAIXÃO NACIONAL','BRASIL • DIA DE JOGO')});
 const technical=new T.Group();scene.add(technical);let shells=[],seatsBench=[],railsBench=[],people=[],heads=[],officials=[];for(let s of [-1,1]){let x=s*10,z=-36.2;shells.push([x,2.05,z,9,.13,2.1]);railsBench.push([x,1,z-.95,9,1.9,.12]);seatsBench.push([x,.55,z,8.1,.3,.8]);for(let i=0;i<7;i++){let q=x+(i-3)*1.05;people.push([q,1.05,z,.48,.72,.4]);heads.push([q,1.58,z,.29,.29,.29])}officials.push([s*17,.75,-35.2,.44,1.45,.4])}for(let [spec,col] of [[shells,0x9db2b9],[railsBench,0x324b57],[seatsBench,0x22363d],[people,0x354d61],[heads,0xc79a77],[officials,0xe1bd46]])technical.add(batch(spec,col));
 const detail=new T.Group();scene.add(detail);const banners=new T.Group();scene.add(banners);const bannerMaterial=new T.MeshLambertMaterial({color:0xffffff});const flags=[];for(let side of [-1,1])for(let i=0;i<9;i++){let flag=box((i-4)*13,7.1,side*49,9,1.15,.12,0xffffff);flag.material=bannerMaterial;banners.add(flag);flags.push(flag)}const tunnels=[];for(let side of [-1,1]){let t=box(0,1.8,side*41,5,3.6,3,0x25312c);tunnels.push(t)}for(let i=0;i<5;i++){let m=batch(crowd[i],[0xe8e5d1,0x1c5d49,0xa9423c,0xceb04e,0x465f96][i]);if(m)detail.add(m)}
 const lamps=[];for(let x of [-64,64])for(let z of [-47,47]){box(x,8,z,.45,16,.45,0x677982);let lamp=box(x,16,z,4,1.4,.5,0xf3eee0);lamp.material=new T.MeshLambertMaterial({color:0xf3eee0,emissive:0x000000});lamps.push(lamp)}
 for(let x of [-52.5,52.5])for(let z of [-34,34]){box(x,.8,z,.07,1.6,.07,0xf4f4df);box(x+.23,.0+1.42,z,.45,.33,.055,0xf1cf42)}
 const ends=new T.Group();scene.add(ends);for(let s of [-1,1]){let a=[];for(let row=0;row<6;row++)a.push([s*(59+row*1.35),.65+row*.8,0,1.4,.9,72]);ends.add(batch(a,0x687b70))}
 const upper=new T.Group(),arches=new T.Group(),mosaic=new T.Group();scene.add(upper,arches,mosaic);const upperSpec=[],archSpec=[],mosaicSpec=[[],[]];for(let s of [-1,1]){for(let row=0;row<4;row++)upperSpec.push([0,7.6+row*.9,s*(54+row*1.45),134,.86,1.45]);for(let i=0;i<9;i++){let x=(i-4)*15;archSpec.push([x,6.8,s*53,.38,13.6,.38],[x,13.4,s*50,.38,.38,6.2])}for(let row=0;row<3;row++)for(let i=0;i<32;i++){let x=(i-15.5)*2.9;mosaicSpec[(Math.floor(i/4)+row)%2].push([x,2.9+row*.85,s*(44+row*1.8),2.6,.63,.16])}}upper.add(batch(upperSpec,0x687b80));arches.add(batch(archSpec,0xb1c4c9));let mosaicA=batch(mosaicSpec[0],0xffffff),mosaicB=batch(mosaicSpec[1],0xece9cb);mosaicA.material=new T.MeshLambertMaterial({color:0xffffff});mosaicB.material=new T.MeshLambertMaterial({color:0xece9cb});mosaic.add(mosaicA,mosaicB);let lastKit='',lastStyle=-1,lastQuality=-1,netActive=false;function update(){let kit=club(0),key=kit[2]+':'+kit[3],quality=presentationQuality(),style=stadiumStyle();if(key!==lastKit){lastKit=key;bannerMaterial.color.set(kit[2]);mosaicA.material.color.set(kit[2]);mosaicB.material.color.set(kit[3])}if(style!==lastStyle||quality!==lastQuality){lastStyle=style;lastQuality=quality;banners.visible=!!quality;technical.visible=!!quality;canopy.visible=support.visible=style===1||style===2;tunnels.forEach(t=>t.visible=style!==0);ends.visible=!!quality&&(style===2||style===4);upper.visible=!!quality&&style===4;arches.visible=!!quality&&style===3;mosaic.visible=!!quality&&(style===1||style===2||style===4);for(let m of stripes){m.material.map=quality?pitchTexture:null;m.material.needsUpdate=true}}if(quality){let age=goalReplay.goal?simTime-goalReplay.goal.t:99,cheer=age>=0&&age<2?1.8:1;let wave=Math.sin(simTime*3)*.06*cheer;mosaic.position.y=wave;for(let i=0;i<flags.length;i++){flags[i].rotation.y=Math.sin(simTime*2.7+i*.7)*.075*cheer;flags[i].position.y=7.1+Math.sin(simTime*3+i*.6)*.065*cheer}}
 let g=goalReplay.goal,age=g?simTime-g.t:99,active=!!g&&age>=0&&age<1.35;if(!active&&!netActive)return;netActive=active;
 for(let n of nets){let arr=n.geometry.attributes.position.array;for(let i=0;i<arr.length;i+=3){let x=n.base[i],y=n.base[i+1],z=n.base[i+2],push=active&&Math.sign(g.x)===n.s?Math.sin(age*15)*Math.exp(-age*3.8)*.72*Math.exp(-((z-g.z)**2+(y-g.y)**2)/3)*clamp((Math.abs(x)-52.5)/2.2,0,1):0;arr[i]=x+n.s*push;arr[i+1]=y;arr[i+2]=z}n.geometry.attributes.position.needsUpdate=true}
 }
 return {detail,lamps,update};
}
