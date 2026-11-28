'use strict';
// Shared low-poly geometries and cached materials; animated joint groups.
function buildThreeActors(T,scene){
 const geos={box:new T.BoxGeometry(1,1,1),head:new T.IcosahedronGeometry(1,1),limb:new T.CylinderGeometry(.45,.55,1,6),ball:new T.IcosahedronGeometry(.22,2),patch:new T.CircleGeometry(.078,5),shadow:new T.CircleGeometry(1,18),marker:new T.ConeGeometry(.20,.30,3)};
 const mats=new Map();function mat(color){if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));return mats.get(color)}
 function mesh(parent,geo,color,x,y,z,w,h,d){let o=new T.Mesh(geos[geo],mat(color));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
 function group(parent,x,y,z){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 const rigs=new Map();
 function rig(id){let root=group(scene,0,0,0),body=group(root,0,0,0),shirt=mesh(body,'box',0x247d46,0,1.28,0,.52,.48,.32),shorts=mesh(body,'box',0xf5f5ec,0,.91,0,.46,.28,.32),head=mesh(body,'head',0xbd895f,0,1.69,0,.14,.18,.14),hair=mesh(body,'head',0x292522,0,1.77,-.025,.145,.09,.14),legs=[],arms=[],skin=[head];
 for(let s of [-1,1]){let leg=group(body,s*.14,.87,0),thigh=mesh(leg,'limb',0xf5f5ec,0,-.16,0,.21,.34,.23),knee=group(leg,0,-.34,0),shin=mesh(knee,'limb',0xecece2,0,-.17,0,.145,.34,.15);mesh(knee,'box',0x202725,0,-.35,.055,.16,.13,.29);legs.push({leg,knee,thigh,shin});
 let arm=group(body,s*.31,1.43,0),sleeve=mesh(arm,'limb',0x247d46,0,-.09,0,.17,.21,.18),fore=mesh(arm,'limb',0xbd895f,0,-.28,0,.12,.23,.13);arms.push({arm,sleeve});skin.push(fore)}
 const shadow=new T.Mesh(geos.shadow,new T.MeshBasicMaterial({color:0x0c2416,transparent:true,opacity:.28,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.014;shadow.scale.set(.48,.37,1);root.add(shadow);
 const marker=mesh(root,'marker',0xffde39,0,2.16,0,1,1,1);marker.rotation.z=Math.PI;marker.visible=false;
 const result={root,body,shirt,shorts,skin,legs,arms,marker};rigs.set(id,result);return result}
 const ballRoot=group(scene,0,0,0),ballMesh=mesh(ballRoot,'ball',0xf7f6ed,0,0,0,1,1,1);
 // Pentagonal patches, attached to the sphere.
 for(const v of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){let d=new T.Vector3(...v),p=new T.Mesh(geos.patch,mat(0x222a29));p.position.copy(d.clone().multiplyScalar(.207));p.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d);ballMesh.add(p)}
 let bs=new T.Mesh(geos.shadow,new T.MeshBasicMaterial({color:0x10281a,transparent:true,opacity:.30,depthWrite:false}));bs.rotation.x=-Math.PI/2;bs.scale.set(.24,.24,1);scene.add(bs);
 function sync(p,chosen){let r=rigs.get(p.id)||rig(p.id);r.root.visible=!p.sent;if(p.sent)return;let kit=p.t===2?['','','#efbd35','#232a2b']:club(p.t),keeper=p.role==='GOL',shirt=keeper?(p.t===0?'#e5b52e':'#895ad5'):kit[2],shorts=keeper?'#222e31':kit[3];if(p.t===1&&!keeper&&colorDistance(club(0)[2],shirt)<105)shirt=colorDistance(club(0)[2],'#f3e5ca')>105?'#f3e5ca':'#20242b';
 r.root.position.set(p.x,0,p.z);r.root.rotation.y=Math.atan2(p.fx,p.fz);r.shirt.material=mat(shirt);r.shorts.material=mat(shorts);r.skin.forEach(m=>m.material=mat(p.skin||'#bd895f'));r.marker.visible=chosen;
 let speed=Math.hypot(p.vx,p.vz),run=Math.min(1,speed/7),a=p.anim||0,pose=p.pose,prog=pose?clamp((simTime-pose.start)/pose.duration,0,1):1,wave=Math.sin(prog*Math.PI),kind=prog<1?pose.type:'';
 r.body.position.y=Math.abs(Math.sin(a))*run*.045+(kind==='header'?wave*.34:0);r.body.rotation.x=kind==='slide'?-wave*1.20:run*.11;
 r.legs.forEach((l,i)=>{let stride=Math.sin(a+i*Math.PI)*run*.62;l.leg.rotation.x=stride+(kind==='kick'&&i===1?-wave*1.2:0)+(kind==='slide'?wave*.85:0);l.knee.rotation.x=Math.max(0,-stride)*.65;l.thigh.material=mat(shorts)});
 r.arms.forEach((arm,i)=>{arm.sleeve.material=mat(shirt);arm.arm.rotation.x=-Math.sin(a+i*Math.PI)*run*.46-(kind==='catch'?wave*1.7:0);arm.arm.rotation.z=(i?1:-1)*(kind==='catch'?.55:.10)});
 }
 function update(dt){let ids=new Set();for(let p of players){ids.add(p.id);sync(p,p.id===selected)}ids.add(referee.id);sync(referee,false);for(let [id,r] of rigs)if(!ids.has(id))r.root.visible=false;
 ballRoot.position.set(ball.x||0,Math.max(.22,ball.y||.22),ball.z||0);ballMesh.rotation.x+=(ball.vz||0)*dt/.22;ballMesh.rotation.z-=(ball.vx||0)*dt/.22;bs.position.set(ball.x||0,.017,ball.z||0);bs.material.opacity=.28/(1+Math.max(0,(ball.y||.22)-.22)*.5);
 }
 return {update};
}
