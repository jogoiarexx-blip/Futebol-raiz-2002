'use strict';
// Shared low-poly geometries and cached materials; animated joint groups.
function buildThreeActors(T,scene){
 const geos={box:new T.BoxGeometry(1,1,1),head:new T.IcosahedronGeometry(1,1),limb:new T.CylinderGeometry(.45,.55,1,6),ball:new T.IcosahedronGeometry(.22,2),patch:new T.CircleGeometry(.078,5),shadow:new T.CircleGeometry(1,18),marker:new T.ConeGeometry(.20,.30,3)};
 const mats=new Map(),shirtMats=new Map();function jersey(color,num){let key=color+':'+num;if(!shirtMats.has(key)){if(shirtMats.size>=128){for(let [k,m] of shirtMats){if([...rigs.values()].some(r=>r.shirt.material===m))continue;m.map.dispose();m.dispose();shirtMats.delete(k);break}}shirtMats.set(key,new T.MeshLambertMaterial({map:makeShirtTexture(T,color,num),color:0xffffff}))}return shirtMats.get(key)}function mat(color){if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));return mats.get(color)}
 function mesh(parent,geo,color,x,y,z,w,h,d){let o=new T.Mesh(geos[geo],mat(color));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
 function group(parent,x,y,z){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 const rigs=new Map(),shadowMat=new T.MeshBasicMaterial({color:0x0c2416,transparent:true,opacity:.28,depthWrite:false});
 function rig(id){let root=group(scene,0,0,0),body=group(root,0,0,0),shirt=mesh(body,'box',0x247d46,0,1.28,0,.52,.48,.32),shorts=mesh(body,'box',0xf5f5ec,0,.91,0,.46,.28,.32),head=mesh(body,'head',0xbd895f,0,1.69,0,.14,.18,.14),hair=mesh(body,'head',0x292522,0,1.77,-.025,.145,.09,.14),legs=[],arms=[],skin=[head];
 for(let s of [-1,1]){let leg=group(body,s*.14,.87,0),thigh=mesh(leg,'limb',0xf5f5ec,0,-.16,0,.21,.34,.23),knee=group(leg,0,-.34,0),shin=mesh(knee,'limb',0xecece2,0,-.17,0,.145,.34,.15);mesh(knee,'box',0x202725,0,-.35,.055,.16,.13,.29);legs.push({leg,knee,thigh,shin});
 let arm=group(body,s*.31,1.43,0),sleeve=mesh(arm,'limb',0x247d46,0,-.09,0,.17,.21,.18),fore=mesh(arm,'limb',0xbd895f,0,-.28,0,.12,.23,.13);arms.push({arm,sleeve});skin.push(fore)}
 const shadow=new T.Mesh(geos.shadow,shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.014;shadow.scale.set(.48,.37,1);root.add(shadow);
 const marker=mesh(root,'marker',0xffde39,0,2.16,0,1,1,1);marker.rotation.z=Math.PI;marker.visible=false;
 const nose=mesh(body,'head',0xbd895f,0,1.68,.133,.048,.065,.06),eyes=[];for(let side of [-1,1])eyes.push(mesh(body,'box',0x302a27,side*.055,1.71,.131,.035,.019,.018));
 const low=group(root,0,0,0),lowShirt=mesh(low,'box',0x247d46,0,1.17,0,.56,.67,.32),lowHead=mesh(low,'head',0xbd895f,0,1.66,0,.14,.18,.14),lowLegs=[];for(let side of [-1,1]){let leg=group(low,side*.14,.85,0),part=mesh(leg,'box',0xf5f5ec,0,-.38,0,.20,.74,.21);lowLegs.push({leg,part})}low.visible=false;
 const result={root,body,shirt,shorts,skin:[...skin,nose],legs,arms,marker,hair,eyes,nose,shadow,low,lowShirt,lowHead,lowLegs};rigs.set(id,result);return result}
 const ballRoot=group(scene,0,0,0),ballMesh=mesh(ballRoot,'ball',0xf7f6ed,0,0,0,1,1,1);
 // Pentagonal patches, attached to the sphere.
 for(const v of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){let d=new T.Vector3(...v),p=new T.Mesh(geos.patch,mat(0x222a29));p.position.copy(d.clone().multiplyScalar(.207));p.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d);ballMesh.add(p)}
 let bs=new T.Mesh(geos.shadow,new T.MeshBasicMaterial({color:0x10281a,transparent:true,opacity:.30,depthWrite:false}));bs.rotation.x=-Math.PI/2;bs.scale.set(.24,.24,1);scene.add(bs);
 function sync(p,chosen){let r=rigs.get(p.id)||rig(p.id);r.root.visible=!p.sent;if(p.sent)return;let kit=p.t===2?['','','#efbd35','#232a2b']:club(p.t),keeper=p.role==='GOL',shirt=keeper?(p.t===0?'#e5b52e':'#895ad5'):kit[2],shorts=keeper?'#222e31':kit[3];if(p.t===1&&!keeper&&colorDistance(club(0)[2],shirt)<105)shirt=colorDistance(club(0)[2],'#f3e5ca')>105?'#f3e5ca':'#20242b';
 r.root.position.set(p.x,0,p.z);r.root.rotation.y=Math.atan2(p.fx,p.fz);let detail=presentationQuality(),distance=Math.hypot(p.x-camX,p.z-camZ),useLow=!chosen&&(distance>(detail?33:15)||(r.low.visible&&distance>(detail?29:12)));r.body.visible=!useLow;r.low.visible=useLow;r.marker.visible=chosen;r.marker.material=mat(controlColor(p));r.shadow.visible=detail||chosen;
 if(useLow){r.lowShirt.material=mat(shirt);r.lowHead.material=mat(p.skin||'#bd895f');let run=Math.min(1,Math.hypot(p.vx,p.vz)/7),a=p.anim||0;r.low.position.y=Math.abs(Math.sin(a))*run*.04;for(let i=0;i<2;i++){let l=r.lowLegs[i];l.part.material=mat(shorts);l.leg.rotation.x=Math.sin(a+i*Math.PI)*run*.50}return}
 r.shirt.material=detail&&p.t!==2?jersey(shirt,p.num):mat(shirt);r.shorts.material=mat(shorts);r.skin.forEach(m=>m.material=mat(p.skin||'#bd895f'));r.marker.visible=chosen;r.marker.material=mat(controlColor(p));let variant=(p.athlete??p.id)%5;r.body.scale.set(.96+variant*.022,.96+variant*.025,.96+variant*.022);r.hair.visible=variant!==0;r.hair.scale.set(.145,.065+variant*.018,.14);r.hair.material=mat(['#292522','#30221b','#181819','#61452e','#37281e'][variant]);let near=detail&&distance<25;r.nose.visible=!!near;r.eyes.forEach(e=>e.visible=!!near);
 let speed=Math.hypot(p.vx,p.vz),run=Math.min(1,speed/7),a=p.anim||0,pose=p.pose,prog=pose?clamp((simTime-pose.start)/pose.duration,0,1):1,wave=Math.sin(prog*Math.PI),kind=prog<1?pose.type:'';
 r.body.position.y=Math.abs(Math.sin(a))*run*.045+(kind==='header'?wave*.34:kind==='celebrate'?Math.abs(Math.sin(prog*Math.PI*4))*.18:0);r.body.rotation.x=kind==='slide'?-wave*1.20:kind==='shield'?-.18:run*.11;r.body.rotation.z=kind==='dive'?-(pose?.dir||1)*wave*1.25:kind==='shield'?wave*.18:kind==='elastic'?wave*.14:kind==='catch'?wave*.12:0;
 r.legs.forEach((l,i)=>{let stride=Math.sin(a+i*Math.PI)*run*.62+(kind==='stepover'||kind==='elastic'?Math.sin(prog*Math.PI*2+i*Math.PI)*.38:0);l.leg.rotation.x=stride+(kind==='kick'&&i===1?-wave*1.2:0)+(kind==='slide'?wave*.85:0);l.knee.rotation.x=Math.max(0,-stride)*.65;l.thigh.material=mat(shorts)});
 r.arms.forEach((arm,i)=>{arm.sleeve.material=mat(shirt);arm.arm.rotation.x=-Math.sin(a+i*Math.PI)*run*.46-(kind==='catch'||kind==='dive'||kind==='celebrate'?wave*1.7:0);arm.arm.rotation.z=(i?1:-1)*(kind==='catch'||kind==='dive'||kind==='celebrate'?.85:kind==='shield'?.48:.10)});
 }
 function update(dt){for(let p of players)sync(p,controlledMarker(p));sync(referee,false);
 ballRoot.position.set(ball.x||0,Math.max(.22,ball.y||.22),ball.z||0);ballMesh.rotation.x+=(ball.vz||0)*dt/.22;ballMesh.rotation.z-=(ball.vx||0)*dt/.22;bs.position.set(ball.x||0,.017,ball.z||0);bs.material.opacity=.28/(1+Math.max(0,(ball.y||.22)-.22)*.5);
 }
 return {update};
}
