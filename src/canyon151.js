import * as T from 'three';
import {earth,inCanyon} from './geo13.js';
export const canyonStart=!!earth.origin&&inCanyon(...earth.origin);
export function clearRim(n,height){
 const x=n.x+.5,z=n.z+.5;
 if(z<12&&Math.abs(x-1.5)<18&&z>-36)return true;
 return Math.hypot(height(x+1,z)-height(x-1,z),height(x,z+1)-height(x,z-1))>1.05;
}

// Both meshes use the same bedding planes, in metres above sea level.
export function strata(sh){
 sh.vertexShader='varying vec3 rockPoint;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 rockPoint=(modelMatrix*vec4(transformed,1.)).xyz;`);
 sh.fragmentShader='varying vec3 rockPoint;\n'+sh.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
 vec2 q=rockPoint.xz;
 float h=rockPoint.y+6.*sin(q.x*.002+q.y*.0008)+2.*sin(q.y*.013);
 float width151=max(.5,fwidth(h));
 vec3 wall=normalize(cross(dFdx(rockPoint),dFdy(rockPoint)));
 float exposure=abs(wall.y);
 float band=sin(h*.071)+.6*sin(h*.144+1.);
 vec3 stone=mix(vec3(.155,.066,.061),vec3(.39,.176,.12),smoothstep(800.,1080.,h));
 stone=mix(stone,vec3(.65,.265,.12),smoothstep(1130.,1200.,h));
 stone=mix(stone,vec3(.41,.13,.078),smoothstep(1390.,1410.,h));
 stone=mix(stone,vec3(.62,.245,.111),smoothstep(1570.,1590.,h));
 stone=mix(stone,vec3(.86,.59,.37),smoothstep(1870.,1890.,h));
 stone=mix(stone,vec3(.58,.301,.151),smoothstep(1960.,1980.,h));
 stone=mix(stone,vec3(.78,.55,.32),smoothstep(2070.,2100.,h));
 stone*=1.+.115*band*(1.-smoothstep(12.,65.,width151))+
 .075*sin(h*1.12+sin(h*.4))*(1.-smoothstep(1.,6.,width151));
 float patch151=sin(q.x*.13+sin(q.y*.27))*sin(q.y*.14+sin(q.x*.31));
 stone=mix(stone,vec3(.23,.19,.085),smoothstep(.92,.996,exposure)*smoothstep(1980.,2180.,h)*(.32+.13*patch151));
 stone*=.75+.25*smoothstep(740.,2070.,h);
 #ifdef USE_MAP
 stone*=sampledDiffuseColor.rgb*1.16*(1.-wet120*.22);
 stone=mix(stone,vec3(.77,.86,.95),cover50*.9*smoothstep(.64,.95,exposure));
 #endif
 float canyonMask=1.-smoothstep(15000.,24000.,length(q));
 diffuseColor.rgb=mix(diffuseColor.rgb,stone,canyonMask);`);
}

// A single batch of wind-shaped scrub and sandstone scree.
export function rimPlants(scene,height){
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({flatShading:true}),2400);
 const obj=new T.Object3D(),color=new T.Color();
 let seed=1831,i=0;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<600;j++){
  const t=rand()*6.283,r=2+rand()**2*85,x=1.5+r*Math.sin(t),z=5.5+r*Math.cos(t),y=height(x,z);
  if(Math.abs(height(x+1,z)-y)+Math.abs(height(x,z+1)-y)>.6)continue;
  const bush=rand()<.26,s=.06+rand()**3*.38;
  for(let k=0;k<(bush?8:1)&&i<mesh.instanceMatrix.count;k++){
   const a=k*2.4;
   obj.position.set(x+Math.sin(a)*s*.45,y+(bush?.55:.1)*s,z+Math.cos(a)*s*.45);
   obj.rotation.set(bush?.75:.15,a,rand()*.28);
   obj.scale.set(s*(bush?.25:1.4),s*(bush?.9:.61),s*(bush?.22:1));
   obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
   mesh.setColorAt(i++,color.set(bush?(rand()<.5?'#798051':'#999453'):(rand()<.5?'#ad6944':'#e5b382')));
  }
 }
 mesh.count=i;mesh.receiveShadow=true;scene.add(mesh);
}
