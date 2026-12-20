import test from 'node:test';
import assert from 'node:assert/strict';
import {seedBasin,magmaStep,hotBasin} from '../src/magma50.js';
import {height0} from '../src/terrain.js';
import {lab,install50,floor50} from '../src/world50.js';
import {draft} from '../src/invent.js';
import {civ,catchUp,patent,produce,trade,device,useUnit,tick60,structures,advanceMonth,recycle} from '../src/civil60.js';
import {initialPlan,customCar,inspectPlan} from '../src/garage.js';
import {starter,freeStats,encodeFree} from '../src/free37.js';
const fresh=()=>({money:2000,journey:{},inv:{},creative:true});
const p={pos:{x:51,y:1,z:45},face:0};
test('The crater has volume, empties into excavated terrain and conserves lava plus deposits',()=>{
 const l=new Map(),h=new Map(),idx=(x,z)=>(z-75)*19+x-28,x=i=>i%19+28,z=i=>Math.floor(i/19)+75;
 seedBasin(l,h,idx,new Set());
 const total=()=>[...l.values()].reduce((a,b)=>a+b,0),start=total();
 assert(start>20);
 for(const [i,v] of l)assert(Math.abs(height0(x(i),z(i))+v-7.76)<1e-6);
 const bed=i=>height0(x(i),z(i))-(z(i)===84&&x(i)<=36?4:0);
 let deposited=0;
 for(let j=0;j<40;j++)deposited+=magmaStep(l,h,new Set(),new Map(),19,bed,()=>false,0,()=>{},i=>hotBasin(x(i),z(i)));
 assert([...l.keys()].some(i=>x(i)<34));
 assert(l.get(idx(37,84))+bed(idx(37,84))<7.76);
 assert(Math.abs(total()+deposited-start)<.00001);
});
test('Older cooled crater areas do not refill during migration',()=>{
 const l=new Map();seedBasin(l,new Map(),(a,b)=>a+100*b,new Set([8437]));assert(!l.has(8437));
});
test('Patents consume stock once, royalties and research continue over saved time',()=>{
 const s=fresh(),c=civ(s);patent(s,draft(),'Schaufel');patent(s,draft(),'Kopie');assert.equal(c.patents.length,1);
 produce(s,0);trade(s,0,'license',0);trade(s,0,'research');
 catchUp(s,1000,901000);assert.equal(c.tech,12);assert.equal(c.months,3);assert.equal(c.patents[0].sold,1);assert(c.dividend>0);
 const saved=JSON.parse(JSON.stringify(s));catchUp(saved,1000,901000);assert.equal(saved.money,s.money);
});
test('Concrete cannot support an upper storey before curing',()=>{
 const s=fresh(),v=lab(s);civ(s);
 const slab={shape:13,mat:1,length:2000,high:400,dx:0,dz:0,up:0,angle:0};
 install50(s,{},p,[slab]);install50(s,{},p,[{...slab,shape:0,up:400}]);assert.equal(v.items.length,1);
 structures(v,60);install50(s,{},p,[{...slab,shape:0,up:400}]);assert.equal(v.items.length,2);
 v.items.shift();structures(v,13);assert(!v.items[0].ruin);v.six.hazards=true;structures(v,1);assert(v.items[0].ruin);
});
test('Powered lift carries its floor upward and stops when the supply runs out',()=>{
 const s=fresh(),v=lab(s);device(s,p,0);device(s,{...p,face:Math.PI},5);
 const [a,b]=v.items;useUnit(s,p,a);
 const tick=()=>tick60(s,{},p.pos,.25,{hour:12,rain:0},0);
 tick();useUnit(s,p,b,2);tick();assert.equal(floor50(v,b.x,b.z,1),1.25);a.store=0;tick();assert.equal(b.lift,.25);
});
test('Both garage editors accept custom trains and helicopters',()=>{
 for(const k of ['schiene','helikopter']){
   assert.equal(inspectPlan(initialPlan(k),k).error,'');assert(customCar(initialPlan(k),k));
   assert.equal(freeStats(encodeFree(starter(k)),k).error,'');
 }
});
test('Households can fund a business and recycling never manufactures a free item',()=>{
 const s=fresh(),f={age:38,i:3,cash:2000};s.journey.district={sites:[{families:[f]}]};
 advanceMonth(s);assert(f.firm);assert(f.cash<2000);
 s.inv.stahl=3;recycle(s,'stahl');recycle(s,'stahl');assert.equal(s.inv.eisen,1);assert.equal(s.inv.stahl,0);
});
