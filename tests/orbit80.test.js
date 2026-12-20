import '../src/v10.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prepare80,build80,station80,remove80,action80,grid80,step80,slots,parts80,routes80} from '../src/orbit80.js';
import {launch50,mission50} from '../src/world50.js';
import {ITEMS} from '../src/data.js';
const state=()=>({creative:true,journey:{},inv:{}});
test('Launch and building charge once, reject gaps, preserve connected walkways and refund materials',()=>{
 const s={...state(),creative:false,inv:{stahl:12,kabel:7,motor:3,chip:2,silizium:2}};
 const o=prepare80(s);assert.equal(s.inv.stahl,6);
 build80(s,o,'solar',2,0);assert.equal(s.inv.silizium,2);
 build80(s,o,'solar',1,0);assert.equal(s.inv.silizium,0);
 build80(s,o,'dock',2,0);assert.equal(s.inv.stahl,3);
 const a=station80(o);remove80(s,o,a.rooms[1]);assert.equal(a.rooms.length,3);
 remove80(s,o,a.rooms[2]);assert.equal(s.inv.stahl,6);
 remove80(s,o,a.rooms[1]);assert.equal(s.inv.silizium,2);
 assert.deepEqual(o.modules,[]);
});
test('An existing satellite keeps payload, ground modules and mission after reload',()=>{
 const s=state();launch50(s,600,.01,44);mission50(s,'solar',0);mission50(s,'dock',0);mission50(s,'cargo',0,1);
 let o=prepare80(s);assert.equal(o.alt,600);assert.equal(o.base80.rooms.length,3);
 mission50(s,'habitat',0);o=prepare80(JSON.parse(JSON.stringify(s)));
 assert.equal(o.trip.planet,1);assert.equal(station80(o).rooms.length,4);
 assert.equal(station80(o).rooms.length,4);
 const old=state();old.station=['kern','solar','labor','wohn'];assert.deepEqual(prepare80(old).modules,['solar','lab','habitat']);
});
test('Eclipse discharges the battery, crew produces science, food shortages evacuate',()=>{
 const s=state(),o=prepare80(s),a=o.base80;
 action80(s,o,'crew');assert.equal(a.crew,1);
 step80(o,2);assert(a.science>0);a.time=grid80(o).q.minutes/2;
 assert(grid80(o).eclipse);const before=a.power;step80(o,.25);assert(a.power<before);
 a.food=.001;step80(o,1);assert.equal(a.crew,0);
});
test('Every recipe and expedition uses registered inventory items',()=>{
 for(const bill of [...Object.values(parts80).map(v=>v[1]),...routes80.map(r=>r[3])])
   for(const k of Object.keys(bill))assert(ITEMS[k],k);
});
test('Crew, hangar, ship and cargo work across saves. No duplicate collection.',()=>{
 const s=state(),o=prepare80(s),a=o.base80;
 for(const k of ['mine','factory','solar','scope','shield']){
   const {x,z}=slots(a)[0];build80(s,o,k,x,z);
 }
 action80(s,o,'crew');action80(s,o,'ship');action80(s,o,'launch',3);
 assert(!a.flight);action80(s,o,'launch',0);step80(o,22);
 const saved=JSON.parse(JSON.stringify(o));
 for(let i=0;i<70;i++)step80(saved,.5);
 assert.deepEqual(saved.base80.visits,[0]);
 action80(s,saved,'collect');action80(s,saved,'collect');
 assert.equal(s.inv.silizium,6);assert(s.inv.stahl>=1);
});
test('Powered fields intercept impacts, an unprotected station needs a repair',()=>{
 const s=state(),o=prepare80(s),a=o.base80;
 const {x,z}=slots(a)[0];build80(s,o,'shield',x,z);
 a.next=1;step80(o,1);assert(!a.rooms.some(m=>m.fault));
 remove80(s,o,a.rooms.at(-1));a.next=2;step80(o,1);
 assert(a.rooms.some(m=>m.fault));action80(s,o,'repair');
 assert(!a.rooms.some(m=>m.fault));
});
