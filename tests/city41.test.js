import test from 'node:test';
import assert from 'node:assert/strict';
import {pathFor,transport,travel} from '../src/traffic41.js';
import {storey,rise,rideFloor,railing,liftPanel} from '../src/storeys.js';
import {World} from '../src/sim.js';
import {district,indexSites,example,monthly,syncPeople} from '../src/district.js';
import {city,manageTown} from '../src/town40.js';
import {resumeCity} from '../src/civic41.js';
function setup(){
 const s={money:1000,inv:{},journey:{}},d=district(s),w={buildings:[],nodes:[]},c=city(d);
 const a={x:0,y:1,z:0,id:1,kind:0,name:'Haus',code:example(0),floors:11};
 const b={...a,x:15,id:2,kind:1,code:example(1)};
 d.sites.push(a,b);indexSites(w,d);manageTown(s,w,{cmd:'rent',i:0,id:1});syncPeople(d);
 return {s,d,w,c,a,b};
}
test('Eleven upper levels and ground share solid walls and reload at the correct height',()=>{
 const {w,a}=setup(),p={pos:{x:5.5,y:1,z:7.5},onGround:true};
 for(let n=0;n<=11;n++){
   if(n)assert.ok(rideFloor(w,p,1));
   assert.equal(storey(a,p.pos.y),n);
   assert.equal(World.prototype.surface.call(w,5.5,6.5,p.pos.y+.95),1+n*rise);
   assert.equal(World.prototype.obstructed.call(w,1.5,3.5,p.pos.y),true);
   assert.equal(railing(w,p.pos,5.5,8.1),n>0);
 }
 assert.equal(rideFloor(w,p,1),false);
 for(let n=11;n>0;n--)assert.ok(rideFloor(w,p,-1));
 assert.equal(p.pos.y,1);p.pos.z=6.5;assert.equal(rideFloor(w,p,1),false);
});
test('Bus follows corners, stops for flooding, earns fares after repairs and cannot run on track',()=>{
 const {s,d,w,c,a,b}=setup();
 c.lines=[{from:1,to:2,type:0},{from:1,to:2,type:1}];
 for(let x=5;x<=20;x++)w.buildings.push({x,z:10,type:'strasse'});
 for(const x of [5,20])for(const z of [8,9])w.buildings.push({x,z,type:'strasse'});
 transport(w,d);
 const path=pathFor(w,a,b,0);assert.equal(path.length,20);
 assert.equal(pathFor(w,a,b,1).length,0);
 assert.deepEqual(travel(path,0,0),travel(path,.5,0));
 assert.ok(travel(path,0,0,.5).z>10);
 w.buildings[7].flooded=true;transport(w,d);monthly(s,d);assert.equal(c.ledger.fares,0);
 w.buildings[7].flooded=false;transport(w,d);monthly(s,d);assert.equal(c.ledger.fares,4);
 for(const o of w.buildings)o.type='schiene';
 transport(w,d);monthly(s,d);assert.equal(c.ledger.fares,8);
});
test('Offline clock completes construction and enables autonomous firms, research and maintenance',()=>{
 const {s,d,w,c,a}=setup();a.floors=0;a.families[0].rent=315;a.construction=60;
 resumeCity(s,w,{civicTime:1},28800001);
 assert.equal(d.months,96);assert.equal(a.floors,1);
 assert.equal(c.civic.shops,1);assert.ok(c.civic.projects>1);assert.ok(a.damage<12);
 assert.equal(c.tech.length,3);assert.ok(s.inv.chip>0);assert.ok(a.families[0].degree);
 const saved=JSON.stringify(s);resumeCity(s,w,{civicTime:1,cityAge:28800},28800001);
 assert.equal(JSON.stringify(s),saved);
});
test('Do not backdate a pre-4.1 local save or credit time before the next month',()=>{
 const {s,w,d}=setup();
 resumeCity(s,w,{},4000000);assert.equal(d.months,0);
 resumeCity(s,w,{civicTime:100},299100);assert.equal(d.seconds,299);
 resumeCity(s,w,{civicTime:299100},300100);assert.equal(d.months,1);
});
test('Lift controls stay hidden in vehicles and in other modes',()=>{
 const {w}=setup();
 const p={pos:{x:5.5,y:1,z:7.5},vehicle:'helikopter'};
 assert.doesNotThrow(()=>liftPanel(w,p,false));
 p.vehicle=null;assert.doesNotThrow(()=>liftPanel(w,p,true));
});
