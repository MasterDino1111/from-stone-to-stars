import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import '../src/v10.js';
import '../src/v12.js';
import {BUILDINGS,ITEMS,RESEARCH} from '../src/data.js';
import {goods,plants} from '../src/materials.js';
import {workshop} from '../src/workshop.js';
import {World} from '../src/sim.js';
import {recipes} from '../src/automation.js';
import {manual,planMaterials} from '../src/handbook.js';
import {pockets,parseBlueprint} from '../src/team.js';
import {configure} from '../src/industry.js';
import {faucet,protectedTile} from '../src/home.js';
import {height,region,inIsland} from '../src/terrain.js';
const tpl={};workshop(tpl);
function make(){
 const w=new World(new T.Scene(),{clone:k=>tpl[k]?.clone()||new T.Group()});
 w.floodLevel=-10;return w;
}
const run=(w,s)=>{for(let i=0;i<s*10;i++)w.step(.1,i/10);};
test('296 industrial goods have automated routes, plus hunting drops and snow',()=>{
 const reached=new Set(),known=new Set(RESEARCH.flatMap(r=>r.unlocks));
 for(let i=0;i<24;i++)for(const [id,d] of Object.entries(BUILDINGS)){
   if(!known.has(id)||d.program||!d.makes||!['producer','crafter'].includes(d.kind))continue;
   if(Object.keys(d.input||{}).every(k=>reached.has(k)))reached.add(d.makes);
 }
 assert.equal(Object.keys(goods).length,255);assert.equal(Object.keys(ITEMS).length,301);
 assert.deepEqual(Object.keys(ITEMS).filter(k=>!reached.has(k)).sort(),['fluegelstaub','haizahn','schnee','schuppe','vogelfeder']);
 for(const k in goods)assert.ok(tpl[ITEMS[k].model]);
 assert.equal(new Set(recipes).size,261);
 for(const id of recipes)assert.ok(known.has(id)&&BUILDINGS[id].input);
});
test('All 270 machines produce exactly one output per cycle into a chest',()=>{
 let n=0;
 for(const row of Object.values(plants))for(const id of Object.keys(row)){
   const w=make(),b=w.place(id,0,0),chest=w.place('kiste',1,0);
   w.place('wasserrad',0,2);Object.assign(b.buf,b.def.input);
   run(w,b.def.time+.3);
   assert.equal(chest.store[b.def.makes],1,id);n++;
 }
 assert.equal(n,270);
});
test('Handcraft is atomic, does not bypass electricity or research, and planner counts intermediates once',()=>{
 const inv={garn:3,baumwolle:1,rohoel:4};
 assert.equal(manual(inv,'werk_tuch',1,[]),false);
 assert.equal(manual(inv,'werk_tuch',2,recipes),false);
 assert.equal(manual(inv,'werk_granulat',1,recipes),false);
 assert.deepEqual(planMaterials('werk_tuch',2,inv,recipes),{need:{baumwolle:1},steps:{garn:1}});
 assert.equal(manual(inv,'werk_tuch',1,recipes),true);
 assert.equal(inv.tuch,1);assert.equal(inv.garn,1);
});
test('Circuit overload does not borrow from a distant generator',()=>{
 const w=make();w.place('solarpanel',0,0);w.place('wasserrad',50,50);
 const list=[-2,-1,0,1,2].map(x=>w.place('werk_motor',x,3));
 run(w,.1);assert.equal(w.hasElec(list[4]),false);assert.equal(w.net().circuits[0].off,1);
 w.place('solarpanel',-3,0);run(w,.1);assert.ok(w.hasElec(list[4]));
});
test('Curved belt hands goods to crossing without changing the incoming lane after reload',()=>{
 const w=make(),b=w.place('kurve',0,0);w.place('kreuzung',0,1,0);w.place('kiste',0,2);
 w.insert(b,'leder');run(w,.5);
 w.load(JSON.parse(JSON.stringify(w.serialize())));run(w,1);assert.equal(w.at(0,2).store.leder,1);
});
test('Truck picks only the requested surplus and leaves the warehouse reserve',()=>{
 const w=make(),a=w.place('bestelllager',0,0),b=w.place('vorratslager',2,0,0);
 w.place('wasserrad',0,2);w.place('strasse',1,0);
 configure(a,'tuch',8,'lt');b.store.tuch=16;run(w,6);assert.equal(a.store.tuch,6);assert.equal(b.store.tuch,10);
});
test('Utilities use actual water, lift height and protected plot boundaries',()=>{
 const w=make(),pump=w.place('werk_wasserkanne',0,0),sink=w.place('becken',2,0);
 w.place('wasserleitung',1,0);assert.equal(faucet(w,sink),false);
 w.place('wasserrad',0,3);const lift=w.place('hauslift',2,2);lift.up=true;
 run(w,4);assert.equal(faucet(w,sink),true);assert.equal(pump.out.length,0);
 assert.ok(w.surface(2.5,2.5,0)>lift.y+2);
 w.place('schutzzone',5,5);assert.ok(protectedTile(w,16,4));assert.ok(!protectedTile(w,19,5));
});
test('Personal transfers, save and disconnect conserve all goods',()=>{
 const a=pockets(),inv={garn:5};
 assert.ok(a.move(inv,'a','take','garn',5));
 assert.ok(a.move(inv,'a','pass','garn',1,'b'));
 assert.ok(!a.move(inv,'a','pass','garn',5,'b'));
 assert.equal(a.total(inv).garn,5);
 a.release('a',inv);a.release('b',inv);assert.equal(inv.garn,5);
});
test('Plans cannot import inventory, invalid coordinates or unknown machines',()=>{
 const raw={t:'kiste',r:0,dx:1,dz:0,store:{garn:200}};
 const parse=p=>parseBlueprint(JSON.stringify([p]));
 assert.equal(parse(raw)[0].store,undefined);assert.equal(parse({...raw,dx:-1}),null);
 assert.equal(parse({...raw,t:'unknown'}),null);
});
test('Streamed regions are deterministic outside old terrain bounds',()=>{
 const set=new Set();
 for(let x=650;x<7500;x+=192){
   set.add(region(x,843));assert.ok(inIsland(x,843));assert.ok(Number.isFinite(height(x,843)));
 }
 assert.equal(set.size,6);
});
test('In-progress vehicle kits survive saving, and paused power relays cannot supply a remote machine',()=>{
 const w=make(),fab=w.place('baufabrik',0,0);fab.recipe='rover';fab.kitT=5;
 w.load(JSON.parse(JSON.stringify(w.serialize())));
 assert.equal(w.at(0,0).kitT,5);assert.equal(w.at(0,0).recipe,'rover');
 w.place('wasserrad',5,0);const pole=w.place('ladestation',12,0),m=w.place('werk_motor',16,0);
 run(w,.2);assert.ok(w.hasElec(m));const old=w.net();run(w,.2);assert.equal(w.net(),old);
 pole.broken=true;run(w,.1);assert.equal(w.hasElec(m),false);
});
