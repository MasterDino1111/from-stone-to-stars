import * as T from 'three';
// Windrad, Taufänger, Treibholz und Stempelkasten.
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,flatShading:true,...o});
function part(g,geo,mat,x,y,z,rx=0,ry=0,rz=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;g.add(m);return m}
export function models20(tpl){
 const wood=M('#8a5a34'),dark=M('#5a3b22'),cloth=M('#e9dfc6',{side:T.DoubleSide}),stone=M('#9a948a');
 const w=new T.Group();
 for(const [x,z] of [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])part(w,new T.BoxGeometry(.14,3.3,.14),wood,x*.62,1.6,z*.62,z*.16,0,-x*.16);
 for(const y of [.8,1.8])part(w,new T.BoxGeometry(.95,.09,.95),dark,0,y,0);
 part(w,new T.BoxGeometry(1.5,.16,1.5),stone,0,.06,0);part(w,new T.BoxGeometry(.62,.5,.8),wood,0,3.35,0);part(w,new T.ConeGeometry(.6,.45,4),dark,0,3.8,0,0,Math.PI/4);
 const r=new T.Group();r.name='windrad_rotor';r.position.set(0,3.4,.52);w.add(r);
 part(r,new T.CylinderGeometry(.11,.11,.22,10).rotateX(Math.PI/2),dark,0,0,0);
 for(let i=0;i<4;i++){const a=i*Math.PI/2,b=new T.Group();b.rotation.z=a;r.add(b);part(b,new T.BoxGeometry(.07,1.5,.06),wood,0,.78,.03);part(b,new T.PlaneGeometry(.4,1.15),cloth,.22,.9,.04)}
 tpl.windrad=w;
 const t=new T.Group();
 for(const x of [-.38,.38])part(t,new T.BoxGeometry(.06,1.5,.06),wood,x,.75,-.1);
 part(t,new T.PlaneGeometry(.78,1),M('#a9d8e6',{side:T.DoubleSide,transparent:true,opacity:.6}),0,.98,-.1,-.12);
 part(t,new T.CylinderGeometry(.3,.24,.34,12),dark,0,.18,.12);part(t,new T.CylinderGeometry(.26,.26,.03,12),M('#4fb3d9',{roughness:.15}),0,.33,.12);
 tpl.taufaenger=t;
}
let drift;
export function driftwood(){
 if(!drift){
  drift=new T.Group();const bark=M('#a08a70'),cut=M('#d2b48c');
  part(drift,new T.CylinderGeometry(.17,.24,2.1,8).rotateZ(Math.PI/2),bark,0,.2,0);part(drift,new T.CylinderGeometry(.165,.165,.02,8).rotateZ(Math.PI/2),cut,1.06,.2,0);
  part(drift,new T.CylinderGeometry(.1,.15,1.5,7).rotateZ(Math.PI/2),bark,-.1,.16,.4,0,.35);part(drift,new T.CylinderGeometry(.04,.08,.8,5),bark,-.35,.5,0,.3,0,.5);
 }
 return drift.clone();
}
export function stampPost(){
 const g=new T.Group(),y=M('#f2c230'),k=M('#22333b');
 part(g,new T.CylinderGeometry(.06,.06,1.1,8),k,0,.55,0);part(g,new T.BoxGeometry(.5,.55,.36),y,0,1.3,0);part(g,new T.BoxGeometry(.56,.08,.42),k,0,1.6,0);part(g,new T.BoxGeometry(.3,.05,.02),k,0,1.38,.19);
 part(g,new T.CylinderGeometry(.03,.03,2.2,6),k,0,2.6,0);part(g,new T.PlaneGeometry(.7,.42),M('#e0452f',{side:T.DoubleSide,emissive:'#e0452f',emissiveIntensity:.35}),.37,3.4,0);
 return g;
}
