import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const tropical=['kapok','feige','palme','banane'];
const cache=new Map();
const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.86});
const v=(x,y,z)=>new T.Vector3(x,y,z);
const radial=(a,r,h)=>v(Math.cos(a)*r,h,Math.sin(a)*r);
const Y=v(0,1,0);
function build(kind,far){
 const parts=[],palm=kind===2,banana=kind===3,h=[8.6,6.2,5.5,2.9][kind];
 function put(g,c){
  if(g.index)g=g.toNonIndexed();
  g.deleteAttribute('uv');
  const n=g.attributes.position.count,colors=new Float32Array(n*3),tint=new T.Color(c);
  for(let i=0;i<n;i++)tint.toArray(colors,i*3);
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g);
 }
 function limb(a,b,base,tip,c){
  const dir=b.clone().sub(a),len=dir.length();
  const geo=new T.CylinderGeometry(tip,base,len,far?4:7,1,true);
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,dir.normalize()));
  put(geo.translate(...a.clone().lerp(b,.5).toArray()),c);
 }
 function leaf(start,angle,length,width,lift,drop,color){
  const pos=[],steps=far?3:7;
  function point(i,s){
   const t=i/steps,w=Math.sin(Math.PI*t)*width*(s&&i%2?.81:1);
   return start.clone().add(radial(angle,t*length,lift*t-drop*t*t-.17*w*Math.abs(s))).add(radial(angle+Math.PI/2,s*w,0)).toArray();
  }
  for(let i=0;i<steps;i++)for(const s of [-1,1]){
   const a=point(i,0),b=point(i,s),c=point(i+1,0),d=point(i+1,s);
   if(i)pos.push(...a,...b,...c);
   if(i<steps-1)pos.push(...c,...b,...d);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();put(geo,color);
 }
 const leaves=[0x1b7347,0x45993c,0x6dae36,0x358744,0x22653d];
 if(palm||banana){
  const n=far?3:10,top=v(.48,h,0);
  for(let i=0;i<n;i++){
   const at=t=>v(.48*t*t,h*t-.15*(1-t),0);
   limb(at(i/n),at((i+1)/n),.188-.06*i/n,.143-.04*i/n,banana?0x729136:i%2?0x895b39:0x735136);
  }
  for(let i=0;i<(palm?12:9);i++){
   const angle=i*2.4,t=i/12;
   leaf(top,angle,(banana?1.66:2.15)*(1.1-.24*t),banana?.46:.32,1.55+1.64*t,2.57-.8*t,leaves[i%5]);
   if(!far&&i<6){
    const fruit=new T.IcosahedronGeometry(.145).scale(1,banana?1.54:1,1);
    put(fruit.translate(...top.clone().add(radial(angle,.22,-.2-.13*(i%3))).toArray()),banana?0xe3b431:0x977034);
   }
  }
 }else{
  const wood=kind?0x604631:0x77583e;
  limb(v(0,-.42,0),v(0,h-.27,0),.39,.145,wood);
  for(let i=0;i<6;i++){
   const a=i*2.4,r=kind?1.46:1.76,y=h-1.32+i*.32;
   const end=radial(a,r,y);
   if(!far){
    limb(radial(a,1.18,-.18),radial(a,.09,1.38+.28*(i%3)),.19,.135,wood);
    limb(v(0,y-1.9,0),end,.17,.07,wood);
    const tip=end.clone().add(radial(a,.43,.26));
    if(i%2){
     const mid=tip.clone().add(v(-.25,-1.56,.16)),foot=tip.clone().add(v(.13,kind?.14-y:-3.8,.13));
     limb(tip,mid,.047,.042,0x455b26);limb(mid,foot,.042,.022,0x4b5726);
     for(let k=0;k<4;k++)leaf(mid.clone().lerp(foot,k/5),a+k*2.4,.4,.112,.18,.34,leaves[k]);
    }
    leaf(radial(a,.16,.46),a,.92,.18,.96,.74,leaves[i%5]);
   }
   put(new T.IcosahedronGeometry(1,far?0:1).scale(1.64,.83,1.39).rotateY(a).translate(...end.toArray()),[0x165532,0x256838,0x1e7545,0x338441,0x4e9136,0x589e40][i]);
   if(!far)put(new T.IcosahedronGeometry(1).scale(.98,.58,.83).translate(...radial(a+.43,r+.55,y+.19).toArray()),leaves[i%5]);
  }
  put(new T.IcosahedronGeometry(1,far?0:1).scale(2,1.12,1.86).translate(0,h+.72,0),0x609c3d);
 }
 return mergeGeometries(parts);
}
export function jungleTree(kind){
 if(!cache.has(kind)){
  const near=build(kind,false);near.userData.lod=build(kind,true);
  const tree=new T.Mesh(near,mat);tree.castShadow=tree.receiveShadow=true;cache.set(kind,tree);
 }
 return cache.get(kind);
}
