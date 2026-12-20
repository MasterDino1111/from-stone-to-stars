import * as T from 'three';
export const costs={klima:{stahl:5,glas:3,wasserkanne:4,chip:1},haus:{stahl:4,glas:2},solar:{silizium:2,kabel:1},garten:{erde:2,wasserkanne:2}};
export function buildModule(state,i,x,z,k){
 if(!Object.hasOwn(costs,k)||!Number.isInteger(i)||i<0||i>5||!Number.isFinite(x+z)||Math.hypot(x,z)>58||Math.hypot(x,z-6)<3||Math.hypot(x-6,z-1)<3)return 'Halte Abstand zu Schiff, Aussenposten und Kraterrand.';
 const list=(state.journey.colonies??={})[i]??=[];
 if(list.length>=64||list.some(b=>Math.hypot(x-b.x,z-b.z)<2.5))return 'Mehr Abstand nötig oder 64 Module erreicht';
 const bill=Object.entries(costs[k]);
 if(!state.creative&&bill.some(([key,n])=>!(state.inv[key]>=n)))return 'Baustoffe fehlen';
 if(!state.creative)for(const [key,n] of bill)state.inv[key]-=n;
 list.push({x,z,k});return null;
}
export const powered=(list,b)=>list.some(o=>o.k==='solar'&&Math.hypot(o.x-b.x,o.z-b.z)<=8);
export function addModule(planet,b){
 const g=new T.Group();planet.g.add(g);
 g.position.set(b.x,planet.ground(planet.o.x+b.x,planet.o.z+b.z),b.z);
 function box(color,x,y,z,w,h,d){
   const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}));
   o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;
 }
 const steel='#405361',white='#dae9ed';
 box(steel,0,-.24,0,2.18,.8,2.18);
 if(b.k==='klima'){
   box(white,0,1,0,.7,2,.7);
   for(let j=0;j<5;j++)box(j%2?steel:'#4cdac1',0,.6+j*.34,0,1.35,.17,1.35);
   for(const x of [-.89,.89])box('#58b394',x,.8,0,.33,1.6,1.2);
 }else if(b.k==='haus'){
   box(white,0,.95,0,1.95,1.7,1.95);box('#275166',0,1.24,0,2.02,.54,2.02);
   box(steel,0,.78,1,.68,1.39,.09);box('#e9ae43',0,1.89,0,2.1,.17,2.1);
 }else if(b.k==='solar'){
   box(white,0,1,0,.22,2,.22);
   for(const z of [-1,0,1])box('#2855a7',0,2+.18*z,.63*z,2.1,.09,.62).rotation.x=-.28;
 }else{
   box('#735336',0,.23,0,1.92,.17,1.92);
   for(let j=-1;j<=1;j++)for(let l=-1;l<=1;l++)box(j?'#6fbf69':'#b2ed69',l*.59,.62,j*.58,.4,.62,.39);
   const glass=box('#80c6ce',0,.83,0,2.05,1.42,2.05);glass.material.transparent=true;glass.material.opacity=.25;
 }
}
