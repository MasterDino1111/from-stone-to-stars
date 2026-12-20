import test from 'node:test';
import assert from 'node:assert/strict';
import {magmaStep} from '../src/magma50.js';
import {lab,parse50,install50,solid50,floor50,place50,pipe50,step50,service50,orbit50,launch50,mission50,facilities} from '../src/world50.js';
import {draft} from '../src/invent.js';
import {ITEMS} from '../src/data.js';
const state=()=>({creative:true,money:0,journey:{},inv:{}});
const world={at:()=>null,buildings:[]},player={pos:{x:51,y:1,z:45},face:0};
const tick=(s,n)=>{for(let i=0;i<n;i++)step50(s,world,player.pos,.25,{rain:0},0);};
const part={shape:4,mat:0,length:1400,high:2300,angle:0,dx:0,dz:0,up:0};
test('Lava cannot wrap at map edges and total melt plus deposits is conserved',()=>{
 const l=new Map([[4,1]]),h=new Map([[4,.9]]);
 const amount=magmaStep(l,h,new Set(),new Map(),5,()=>0,()=>false,0,()=>{});
 assert(!l.has(5));assert(l.has(3)&&l.has(9));
 assert(Math.abs([...l.values()].reduce((a,b)=>a+b,amount)-1)<1e-6);
 assert(h.get(4)<.9);
});
test('Only direct water contact quenches a vent and consumes liquid',()=>{
 const l=new Map([[12,1]]),h=new Map(),v=new Set([12]),w=new Map([[13,2]]);
 const run=()=>magmaStep(l,h,v,w,5,i=>i===12?-4:0,()=>false,0,()=>{});
 run();assert(v.has(12));assert.equal(w.get(13),2);
 w.set(12,1);run();assert(!v.has(12));assert(!l.has(12));assert(w.get(12)<.5);
});
test('Rain cools a pool faster than dry weather',()=>{
 function duration(rain){
   const l=new Map([[12,.4]]),h=new Map([[12,1]]);let i=0;
   while(l.size&&i<1000){i++;magmaStep(l,h,new Set(),new Map(),5,i=>i===12?-3:0,()=>false,rain,()=>{});}
   return i;
 }
 assert(duration(1)<duration(0));
});
test('Blueprint rejects injected inventory, floating parts and invalid measures, door collision follows hinge',()=>{
 const s=state(),v=lab(s);
 const valid=parse50('BAU5-'+JSON.stringify([{...part,inv:999}]));
 assert.equal(valid[0].inv,undefined);assert.throws(()=>parse50('BAU5-'+JSON.stringify([{...part,length:-1}])));
 install50(s,world,player,[part,{...part,up:9000}]);assert(!v.items.length);
 install50(s,world,player,valid);const o=v.items[0];
 assert(solid50(v,o.x,o.z,o.y));o.open=true;assert(!solid50(v,o.x,o.z,o.y));
 Object.assign(o,{shape:11,h:.2});assert.equal(floor50(v,o.x,o.z,o.y),o.y+.2);
});
test('All building materials exist. Finite wells feed pipes and stop at a closed valve',()=>{
 for(const [,bill] of Object.values(facilities))for(const k of Object.keys(bill))assert(ITEMS[k],k);
 const s=state(),v=lab(s);
 const a={kind:'well',x:0,z:0,y:1,id:1,active:true,storage:0},b={...a,kind:'pump',y:0,x:5,id:2,power:0};
 v.items.push(a,b);pipe50(s,1,2);tick(s,30);
 assert(b.storage>0&&b.pressure>1);assert(s.journey.regions['0,0'].water<75);
 const before=b.storage;b.active=false;tick(s,8);assert.equal(b.storage,before);
});
test('F7 machine continues moving after a JSON round trip',()=>{
 const s=state();place50(s,world,player,'rig',draft('Schreitroboter'));tick(s,10);
 const o=lab(s).items[0];assert(o.running&&o.wear>0&&o.temp>20);
 const saved=JSON.parse(JSON.stringify(s));tick(saved,10);assert(lab(saved).items[0].phase>o.phase);
});
test('Kepler orbit closes, shipping survives reload and pays only once',()=>{
 const s=state(),q=orbit50(400,.15,.6,0);
 assert(Math.abs(orbit50(400,.15,.6,q.minutes*60).x-q.x)<1e-5);
 launch50(s,400,.15,32);mission50(s,'solar',0);mission50(s,'dock',0);mission50(s,'cargo',0,1);
 tick(s,90);const saved=JSON.parse(JSON.stringify(s));tick(saved,480);assert.equal(saved.inv.eisen,4);
});
test('Households pay once against actual restaurant stock',()=>{
 const s=state(),a={kind:'cafe',active:true,x:0,z:0,storage:1},f={cash:100,food:0};
 lab(s).items.push(a);const d={sites:[{x:0,z:3,families:[f]}]};
 service50(s,d,1);service50(s,d,2);assert.equal(f.cash,85);assert.equal(s.money,15);assert.equal(a.storage,0);
});
test('Standalone cargo arm moves real chest stock without duplication',()=>{
 const s=state(),input={store:{holz:1}},output={store:{holz:0}};
 const w={at:(x,z)=>x===53?input:x===55?output:null,accepts:b=>b===output,takeFrom:(b,match)=>match('holz')&&b.store.holz--,insert:(b,k)=>b.store[k]++};
 place50(s,w,player,'rig',draft('Frachtarm'));
 for(let i=0;i<150;i++)step50(s,w,player.pos,.25,{rain:0},0);
 assert.equal(input.store.holz,0);assert.equal(output.store.holz,1);assert.equal(lab(s).items[0].moved,1);
});
