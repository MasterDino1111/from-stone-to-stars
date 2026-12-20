import * as THREE from 'three';

// The GLB stores five siblings, with the torso origin at the feet.
// Keep the authored attachment space for tools, but animate about the hips.
export function bindSuit(actor){
 const torso=actor.torso=actor.body;
 const pivot=new THREE.Group();
 pivot.name='suit_hips';
 actor.hipHeight=(actor.legL.position.y+actor.legR.position.y)/2;
 pivot.position.y=actor.hipHeight;
 torso.parent.add(pivot);
 pivot.add(torso);
 torso.position.y=-actor.hipHeight;
 actor.body=pivot;
 const seal=new THREE.SphereGeometry(1,10,7);
 const rubber=new THREE.MeshStandardMaterial({color:0x36455b,roughness:.68});
 for(const limb of [actor.armL,actor.armR,actor.legL,actor.legR]){
   torso.add(limb);
   const shoulder=limb===actor.armL||limb===actor.armR;
   const socket=new THREE.Mesh(seal,rubber);
   socket.position.copy(limb.position);
   if(shoulder)socket.position.z*=.87;
   socket.scale.set(.096,.098,shoulder?.115:.098);
   torso.add(socket);
 }
}

// Generate two bend poses from the original GLB rest pose. Only the player's
// geometry is cloned. The renderer interpolates the poses on the GPU.
export function joint(part,pivot,direction){
 const meshes=[];
 part.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry=o.geometry.clone();
   const p=g.attributes.position;
   g.morphAttributes.position=[.6,1.2].map(angle=>{
     const bent=p.clone();
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i)-pivot;
       const a=direction*angle*THREE.MathUtils.smoothstep(-y,-.065,.065);
       bent.setXY(i,x*Math.cos(a)-y*Math.sin(a),pivot+x*Math.sin(a)+y*Math.cos(a));
     }
     return bent;
   });
   o.updateMorphTargets();meshes.push(o);
 });
 return angle=>{
   const t=THREE.MathUtils.clamp(angle/.6,0,2);
   for(const o of meshes){o.morphTargetInfluences[0]=1-Math.abs(1-t);o.morphTargetInfluences[1]=Math.max(0,t-1);}
 };
}
export function animateRig(p,dt,ground,wet,landing,world){
 if(!p.joints||dt<=0)return;
 const [kl,kr,el,er]=p.joints;
 p.turn=THREE.MathUtils.damp(p.turn||0,THREE.MathUtils.clamp((p.face-(p.lastFace??p.face))/dt,-5,5),9,dt);
 p.lastFace=p.face;
 p.run=THREE.MathUtils.damp(p.run||0,p.sprint&&ground?p.speed:0,7,dt);
 const run=p.run,v=p.speed,phase=p.walk;
 const dip=Math.sin(Math.PI*Math.max(0,landing)/.25);
 p.body.rotation.x=0;p.body.rotation.y=0;
 if(wet&&!p.emote&&p.swimming){
   const u=Math.sin(p.stroke),k=Math.sin(2*p.stroke);
   kl(.32+.25*k);kr(.32-.25*k);el(.57-.34*u);er(.57+.34*u);return;
 }
 if(p.emote||wet){for(const bend of p.joints)bend(0);return;}
 const lift=THREE.MathUtils.clamp(p.vy/6,-1,1);
 for(const [side,leg,arm,knee,elbow] of [[1,p.legL,p.armL,kl,el],[-1,p.legR,p.armR,kr,er]]){
   const swing=Math.sin(phase)*side,up=Math.max(0,side*Math.cos(phase));
   let rise=0;
   if(world&&ground&&!wet&&!p.vehicle&&!p.emote){
     const x=p.pos.x+Math.cos(p.face)*swing*.29*v+Math.sin(p.face)*side*.14;
     const z=p.pos.z-Math.sin(p.face)*swing*.29*v+Math.cos(p.face)*side*.14;
     rise=THREE.MathUtils.clamp(world.surface(x,z,p.pos.y)-p.pos.y,0,.32);
   }
   leg.userData.step=THREE.MathUtils.damp(leg.userData.step||0,rise,18,dt);
   const bend=ground ?leg.userData.step*3.4+ .08+v*up*(.58+.46*run)+dip*.86:.53+.32*side+.2*lift;
   knee(bend);elbow(p.swing>0||p.windup>0?0:.1+run*.88+v*.14);
   leg.rotation.z=ground?swing*v*(.53+.25*run)+bend*.48:(side*.4+.4*lift)+bend*.5;
   if(ground&&v>.04&&!p.swing)arm.rotation.z=-swing*v*(.58+run*.32)-run*.42+dip*.58;
   if(!ground)arm.rotation.z=.93-.56*lift;
 }
 p.body.rotation.x=p.turn*.028*v;
 p.body.rotation.y=.11*Math.sin(phase)*v;
 p.body.rotation.z=-.07*v-.13*run-.14*dip+(ground?0:-.09*lift);
 p.obj.position.y-=dip*.105;
 if(p.windup>0){
   const t=1-p.windup/.76;
   const draw=THREE.MathUtils.smoothstep(t,0,.34),release=THREE.MathUtils.smoothstep(t,.34,.55),recover=THREE.MathUtils.smoothstep(t,.55,1);
   p.armR.rotation.z=(-1.9*draw+3.55*release)*(1-recover);
   p.armR.rotation.x=-.68*(1-recover);
   p.armL.rotation.z=1.2*(draw-release);
   p.body.rotation.y=(.48*draw-.8*release)*(1-recover);
   p.body.rotation.z=-.22*release*(1-recover);
   p.windup=Math.max(0,p.windup-dt);
 }
}
