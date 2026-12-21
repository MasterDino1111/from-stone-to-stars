import {strata,canyonStart} from './canyon151.js';
import {climate} from './climate15.js';
import * as T from 'three';
import {earth,local,stream,relief,snowline,panorama} from './geo13.js';
import {drape,details14} from './map14.js';

export const MAX_RANGE=200000;
export const limit=(km=200)=>Math.max(10000,Math.min(MAX_RANGE,(Number(km)||200)*1000));
export const range14=(km,rain)=>Math.min(limit(km),MAX_RANGE*Math.exp(-3.6*Math.max(0,Math.min(1,rain))));
export const drop=d=>12742017.6*Math.sin(d/12742017.6)**2;
export const ring=(i,n)=>i*5+201000*(i/n)**5;
export function canyonRing(i,n){
 const cut=Math.floor(n*.8);
 return i<=cut?4*i+20000*(i/cut)**3:4*cut+20000+182000*((i-cut)/(n-cut))**2;
}
export const pause14=()=>new Promise(done=>setTimeout(done,0));

// A polar mesh is denser near the player. The outermost ring covers the
// camera offset and the distance walked while a new buffer is being built.
export function landscape(scene,terrain){
 const mobile=navigator.maxTouchPoints>0;
 const segments=canyonStart?(mobile?360:640):mobile?224:384,rings=canyonStart?(mobile?220:320):160;
 const radius=j=>canyonStart?canyonRing(j,rings):ring(j,rings);
 const g=new T.PlaneGeometry(1,1,segments,rings);
 const p=g.attributes.position,c=new T.BufferAttribute(new Float32Array(p.count*3),3);
 g.setAttribute('color',c);
 const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:!canyonStart});
 mat.onBeforeCompile=sh=>{
  drape(sh);if(canyonStart)strata(sh);
  sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>',`
   float distance14=length(vViewPosition);
   if(distance14>min(fogFar,200000.0))discard;
   float haze14=distance14/fogFar;
   ${canyonStart?`vec3 dust=mix(fogColor,vec3(.70,.57,.66)*min(1.,length(fogColor)),.53);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,dust,.82*(1.-exp(-distance14*.000075)));`:''}
   gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,0.5*sqrt(haze14)+0.5*smoothstep(0.25,1.,haze14));`);
 };
 const mesh=new T.Mesh(g,mat);
 mesh.name='Erdhorizont';scene.add(mesh);
 const color=new T.Color(),rock=new T.Color('#646675');
 const trig=Array.from({length:segments+1},(_,i)=>[Math.cos(i*2*Math.PI/segments),-Math.sin(i*2*Math.PI/segments)]);
 let ax=Infinity,az=Infinity,bx=Infinity,bz=Infinity,fx=Infinity,fz=Infinity;
 let nearBusy=false,farBusy=false,building=false,rev=-1,farRev=-1,attempt=0;
 const vertices=new Float32Array(p.array.length),colors=new Float32Array(c.array.length);
 async function build(x,z){
  building=true;
  try{
   ax=x;az=z;rev=earth.revision;farRev=earth.farRevision;
   const line=snowline(local(ax,az)[0]);
   let start=performance.now(),k=0;
   for(let j=0;j<=rings;j++){
    const d=radius(j),bend=drop(d);
    for(const [cx,cz] of trig){
     const a=ax+d*cx,b=az+d*cz;
     const [lat,lon]=local(a,b);
     const h=relief(lat,lon,true,true);
     vertices[k]=a;vertices[k+1]=Math.max(-.28-45*Math.max(0,1-d/680),h-(canyonStart?1.25+30*Math.max(0,1-d/115)**2:d<72?30:1.25))-bend;vertices[k+2]=b;
     color.set(h<.05?'#266080':h>line?'#edf7ff':h>line-750?'#898786':h<2?'#bcae91':climate(lat,lon).color);
     if(j>0&&h>line-750){
      const slope=Math.abs(vertices[k+1]-vertices[k+1-3*(segments+1)])/(d-radius(j-1));
      color.lerp(rock,T.MathUtils.clamp((slope-.35)*1.7,0,.96));
     }
     colors[k]=color.r;colors[k+1]=color.g;colors[k+2]=color.b;k+=3;
    }
    if(performance.now()-start>5){await pause14();start=performance.now()}
   }
   p.array.set(vertices);c.array.set(colors);p.needsUpdate=c.needsUpdate=true;
   g.computeVertexNormals();g.computeBoundingSphere();
  }finally{building=false}
 }
 const detail=details14(scene);
 return (pos,visible)=>{
  mesh.visible=visible;detail(pos,visible);
  if(!visible)return;
  if(!nearBusy&&(Math.hypot(pos.x-bx,pos.z-bz)>420||Date.now()>attempt)){
   bx=pos.x;bz=pos.z;nearBusy=true;attempt=Date.now()+65000;
   stream(...local(bx,bz)).finally(()=>nearBusy=false);
  }
  if(!farBusy&&Math.hypot(pos.x-fx,pos.z-fz)>14000){
   fx=pos.x;fz=pos.z;farBusy=true;
   panorama(...local(fx,fz)).finally(()=>farBusy=false);
  }
  if(building||Math.hypot(pos.x-ax,pos.z-az)<65&&rev===earth.revision&&farRev===earth.farRevision)return;
  if(rev>=0&&rev!==earth.revision)terrain.refresh(pos.x-220,pos.z-220,pos.x+220,pos.z+220);
  build(pos.x,pos.z).catch(console.error);
 };
}
