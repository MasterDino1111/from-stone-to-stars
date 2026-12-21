import * as T from 'three';
const obj=new T.Object3D(),tint=new T.Color(),up=new T.Vector3(0,1,0);
let drops,pool,line,clock=0,next=0,last,prints=[],rapids=[];
export function swing(p,keys,dt,ground){
 const v=p.vine170;
 if(!v)return;
 const drive=(keys.KeyW?1:0)-(keys.KeyS?1:0);
 v.length=T.MathUtils.clamp(v.length+dt*((keys.KeyQ?1:0)-(keys.Space?1:0))*2,1,4.4);
 v.speed+=dt*(drive*1.6-9.81*Math.sin(v.angle)/v.length-.26*v.speed);
 v.angle=T.MathUtils.clamp(v.angle+dt*v.speed,-1.28,1.28);
 if(Math.abs(v.angle)>=1.28)v.speed*=-.3;
 const dx=Math.sin(v.angle)*v.length,x=v.x+dx*Math.cos(v.face),z=v.z-dx*Math.sin(v.face);
 p.pos.set(x,Math.max(ground(x,z),v.y-v.length*Math.cos(v.angle)-1.54),z);
 p.visY=p.pos.y;p.vy=0;p.speed=0;p.obj.position.copy(p.pos);
 p.armL.rotation.z=p.armR.rotation.z=2.85-v.angle*.38;
 p.legL.rotation.z=p.legR.rotation.z=v.angle*.56;
}
export function nature(scene,w,p,sky,dt,ground,fresh,particles,enabled,trees,wave){
 if(!pool){
  pool=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({roughness:.68}),680);
  line=new T.Mesh(new T.CylinderGeometry(.023,.03,1,6),new T.MeshLambertMaterial({color:0x637534}));
  pool.count=0;pool.frustumCulled=false;scene.add(pool,line);
 }
 if(!drops&&p.first70&&sky.rain>.15){
  drops=document.createElement('div');drops.id='rain180';
  for(let i=0;i<25;i++){
   const bead=document.createElement('i');
   bead.style.cssText='left:'+((i*59)%101)+'%;top:'+((i*41)%98)+'%;animation-delay:-'+(i%9*.4)+'s;animation-duration:'+(2+i%5)+'s';
   drops.append(bead);
  }
  document.body.append(drops);
 }
 if(drops)drops.hidden=!(enabled&&p.first70&&sky.rain>.15&&!sky.wx?.snow&&!p.swimming&&!w.roofs?.has(Math.floor(p.pos.x)+','+Math.floor(p.pos.z)));
 pool.visible=enabled;line.visible=enabled&&!!p.vine170;
 if(!enabled){p.vine170=null;return}
 const v=p.vine170;
 if(v){
  const a=new T.Vector3(v.x,v.y,v.z),b=p.pos.clone();b.y+=1.54;
  line.position.lerpVectors(a,b,.5);line.scale.y=a.distanceTo(b);
  line.quaternion.setFromUnitVectors(up,a.sub(b).normalize());
 }
 clock+=dt;if(clock<next)return;next=clock+.17;
 pool.count=0;
 function piece(col,x,y,z,r,h,l,yaw=0,tilt=0){
  if(pool.count>=680)return;
  obj.position.set(x,y,z);obj.scale.set(r,h,l);obj.rotation.set(0,yaw,tilt,'YXZ');obj.updateMatrix();
  pool.setMatrixAt(pool.count,obj.matrix);pool.setColorAt(pool.count++,tint.set(col));
 }
 const {x,y,z}=p.pos;
 if(wave)for(let i=0;i<52;i++){
  const a=i*2.4,u=wave.x+wave.radius*Math.cos(a),v=wave.z+wave.radius*Math.sin(a);
  const h=ground(u,v);
  if(h<=wave.y+1.8)piece(i%4?0x579ab0:0xb1dce6,u,h+.15,v,1.55,.5,1.63,a);
 }
 if(!p.vehicle&&p.onGround&&p.speed>.3&&(!last||last.distanceTo(p.pos)>.58)&&Math.abs(y-ground(x,z))<.13&&y>0){
  const d=prints.length%2?.11:-.11,px=x+d*Math.sin(p.face),pz=z+d*Math.cos(p.face);
  prints.push({x:px,y:ground(px,pz)+.017,z:pz,face:p.face,t:clock});
  last=p.pos.clone();
 }
 prints=prints.filter(a=>clock-a.t<16).slice(-70);
 for(const a of prints)piece(sky.wx?.snow?0xb4c3d3:sky.rain>.2?0x493827:0x767447,a.x,a.y,a.z,.145,.014,.063,a.face);
 for(const n of w.nodesNear('baum',x,z,22)){
  const u=n.x+.5,j=n.z+.5,h=n.obj.position.y,r=n.obj.scale.y;
  if(r<.36||!n.obj.visible)continue;
  if(!trees?.[n.idx]){
  if(n.idx%7===0){
   for(let i=-1;i<=1;i++)piece(0xd19434,u+.27*r,h+(1.36+i*.11)*r,j,(.23-.06*i*i)*r,.12*r,.18*r);
   piece(0x492907,u+.455*r,h+1.34*r,j,.05*r,.048*r,.051*r);
   for(let i=0;i<3;i++)piece(0xfaca4a,u+.49*r+Math.sin(clock*4+i)*.29,h+1.37*r+.22*Math.cos(clock*5+i),j+.3*Math.sin(clock*3+i),.039,.02,.026);
  }else for(let i=0;i<3;i++){
   const a=n.idx+i*2.1;
   piece(i?0xc74e25:0xfdbc26,u+Math.cos(a)*.71*r,h+(1.78+.12*i)*r,j+Math.sin(a)*.71*r,.087*r,.102*r,.087*r);
  }
  }
  if(!n.tropical)continue;
  if(sky.day<.35){
   for(let j=0;j<3;j++){
    const u=n.x-.26+j*.17,z=n.z+.1+j*.14,y=ground(u,z);
    piece(0xabcabd,u,y+.11,z,.035,.13,.035);
    piece(0x3ae9ca,u,y+.24,z,.122,.07,.12);
   }
   if(n.idx%3===1)particles.emit('glow',1,{x:u+Math.sin(clock+n.idx),y:h+1+.3*Math.cos(clock),z:j},()=>({vx:.15,vz:.11,vy:.12,g:0,life:1.1,size:.08,r:.6,gg:1,b:.3}));
  }
  const px=u+1.26,pz=j+.8,py=ground(px,pz);
  for(let i=0;i<8;i++){
   const a=i*.785;
   piece(i%2?0x378548:0x579637,px+.29*Math.cos(a),py+.24,pz-.29*Math.sin(a),.43,.043,.113,a,.38);
  }
  if(n.idx%3===0)for(let i=0;i<4;i++)piece(0xe977c1,px+.09*Math.cos(i*1.57),py+.51,pz+.09*Math.sin(i*1.57),.1,.06,.065,i*1.57);
  else for(let i=0;i<5;i++)piece(0x859b32,px,py+.25+i*.47,pz,.087,.29,.087);
 }
 if(sky.rain>.32&&!sky.wx?.snow)for(let i=0;i<24;i++){
  const px=Math.floor(x/24)*24+(i*7%29)-3,pz=Math.floor(z/24)*24+(i*11%31)-4,py=ground(px,pz);
  if(py>.1&&Math.abs(py-ground(px+.6,pz))<.03&&Math.abs(py-ground(px,pz+.4))<.03&&!w.at(px,pz))
   piece(0x699099,px,py+.014,pz,.74,.022,.44,i);
 }
 if(Math.floor(clock)!==Math.floor(clock-.17)){
  rapids=[];
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const u=x+i*3,t=z+j*3;
   if(!fresh(u,t))continue;
   const h=ground(u,t);
   if(h>.1&&Math.abs(h-ground(u+1,t))+Math.abs(h-ground(u,t+1))>.29)rapids.push({x:u,y:h+.18,z:t});
  }
 }
 for(const pos of rapids.slice(0,7))particles.emit('soft',3,pos,()=>({vx:Math.random()-.5,vz:Math.random()-.5,vy:1.3,g:6,life:.65,size:.33,r:.75,gg:.95,b:1}));
 pool.instanceMatrix.needsUpdate=true;if(pool.instanceColor)pool.instanceColor.needsUpdate=true;
}

// The terminal and the pilot share a trip. Draw only the local walk to or from it.
let passengers=[],lastTrip='',started=0;
export function boarding(scene,w,p,s,sky,enabled,person){
 const r=s.journey.port162?.trip;
 const terminal=r&&w.byId(r.landed?r.to:r.from);
 const visible=enabled&&terminal&&(!r.air||r.landed)&&Math.hypot(p.pos.x-terminal.x,p.pos.z-terminal.z)<65;
 for(const a of passengers)a.g.visible=false;
 if(!visible){lastTrip='';return}
 const plane=r.landed?r.arrival:w.buildings.find(v=>(r.heli&&['helikopter','rettung162'].includes(v.type)||r.plane&&['jet','cargo162','flieger','doppel162','raumgleiter'].includes(v.type))&&Math.hypot(v.x-terminal.x,v.z-terminal.z)<30);
 if(!plane)return;
 const key=[r.from,r.to,r.landed].join('/');
 if(lastTrip!==key){started=sky.time;lastTrip=key}
 while(passengers.length<3){
  const a=person(passengers.length+24,false);scene.add(a.g);passengers.push(a);
 }
 const x=terminal.x+1.5,z=terminal.z+3.5,dx=plane.x+.5-x,dz=plane.z+1-z,d=Math.max(1,Math.hypot(dx,dz));
 passengers.forEach((a,i)=>{
  const t=Math.max(0,sky.time-started-i*.82)*1.9/d;if(t>=1)return;
  const f=r.landed?1-t:t;
  const u=x+f*dx,v=z+f*dz;
  a.g.visible=true;a.g.position.set(u,w.ground(u,v),v);a.g.rotation.y=Math.atan2(-dz,dx)+(r.landed?Math.PI:0);
  const step=Math.sin(t*d*5)*.55;
  a.legL.root.rotation.z=a.armR.root.rotation.z=step;
  a.legR.root.rotation.z=a.armL.root.rotation.z=-step;
 });
}
