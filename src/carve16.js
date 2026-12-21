import * as T from 'three';
export function slope16(height,p,theta){
 const x=p.x,z=p.z,s=Math.sin(theta),c=Math.cos(theta),r=1.25;
 const grade=(height(x-r*s,z+r*c)-height(x+r*s,z-r*c))/(2*r);
 const side=(height(x-r*c,z-r*s)-height(x+r*c,z+r*s))/(2*r);
 return {grade,side,cos:1/Math.sqrt(1+grade*grade)};
}
export function carve16(m,dt,x,z,snow,grade,side){
 const clamp=T.MathUtils.clamp,v=m.speed,brake=z>.45;
 const push=z<-.25&&v<6.5&&!brake;
 const turn=clamp(x,-1,1);
 m.edge=T.MathUtils.damp(m.edge,turn,7,dt);
 const edge=Math.abs(m.edge),drag=snow?.046:.41;
 const slip=clamp(side/(1+Math.abs(grade)),-1,1);
 const rate=Math.min(2.55,(10+6*edge)/Math.max(1,v));
 m.heading+=dt*(m.edge*rate+slip*(1-edge)*.56*Math.min(1,v/2));
 const force=9.81*grade/Math.hypot(1,grade)+(push?4.3:0);
 const loss=9.81*drag/Math.hypot(1,grade)+.004*v*v+edge*v*.12+(brake?12+v*.3:0);
 m.speed=clamp(v+(force-loss)*dt,0,39);
 return {brake,push};
}
export function tracks16(scene,height){
 const tracks=new T.InstancedMesh(new T.BoxGeometry(1,.012,.062),new T.MeshBasicMaterial({color:'#7b9bb5',transparent:true,opacity:.44,depthWrite:false}),384);
 tracks.frustumCulled=false;tracks.count=0;scene.add(tracks);
 const o=new T.Object3D();let last,index=0;
 return (p,active)=>{
  if(!active){last=null;return}
  const {x,z}=p;
  if(last){
   const dx=x-last.x,dz=z-last.z,d=Math.hypot(dx,dz);
   if(d<.28)return;
   if(d<5)for(const s of [-.15,.15]){
    const u=dz/d*s,v=-dx/d*s,y=height(x+u,z+v),h=height(last.x+u,last.z+v);
    o.position.set(x-dx/2+u,(y+h)/2+.038,z-dz/2+v);
    o.rotation.set(0,Math.atan2(-dz,dx),Math.atan2(y-h,d),'YXZ');
    o.scale.x=Math.hypot(d,y-h)+.05;o.updateMatrix();
    tracks.setMatrixAt(index,o.matrix);index=(index+1)%384;
    tracks.count=Math.min(384,tracks.count+1);tracks.instanceMatrix.needsUpdate=true;
   }
  }
  last={x,z};
 };
}
