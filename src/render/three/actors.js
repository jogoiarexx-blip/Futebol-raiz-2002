'use strict';
// Shared low-poly geometries and cached materials; animated joint groups.
function buildThreeActors(T,scene){
 const geos={box:new T.BoxGeometry(1,1,1),head:new T.IcosahedronGeometry(1,1),limb:new T.CylinderGeometry(.45,.55,1,6),ball:new T.IcosahedronGeometry(.22,2),patch:new T.CircleGeometry(.078,5),shadow:new T.CircleGeometry(1,18),marker:new T.ConeGeometry(.20,.30,3)};
 const mats=new Map(),shirtMats=new Map();function jersey(color,num){let key=color+':'+num;if(!shirtMats.has(key)){if(shirtMats.size>=128){for(let [k,m] of shirtMats){if([...rigs.values()].some(r=>r.shirt.material===m||r.skinned?.parts.some(o=>o.material===m)))continue;m.map.dispose();m.dispose();shirtMats.delete(k);break}}shirtMats.set(key,new T.MeshLambertMaterial({map:makeShirtTexture(T,color,num),color:0xffffff}))}return shirtMats.get(key)}function mat(color){if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));return mats.get(color)}
 function mesh(parent,geo,color,x,y,z,w,h,d){let o=new T.Mesh(geos[geo],mat(color));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
 function group(parent,x,y,z){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 const rigs=new Map(),shadowMat=new T.MeshBasicMaterial({color:0x0c2416,transparent:true,opacity:.36,map:makeActorShadow(T),depthWrite:false});
 // One dynamic draw for all projected player shadows. Ball opacity is independent.
 const shadows=new T.InstancedMesh(geos.shadow,shadowMat,32);
 shadows.frustumCulled=false;shadows.count=0;
 shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(shadows);
 const shadowMatrix=new T.Matrix4();
 function rig(id){let root=group(scene,0,0,0),body=group(root,0,0,0),shirt=mesh(body,'box',0x247d46,0,1.28,0,.52,.48,.32),shorts=mesh(body,'box',0xf5f5ec,0,.91,0,.46,.28,.32),head=mesh(body,'head',0xbd895f,0,1.69,0,.14,.18,.14),hair=mesh(body,'head',0x292522,0,1.77,-.025,.145,.09,.14),legs=[],arms=[],skin=[head];
 for(let s of [-1,1]){let leg=group(body,s*.14,.87,0),thigh=mesh(leg,'limb',0xf5f5ec,0,-.16,0,.21,.34,.23),knee=group(leg,0,-.34,0),shin=mesh(knee,'limb',0xecece2,0,-.17,0,.145,.34,.15);let boot=mesh(knee,'box',0x202725,0,-.35,.055,.16,.13,.29);legs.push({leg,knee,thigh,shin,boot});
 let arm=group(body,s*.31,1.43,0),sleeve=mesh(arm,'limb',0x247d46,0,-.09,0,.17,.21,.18),fore=mesh(arm,'limb',0xbd895f,0,-.28,0,.12,.23,.13);arms.push({arm,sleeve});skin.push(fore)}
 const shadow=new T.Object3D();shadow.rotation.x=-Math.PI/2;
 const marker=mesh(root,'marker',0xffde39,0,2.16,0,1,1,1);marker.rotation.z=Math.PI;marker.visible=false;
 const nose=mesh(body,'head',0xbd895f,0,1.68,.133,.048,.065,.06),eyes=[];for(let side of [-1,1])eyes.push(mesh(body,'box',0x302a27,side*.055,1.71,.131,.035,.019,.018));
 const low=group(root,0,0,0),lowShirt=mesh(low,'box',0x247d46,0,1.17,0,.56,.67,.32),lowHead=mesh(low,'head',0xbd895f,0,1.66,0,.14,.18,.14),lowLegs=[];for(let side of [-1,1]){let leg=group(low,side*.14,.85,0),part=mesh(leg,'box',0xf5f5ec,0,-.38,0,.20,.74,.21);lowLegs.push({leg,part})}low.visible=false;
 const result={root,body,shirt,shorts,skin:[...skin,nose],legs,arms,marker,hair,eyes,nose,shadow,low,lowShirt,lowHead,lowLegs};rigs.set(id,result);return result}
 const ballRoot=group(scene,0,0,0),ballMesh=mesh(ballRoot,'ball',0xf7f6ed,0,0,0,1,1,1);
 // Pentagonal patches, attached to the sphere.
 for(const v of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){let d=new T.Vector3(...v),p=new T.Mesh(geos.patch,mat(0x222a29));p.position.copy(d.clone().multiplyScalar(.207));p.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d);ballMesh.add(p)}
 let bs=new T.Mesh(geos.shadow,new T.MeshBasicMaterial({color:0x10281a,transparent:true,opacity:.30,depthWrite:false}));bs.rotation.x=-Math.PI/2;bs.scale.set(.24,.24,1);scene.add(bs);
 // The save uses the articulated rig at every LOD so both gloves follow the live ball.
 function saveRig(r,p,m){
  if(!r.catchRig){
   const groupRoot=group(r.root,0,0,0);
   const arms=[-1,1].map(()=>({
    upper:mesh(groupRoot,'limb',0x247d46,0,0,0,1,1,1),
    lower:mesh(groupRoot,'limb',0xe6e9dc,0,0,0,1,1,1),
    glove:mesh(groupRoot,'head',0xfff5c8,0,0,0,.115,.14,.11)
   }));
   r.catchRig={groupRoot,arms,axis:new T.Vector3(0,1,0),vec:new T.Vector3()};
  }
  const {groupRoot,arms,axis,vec}=r.catchRig;
  groupRoot.visible=true;
  const angle=m.front*m.tilt,sn=Math.sin(angle),cs=Math.cos(angle);
  const cx=-m.front*m.oz,cz=m.front*m.ox;
  r.body.scale.set(1,1,1);r.body.rotation.x=0;r.body.rotation.z=angle;
  r.body.position.set(cx+.89*sn,m.hip-.89*cs,cz);
  function link(o,a,b,width){
   vec.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
   o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
   o.scale.set(width,Math.max(.01,vec.length()),width);
   o.quaternion.setFromUnitVectors(axis,vec.normalize());
  }
  arms.forEach(({upper,lower,glove},i)=>{
   r.arms[i].arm.visible=false;upper.material=r.shirt.material.map? r.arms[i].sleeve.material:r.shirt.material;
   const sign=i?1:-1,shoulder=[cx+sign*.3*cs-.54*sn,m.hip+.54*cs+sign*.3*sn,cz];
   const world=keeperHand(p,m,-sign*m.front);
   const target=[-m.front*(world[2]-p.z),world[1],m.front*(world[0]-p.x)];
   const hand=[sign*.34,.98,.09].map((v,k)=>v+(target[k]-v)*m.grip);
   const elbow=shoulder.map((v,k)=>(v+hand[k])*.5);
   elbow[0]+=sign*.065;elbow[1]-=.09;
   link(upper,shoulder,elbow,.18);link(lower,elbow,hand,.14);
   glove.position.set(...hand);
   r.legs[i].leg.rotation.x=-m.stretch*(.63+sign*.21);
   r.legs[i].knee.rotation.x=m.stretch*1.36;
  });
 }
 function sync(p,chosen,dt){let r=rigs.get(p.id)||rig(p.id);r.root.visible=!p.sent;if(p.sent)return;let kit=p.t===2?['','','#efbd35','#232a2b']:club(p.t),keeper=p.role==='GOL',shirt=keeper?(p.t===0?'#e5b52e':'#895ad5'):kit[2],shorts=keeper?'#222e31':kit[3];if(p.t===1&&!keeper&&colorDistance(club(0)[2],shirt)<105)shirt=colorDistance(club(0)[2],'#f3e5ca')>105?'#f3e5ca':'#20242b';
 r.root.position.set(p.x,0,p.z);const save=keeper&&p.pose?keeperMotion(p):null;
 if(r.catchRig){r.catchRig.groupRoot.visible=false;r.body.position.set(0,0,0);for(const a of r.arms)a.arm.visible=true}
 r.root.rotation.y=save?save.front*Math.PI/2:Math.atan2(p.fx,p.fz);let detail=presentationQuality(),distance=Math.hypot(p.x-camX,p.z-camZ),useLow=!save&&!chosen&&(distance>(detail?33:15)||(r.low.visible&&distance>(detail?29:12)));r.body.visible=!useLow;r.low.visible=useLow;if(r.skinned)r.skinned.model.visible=false;r.marker.visible=chosen;r.marker.material=mat(controlColor(p));r.shadow.visible=detail||chosen;let body=visualAthlete(p),angle=r.root.rotation.y,sx=settings.night?.19:.65,sz=settings.night?.12:-.45;let lx=Math.cos(angle)*sx-Math.sin(angle)*sz,lz=Math.sin(angle)*sx+Math.cos(angle)*sz;r.shadow.position.set(lx*.48,.014,lz*.48);r.shadow.rotation.z=Math.atan2(-lz,lx);r.shadow.scale.set((settings.night?.78:1.2)*body.height,.49*body.width,1);if(r.shadow.visible&&shadows.count<shadows.instanceMatrix.count){
  r.root.updateMatrix();r.shadow.updateMatrix();
  shadowMatrix.multiplyMatrices(r.root.matrix,r.shadow.matrix);
  shadows.setMatrixAt(shadows.count++,shadowMatrix);
 }
 r.low.scale.set(body.width,body.height,body.width);r.marker.position.y=2.16*body.height;
 if(!save&&detail&&!useLow&&(chosen||distance<(performanceScale()<.85?15:23)||phase==='shootout')){if(!r.skinned&&raizModels.status==='ready'){try{r.skinned=buildSkinnedPlayer(T,r.root)}catch(e){raizModels.status='failed';console.warn('Rig GLB indisponível',e)}}if(r.skinned&&raizModels.status==='ready'){try{if(syncSkinnedPlayer(r,p,shirt,shorts,mat,jersey,dt)){r.body.visible=false;r.low.visible=false;return}}catch(e){r.skinned.model.visible=false;raizModels.status='failed';console.warn('Animação GLB indisponível',e)}}}
 if(useLow){r.lowShirt.material=mat(shirt);r.lowHead.material=mat(p.skin||'#bd895f');let run=Math.min(1,Math.hypot(p.vx,p.vz)/7),a=p.anim||0,dribble=ball.owner===p.id&&p.role!=='GOL'&&p.t!==2;r.low.position.y=Math.abs(Math.sin(a))*run*.04;for(let i=0;i<2;i++){let l=r.lowLegs[i];l.part.material=mat(shorts);l.leg.rotation.x=Math.sin(a+i*Math.PI)*run*(dribble?.34:.50)}return}
 r.shirt.material=detail&&p.t!==2?jersey(shirt,p.num):mat(shirt);r.shorts.material=mat(shorts);r.skin.forEach(m=>m.material=mat(p.skin||'#bd895f'));r.marker.visible=chosen;r.marker.material=mat(controlColor(p));let variant=((p.athlete??p.id)%5+5)%5,bootColor=['#202725','#e4e8df','#b44036','#d4b849','#2f4d7c'][variant];r.body.scale.set(body.width,body.height,body.width);r.hair.visible=!!body.hair;r.hair.scale.set(.145,.065+variant*.018,.14);r.hair.material=mat(['#292522','#30221b','#181819','#61452e','#37281e'][variant]);let near=detail&&distance<25;r.nose.visible=!!near;r.eyes.forEach(e=>e.visible=!!near);
 let speed=Math.hypot(p.vx,p.vz),run=Math.min(1,speed/7),a=p.anim||0,pose=p.pose,prog=pose?clamp((simTime-pose.start)/pose.duration,0,1):1,wave=Math.sin(prog*Math.PI),kind=prog<1?pose.type:'',dribble=ball.owner===p.id&&p.role!=='GOL'&&p.t!==2;
 r.body.position.y=Math.abs(Math.sin(a))*run*.045+(kind==='bicycle'?wave*.42:kind==='header'?wave*.34:kind==='celebrate'?Math.abs(Math.sin(prog*Math.PI*4))*.18:0);r.body.rotation.x=kind==='bicycle'?-wave*1.35:kind==='slide'?-wave*1.20:kind==='shield'?-.18:run*.11;r.body.rotation.z=kind==='dive'?-(pose?.dir||1)*wave*1.25:kind==='shield'?wave*.18:kind==='elastic'||kind==='cutback'?wave*.14:kind==='catch'?wave*.12:0;
 r.legs.forEach((l,i)=>{let activeFoot=i===(pose?.foot===-1?0:1),skill=kind==='stepover'?Math.sin(prog*Math.PI*2+i*Math.PI)*.38:kind==='elastic'&&activeFoot?Math.sin(prog*Math.PI*2)*.25:kind==='cutback'&&activeFoot?-wave*.68:kind==='burst'?wave*(i===1?-.75:.55):kind==='tackle'&&i===1?-wave*.7:0;let stride=Math.sin(a+i*Math.PI)*run*(dribble?.42:.62)+skill;l.leg.rotation.z=activeFoot&&kind==='stepover'?wave*(i===1?-.32:.32):activeFoot&&kind==='elastic'?Math.sin(prog*Math.PI*2)*.25:0;l.leg.rotation.x=stride+(['kick','volley','bicycle','pass','receive'].includes(kind)&&i===(pose?.foot===-1?0:1)?-wave*(kind==='receive'?.35:kind==='pass'?.75:1.2):0)+(kind==='slide'?wave*(i===1?1.05:.38):0);l.knee.rotation.x=Math.max(0,-stride)*.65;l.thigh.material=mat(shorts);l.boot.material=mat(bootColor)});
 r.arms.forEach((arm,i)=>{arm.sleeve.material=mat(shirt);arm.arm.rotation.x=kind==='throwready'?-2.62:kind==='throwin'?-2.62*(1-prog):-Math.sin(a+i*Math.PI)*run*.46-(kind==='catch'||kind==='keeperparry'||kind==='keeperhigh'||kind==='keeperlow'||kind==='dive'||kind==='celebrate'?wave*1.7:0);arm.arm.rotation.z=(i?1:-1)*(kind==='catch'||kind==='keeperhigh'||kind==='keeperlow'||kind==='dive'||kind==='celebrate'?.85:kind==='shield'?.48:kind==='throwready'||kind==='throwin'?.18:.10)});
 if(save)saveRig(r,p,save);
 }
 function update(dt){shadows.count=0;let ceremony=phase==='ceremony';for(let r of rigs.values())r.root.visible=false;for(let p of players)sync(p,!ceremony&&controlledMarker(p),dt);if(!ceremony)sync(referee,false,dt);shadows.visible=shadows.count>0;
 if(shadows.visible)shadows.instanceMatrix.needsUpdate=true;
 ballRoot.visible=bs.visible=!ceremony;
 ballRoot.position.set(ball.x||0,Math.max(.22,ball.y||.22),ball.z||0);ballMesh.rotation.x+=(ball.vz||0)*dt/.22;ballMesh.rotation.z-=(ball.vx||0)*dt/.22;bs.position.set(ball.x||0,.017,ball.z||0);bs.material.opacity=.28/(1+Math.max(0,(ball.y||.22)-.22)*.5);
 }
 function dispose(){for(let r of rigs.values()){if(r.skinned){r.skinned.mixer.stopAllAction();r.skinned.mixer.uncacheRoot(r.skinned.model)}}// Scene traversal owns attached GPU assets; dispose only cache entries not attached.
let attached=new Set();scene.traverse(o=>{if(o.material)for(let m of Array.isArray(o.material)?o.material:[o.material])attached.add(m)});for(let m of shirtMats.values())if(!attached.has(m)){m.map?.dispose();m.dispose()}for(let m of mats.values())if(!attached.has(m))m.dispose();rigs.clear();shirtMats.clear();mats.clear()}
 return {update,dispose};
}
