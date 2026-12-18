import * as THREE from 'three';
import {cell,cells,roof,doors,rooms} from './mountain.js';
import {height} from './terrain.js';
import {grain} from './visuals.js';
import {Fire} from './fire.js';

export function mountain(places){
 const root=new THREE.Group();places.scene.add(root);places.mountain=root;
 const pos=[],colors=[],uv=[];
 const peak=(x,z)=>8.6+Math.max(0,16-Math.hypot(x-94,(z+4)*.8),12-Math.hypot(x-100,z-12))+
    Math.sin(x*.94+z*.34)*.85+Math.sin(z*.78)*.7;
 function face(a,b,c,d,tint){
   const shade=.91+.09*Math.sin(a[0]*9+a[2]*17);
   const col=new THREE.Color(tint).multiplyScalar(shade);
   for(const p of [a,b,c,a,c,d]){
     pos.push(...p);colors.push(col.r,col.g,col.b);
     uv.push((p[0]+p[2]*.43)*.45,(p[2]+p[1])*.45);
   }
 }
 for(const [x,z,k] of cells){
   const corners=[[x,z],[x+1,z],[x+1,z+1],[x,z+1]];
   const top=corners.map(([a,b])=>[a,Math.max(peak(a,b),roof(a,b)+1.2),b]);
   const arch=corners.map(([a,b])=>[a,roof(a,b),b]);
   face(...top,top[0][1]>20?'#e5eef0':top[0][1]>15?'#9a9a96':'#777e73');
   if(k===1)face(...arch,'#554f54');
   [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dz],i)=>{
     const n=cell(x+.5+dx,z+.5+dz),j=(i+1)%4;
     const foot=idx=>{const [a,b]=corners[idx];return [a,height(a,b)-.4,b];};
     if(!n)face(top[i],top[j],k===1?arch[j]:foot(j),k===1?arch[i]:foot(i),'#79736a');
     if(k===1&&n===2){
       // Shared offsets keep the seams closed and stay within the collision margin.
       const strata=idx=>{
         const [a,b]=corners[idx],lo=foot(idx),hi=arch[idx];
         return [lo,...[1,2,3,4].map(l=>{
           const seed=a*43+b*67+l*17;
           const t=l*.2+.075*Math.sin(seed);
           return [a+.19*Math.cos(seed*2.4),lo[1]+t*(hi[1]-lo[1]),b+.19*Math.sin(seed*.81)];
         }),hi];
       };
       const left=strata(i),right=strata(j);
       ['#544b45','#76645a','#686065','#736b67','#544e52'].forEach((color,l)=>
         face(left[l+1],right[l+1],right[l],left[l],color));
     }
   });
 }
 const geo=new THREE.BufferGeometry();
 for(const [name,data,size] of [['position',pos,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
 geo.computeVertexNormals();
 const rock=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:true,map:grain('stone'),flatShading:true}));
 rock.castShadow=rock.receiveShadow=true;root.add(rock);
 const timber=new THREE.MeshStandardMaterial({color:'#815837',map:grain('wood')});
 const iron=new THREE.MeshStandardMaterial({color:'#414850',metalness:.45});
 function beam(x,y,z,w,h,d,m=timber,angle=0){
   const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.z=angle;o.castShadow=true;root.add(o);
 }
 const stone=new THREE.DodecahedronGeometry(1),slate=new THREE.MeshStandardMaterial({color:'#696967',flatShading:true,map:grain('stone')});
 for(const {x,z} of doors){
   const sign=Math.sign(z);
   for(let i=-6;i<=6;i++){
     const o=new THREE.Mesh(stone,slate);
     o.scale.set(1.45,1.65+.55*Math.cos(i*2),1.4);
     o.position.set(x+i*1.25,Math.abs(i)<2?6.7:5.6,sign*24);o.rotation.y=i;root.add(o);
   }
   for(const side of [-1,1])for(let i=0;i<6;i++){
     const o=new THREE.Mesh(stone,slate);o.position.set(x+side*(3.6+.23*Math.sin(i)),1.5+i*.85,sign*24);
     o.scale.set(1.6,1.4,1.55);o.rotation.set(i,.5,i*.6);root.add(o);
   }
   for(const depth of [0,4]){
     const pz=sign*(24-depth),y=height(x,pz);
     for(const side of [-1,1]){
       const px=x+side*1.86;
       beam(px,y+1.65,pz,.23,3.8,.28);
       beam(px,y+.43,pz,.28,.22,.32,iron);
       beam(x+side*1.48,y+3,pz,.19,1.28,.23,timber,side*-.79);
     }
     beam(x,y+3.51,pz,4.26,.32,.4);
   }
 }
 places.torches=[];places.lightSpots=[];
 for(const [x,z] of [[92.35,24.6],[99.65,-24.6],[95.55,19],[86,10],[85,-4],[94,-11],[99.5,-19],[105,5],[103,-9],[92,4],[100,4]]){
   const y=height(x,z);
   beam(x,y+.63,z,.105,1.36,.105);
   places.torches.push({x,z,fire:new Fire(root,x,y+1.36,z,.52,0)});
   places.lightSpots.push({p:new THREE.Vector3(x,y+1.65,z),i:2.4,c:'#ffae60'});
 }
 rooms.forEach(([cx,cz,r],i)=>{
   for(let j=0;j<5;j++){
     const angle=j*1.257+i,x=cx+(r-1.25)*Math.cos(angle),z=cz+(r-1.25)*Math.sin(angle);
     if(Math.abs(x-109)<2.1&&Math.abs(z+5)<2.1)continue;
     const gold=(i+j)%3===0&&i!==6;
     const cluster=new THREE.Group();root.add(cluster);cluster.position.set(x,height(x,z),z);
     const mat=new THREE.MeshStandardMaterial({color:gold?'#f6bf48':'#8be6fc',emissive:gold?'#785012':i===6?'#5f3fb0':'#13678a',flatShading:true});
     for(let k=-2;k<=2;k++){
       const o=new THREE.Mesh(gold?stone:new THREE.OctahedronGeometry(1),mat);
       o.scale.set(.17,gold ? .25:.85-.18*Math.abs(k),.19);o.position.set(k*.16,.26,.14*Math.cos(k*3));o.rotation.z=-k*.23;cluster.add(o);
     }
     places.nodes.push({place:'cave',obj:cluster,x,z,item:gold?'gold':'kristall',amount:3,regrow:0,name:gold?'Goldader':'Kristall'});
     if(!gold)places.lightSpots.push({p:new THREE.Vector3(x,cluster.position.y+1,z),i:.94,c:i===6?'#a381ff':'#48c6ef'});
   }
 });
 return root;
}
