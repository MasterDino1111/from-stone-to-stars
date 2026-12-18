import * as THREE from 'three';
import {height,inIsland,isWater} from './terrain.js';
import {grain} from './visuals.js';

// A small recoverable research station in the north-west highlands.
// Placed only after restoring the saved buildings, so existing factories are never displaced.
export function createRuins(world) {
 let chosen=null;
 for(let radius=0;radius<21&&!chosen;radius++)
  for(let dx=-radius;dx<=radius&&!chosen;dx++)for(let dz=-radius;dz<=radius&&!chosen;dz++){
   if(Math.max(Math.abs(dx),Math.abs(dz))!==radius)continue;
   const x=-27+dx,z=-38+dz;
   const tiles=Array.from({length:9},(_,i)=>[x+i%3,z+Math.floor(i/3)]);
   if(tiles.every(([tx,tz])=>inIsland(tx+.5,tz+.5)&&!isWater(tx+.5,tz+.5)&&!world.nodeTiles.has(tx+','+tz)&&!world.at(tx,tz)&&!world.deckAt(tx,tz)) &&
     Math.max(...tiles.map(([tx,tz])=>height(tx+.5,tz+.5)))-Math.min(...tiles.map(([tx,tz])=>height(tx+.5,tz+.5)))<.9)chosen={x,z,tiles};
  }
 if(!chosen)return null;
 const {x,z,tiles}=chosen,cx=x+1.5,cz=z+1.5,gy=height(cx,cz);
 const g=new THREE.Group();g.position.set(cx,gy,cz);
 const mat=(color,map)=>new THREE.MeshStandardMaterial({color,map,roughness:.9});
 const stone=mat('#9da59b',grain('stone')),darkStone=mat('#626d64',grain('stone')),wood=mat('#846244',grain('wood')),roof=mat('#79645b',grain('wood'));
 const metal=new THREE.MeshStandardMaterial({color:'#627f86',roughness:.55,metalness:.45});
 const glow=new THREE.MeshStandardMaterial({color:'#9beadf',emissive:'#4bb09f',emissiveIntensity:.85});
 function box(w,h,d,m,x,y,z,rz=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 box(2.75,.18,2.75,darkStone,0,-.03,0);
 for(let row=0;row<5;row++){
   for(let i=0;i<5;i++){if(row>2&&i>2)continue;box(.51,.21,.25,(i+row)%3?stone:darkStone,-1.02+i*.51,.13+row*.22,-1.18);}
   for(let i=0;i<4;i++){if(row>2&&i>1)continue;box(.25,.21,.53,(i+row)%2?stone:darkStone,-1.21,.13+row*.22,-.8+i*.53);}
 }
 for(const zz of [-.72,-.23,.26])box(1.45,.12,.44,roof,-.74,1.42,zz,-.57);
 box(.12,1.2,.12,wood,-.18,.65,.66,-.2);
 for(let i=0;i<8;i++){const a=i*2.4;const o=new THREE.Mesh(new THREE.DodecahedronGeometry(.15+(i%3)*.05),stone);o.position.set(Math.cos(a)*1.06,.09,Math.sin(a)*1.06);o.rotation.set(a,.6,1.2);o.castShadow=true;g.add(o);}
 // Lit data terminal, distinct from resource rocks.
 box(.65,.52,.48,metal,.53,.27,.18);box(.62,.08,.48,darkStone,.53,.57,.18);
 const signal=box(.45,.22,.025,glow,.53,.39,.435);
 box(.08,1.35,.08,metal,.84,.8,-.48);
 const top=new THREE.Mesh(new THREE.SphereGeometry(.10,8,5),glow);top.position.set(.84,1.48,-.48);g.add(top);
 world.root.add(g);for(const [tx,tz] of tiles)world.nodeTiles.set(tx+','+tz,{type:'deco'});
 return {x:cx,z:cz,g,signal,top,update(t,done){signal.material.emissiveIntensity=done ? .12 : .65+Math.sin(t*3)*.25;}};
}
