import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from 'three';
import {fuelOrder100,dispatch,cityMonth70,tick70,bill70,cancel70} from '../src/city70.js';
import {vehicles60,roadFootprint} from '../src/streets60.js';
import {transport} from '../src/traffic41.js';
import {tenant,city} from '../src/town40.js';
function scene(){
 const f=tenant(3),d={sites:[{id:1,code:'D',x:42,z:5,families:[f]}]},c=city(d);
 const v={items:['depot70','plant70','dealer','shop'].map((kind,id)=>({kind,id,active:true,x:[0,14,28,18][id],z:4,storage:0}))};
 const s={journey:{district:d,world50:v},inv:{...bill70,nahrung:8},money:100};
 const w={buildings:Array.from({length:43},(_,x)=>({x,z:0,type:'strasse',rot:0})),at:()=>null,root:new Group(),layoutVersion:1};
 let t=0;
 const run=n=>{for(let i=0;i<n*20;i++){
   vehicles60(w,s,{x:10,y:1,z:9},.05,t+=.05);if(i%5===0)tick70(s,w,.25);
 }};
 return {s,w,c,f,run,d,v};
}
test('Vehicle delivery uses three real routes, waits for repairs and settles exactly once',()=>{
 const {s,w,c,f,run,d}=scene(),cash=f.cash;
 dispatch(s,w);
 assert.equal(f.cash,cash-3200);
 assert.equal(s.inv.stahl,0);
 run(5);w.buildings[9].broken=true;transport(w,d);run(24);
 assert(c.seven.order.blocked);assert(!f.car);
 w.buildings[9].broken=false;transport(w,d);run(14);
 assert.equal(c.seven.order.phase,1);
 c.seven=JSON.parse(JSON.stringify(c.seven));
 run(70);assert.equal(s.money,3300);assert.equal(c.seven.history.length,1);
 assert.equal(f.car,'Aurora #1');assert(!f.reserved70);
});
test('No materials, no production. Cancellation returns both the deposit and stock once',()=>{
 const {s,w,f}=scene(),cash=f.cash;s.inv.chip=0;
 dispatch(s,w);assert.equal(s.inv.stahl,6);assert.equal(f.cash,cash);
 s.inv.chip=1;dispatch(s,w);cancel70(s);cancel70(s);
 assert.equal(f.cash,cash);assert.equal(s.inv.stahl,6);
});
test('Groceries wait for staff, then appear on shelves',()=>{
 const {s,w,v,run,c}=scene();dispatch(s,w,true);run(25);
 assert(c.seven.order.blocked);assert.equal(v.items[3].storage,0);
 v.items[3].clerk70=true;run(8);assert.equal(v.items[3].storage,8);assert.equal(s.inv.nahrung,0);
});
test('Highway width, complaints and no free income',()=>{
 const {s,w,c,d,f}=scene();c.roads={'9,0':1};transport(w,d);
 assert(roadFootprint(w).has('9,-4'));tick70(s,w,.25);c.seven.air=70;cityMonth70(d);
 assert.equal(f.complaint70,'Luftqualität');assert.equal(s.money,100);
});

import {linked70} from '../src/civil60.js';
import {cellar70} from '../src/projects.js';
import {height} from '../src/terrain.js';
import {floor50} from '../src/world50.js';
import {business42} from '../src/living42.js';
test('Pipes connect through fittings, breaks and mismatched service types disconnect',()=>{
 const v={items:[2,6,10].map(x=>({x,z:0,y:0,l:4,a:0,shape:17}))};
 const a={x:0,z:0},b={x:12,z:0};
 assert(linked70(v,a,b,17));assert(!linked70(v,a,b,19));
 v.items[1].ruin=true;assert(!linked70(v,a,b,17));
});
test('Basement deck has a ladder aperture and does not push people inside onto the roof',()=>{
 const {s,w,v}=scene();v.items=[];v.serial=0;s.creative=true;
 w.nodeTiles=new Map();w.deckAt=()=>false;
 let result;
 outer:for(let x=-80;x<=80;x+=3)for(let z=-80;z<=80;z+=3){
   if(height(x,z)<3)continue;
   result=cellar70(s,w,{pos:{x:x-5,z},face:0});
   if(result.pts)break outer;
 }
 assert.equal(result.pts.length,49);
 const {x,z,y}=v.items[0];
 assert.equal(floor50(v,x,z,y+.2),-Infinity);
 assert.equal(floor50(v,x+1,z,y-2),-Infinity);
 assert.equal(floor50(v,x+1,z,y+.2),y+.2);
});
test('Stock issue limits the owner to selling forty percent of profitable firms',()=>{
 const {s,d}=scene(),b={firm:{profit:20,fund:500}};
 for(let i=0;i<6;i++)business42(s,d,b,{cmd:'issue42'});
 assert.equal(b.firm.sold,40);assert.equal(s.money,348);
});
test('Breakdown service completes outbound and return before repairs are credited',()=>{
 const {s,w,c,run}=scene();tick70(s,w,.25);
 c.fleet[1]={wear:28,flat:true};c.seven.tow={from:{x:0,z:4,code:'D'},x:14,z:4,code:'D',id:1};
 run(14);assert(c.fleet[1].flat);run(29);assert(!c.seven.tow);assert.equal(c.fleet[1].wear,13);
});
test('A connected cycle lane lets a worker commute without a car',()=>{
 const {w,s,d,c,f,run}=scene();
 d.months=1;d.sites.push({id:2,x:0,z:5,code:'D'});f.work=2;
 c.roads=Object.fromEntries(w.buildings.map(b=>[b.x+',0',9]));w.clockHour40=9;
 transport(w,d);run(9);
 assert.equal(c.trips60['bike:3'].stage,'drive');
 assert(w.vehicles60.get('bike:3').userData.person.visible);
 assert(!f.car);
});
test('Fuel cargo stays on the road until arrival and credits only once',()=>{
 const {w,s,c,v,run}=scene(),station={id:99,x:32,z:4,active:true,kind:'fuel70'};
 v.items.push(station);s.inv.treibstoff=8;
 fuelOrder100(s,w,station);assert.equal(s.inv.treibstoff,0);
 run(4);assert(!station.fuel100);
 run(55);assert.equal(station.fuel100,8);assert(!c.seven.tanker100);
});
test('A tested electric vehicle is handed over once and returns to depot on cancellation',()=>{
 const {s,w,c,run,f}=scene();
 tick70(s,w,.25);const r=c.seven;r.line120=true;r.stock120=1;
 dispatch(s,w);assert.equal(r.stock120,0);
 cancel70(s);assert.equal(r.stock120,1);assert.equal(s.inv.stahl,6);
 dispatch(s,w);run(115);assert.equal(f.car,'Volt #2');assert.equal(s.money,3300);assert.equal(r.stock120,0);
});
