import test from 'node:test';
import assert from 'node:assert/strict';
import {market42,night42,apartments,listHouse,month42} from '../src/living42.js';
import {city,manageTown} from '../src/town40.js';
import {district,example,contract,syncPeople,survey} from '../src/district.js';
import {green42,transport,travel} from '../src/traffic41.js';
import {surfacePatch,samplePatch,seaInflow,validEdge} from '../src/hydro42.js';
import {resumeCity} from '../src/civic41.js';
function setup(){
 const s={journey:{},inv:{holz:20,nahrung:10},money:1500},w={buildings:[],nodes:[]};
 const d=district(s),b={id:1,name:'Haus',kind:0,x:20,y:0,z:20,code:example(0),listing:1};
 d.sites.push(b);
 const c=city(d),run=(cmd,i=0,id=1)=>manageTown(s,w,{cmd,id,i});
 return {s,w,d,b,c,run};
}
test('Auto listing invites, signs after 30 seconds, then leaves a full home alone',()=>{
 const {s,d,b,c}=setup();market42(s,d,15);assert.ok(b.visit42);assert.equal(b.families,undefined);
 market42(s,d,15);market42(s,d,60);syncPeople(d);
 assert.equal(b.families.length,1);assert.equal(b.families[0].rent,315);assert.equal(c.arrivals,1);
 assert.equal(d.people[0].bed,24);assert.equal(d.people[0].level,0);
 assert.deepEqual([21.99,22,0,5.99,6].map(night42),[false,true,true,true,false]);
});
test('Private and legacy homes stay vacant and offers require explicit acceptance',()=>{
 const {s,w,d,b,run}=setup();delete b.listing;market42(s,d,600);assert.equal(b.families,undefined);
 run('listing42',2);market42(s,d,30);assert.equal(b.bid.amount,35460);
 run('bid42',1);run('bid42',1);assert.equal(b.bid.amount,39400);
 assert.equal(s.money,1500);run('bid42',0);run('bid42',0);
 assert.equal(s.money,40900);assert.ok(b.families[0].owner);assert.equal(b.res,0);
});
test('Independent bedrooms, furniture, storeys and sleeping locations survive a round trip',()=>{
 const {s,w,d,b}=setup();b.floors=1;
 const a=[...b.code];for(let z=2;z<=6;z++)a[z*11+6]=z===5?'D':'W';
 a[2*11+8]='S';b.plans={1:a.join('')};assert.deepEqual(survey(b.plans[1],0).errors,[]);
 assert.equal(apartments(b).length,3);
 for(let i=0;i<3;i++)market42(s,d,30);
 const copy=JSON.parse(JSON.stringify(d));syncPeople(copy);
 assert.deepEqual(copy.people.map(p=>p.level),[0,1,1]);
 assert.equal(new Set(copy.people.map(p=>p.key)).size,3);
});
test('A saved vacant listing can welcome a tenant while the host is away',()=>{
 const {s,w,d,b,c}=setup();resumeCity(s,w,{civicTime:100},300100);
 assert.equal(c.arrivals,1);assert.equal(c.ledger.rent,315);assert.ok(c.away42.includes('Einzüge'));
});
test('Retail replenishment consumes inventory once and has finite stock',()=>{
 const {s,d,c,run,b}=setup();market42(s,d,30);
 d.sites.push({...b,kind:4,code:example(4),id:2,families:[]});
 d.staff=[{id:2,i:0,active:true}];run('company42',0,2);run('supply42',0,2);
 month42(s,d);month42(s,d);assert.equal(c.products.length,1);assert.equal(s.inv.nahrung,5);
});
test('Traffic signals clear before cross traffic, deck height follows track',()=>{
 for(let t=0;t<24;t+=.25)assert.ok(!(green42(t,0)&&green42(t,1)));
 assert.ok(!green42(5.5,0)&&!green42(5.5,1));
 assert.equal(travel([{x:0,z:0,y:2},{x:1,z:0,y:3}],0,0,.5).y,2.5);
});
test('Water height agrees with the two rendered triangles even across their diagonal',()=>{
 const q=[0,1,2,3],a=surfacePatch(q,i=>[0,1,2,4][i],()=>-1,()=>0);
 assert.equal(samplePatch(a,.25,.25),.75);assert.equal(samplePatch(a,.75,.75),2.75);
 assert.equal(samplePatch(a,.5,.5),1.5);
 assert.equal(surfacePatch(q,()=>null,()=>-1,()=>0),undefined);
});
test('A dry cell stays dry without a source, four inlets cannot overshoot sea level, no edge wrapping',()=>{
 assert.equal(seaInflow(-1,0,0),0);assert.equal(seaInflow(-.1,0,4),.1);
 assert.equal(seaInflow(2,0,4),0);assert.equal(validEdge(4,5,5),false);assert.equal(validEdge(4,9,5),true);
});
