import * as T from 'three';
import {earth,ground13} from './geo13.js';
import {crater15} from './storm15.js';

// A compact, playable summit inside the DEM. Keep the rim continuous with
// the original mountain and the floor low enough for the melt to collect.
let cached,origin,revision;
export function summit(){
 if(!earth.origin)return null;
 if(origin!==earth.origin||revision!==earth.revision){
  origin=earth.origin;revision=earth.revision;
  const v=crater15();
  cached=v?{...v,y:ground13(v.x,v.z)}:null;
  if(cached?.y<30&&v.name==='Anak Krakatau')cached.y=35;
  if(cached?.y<30)cached=null;
 }
 return cached;
}
export function bowl(v,x,z,h){
 const u=x-v.x,w=z-v.z,r=Math.hypot(u,w);
 if(r>=62)return h;
 const a=Math.atan2(w,u),j=.74*Math.sin(7*a)+.46*Math.sin(13*a+.7)+.26*Math.cos(19*a);
 const rock=Math.sin(x*.83)*Math.cos(z*.61);
 if(r<12)return v.y-14+Math.min(2,.034*r*r)+.15*rock;
 const ledge=v.y-12+(r-12)*.71;
 const rim=Math.min(1,Math.max(0,(r-24)/10));
 const b=Math.min(1,Math.max(0,(r-34)/28)),blend=b*b*(3-2*b);
 const peak=Math.min(ledge,v.y+3.4)+rim*(j+rock*.5)+.15*rock;
 return peak*(1-blend)+blend*h;
}
export const hot193=(v,x,z)=>!!v&&(x-v.x)**2+(z-v.z)**2<64;
export function feed193(v,L,H,index,bed,blocked){
 if(!v)return;
 for(let x=v.x-7;x<=v.x+7;x++)for(let z=v.z-7;z<=v.z+7;z++){
  const k=index(x,z),d=v.y-12.65-bed(k);
  if(d>.08&&!blocked.has(k)&&!L.has(k)){L.set(k,Math.min(1.6,d));H.set(k,1)}
 }
}
// The eastern gallery is open on its west side. Both faces meet the bowl.
export function roof193(x,z){
 const v=summit();if(!v||x<v.x+2||(x-v.x)**2+(z-v.z)**2>23**2)return;
 return v.y-5;
}
export function chamber193(scene,v){
 if(!v)return ()=>false;
 const pts=[],cols=[];
 function tri(a,b,c,k){
  const tint=new T.Color(k);
  for(const p of [a,b,c]){pts.push(...p);cols.push(tint.r,tint.g,tint.b)}
 }
 const angle=Math.acos(2/23),count=52;
 const top=[2,-5,0],bottom=[2,-7,0];
 for(let i=0;i<count;i++){
  const point=(j,y)=>[23*Math.cos(-angle+2*angle*j/count),y,23*Math.sin(-angle+2*angle*j/count)];
  const a=point(i,-5),b=point(i+1,-5),c=point(i,-7),d=point(i+1,-7);
  tri(top,a,b,i%5?'#584945':'#51433f');tri(bottom,c,d,'#392e2b');
  tri(a,b,c,'#423632');tri(c,d,b,'#463937');
 }
 for(let i=-23;i<23;i++){
  const a=[2,-5,i],b=[2,-5,i+1],c=[2,-7,i],d=[2,-7,i+1];
  tri(a,b,c,'#463937');tri(c,d,b,'#51423a');
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
 const rock=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1});
 const roof=new T.Mesh(geo,rock);roof.position.set(v.x,v.y,v.z);roof.castShadow=roof.receiveShadow=true;
 const crags=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0x493831,flatShading:true}),90);
 const o=new T.Object3D();
 for(let i=0;i<90;i++){
  const lip=i<38,z=lip?i*1.18-22:Math.sin(i*8)*12;
  o.position.set(lip?2.4:3+12*Math.abs(Math.cos(i*4)),lip?-6:-6.9,z);
  o.rotation.set(.2*Math.cos(i),i,.19*Math.sin(i));
  o.scale.set(1.1,lip?1.32:.52+.83*Math.sin(i)**2,1.35);
  o.updateMatrix();crags.setMatrixAt(i,o.matrix);
 }
 roof.add(crags);
 const light=new T.PointLight(0xff5819,0,22);light.position.set(1,-10.9,0);roof.add(light);
 scene.add(roof);
 return (p,t,hot)=>{
  roof.visible=!!p&&Math.hypot(p.x-v.x,p.z-v.z)<175;
  light.intensity=hot?135+20*Math.sin(3*t)+12*Math.sin(7*t):0;
 };
}

// Keep deterministic node indices for saves while excluding the hot summit.
export function barren193(x,z){
 const v=summit();
 return !!v&&(x-v.x)**2+(z-v.z)**2<44**2;
}
