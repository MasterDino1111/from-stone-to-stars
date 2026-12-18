import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {World} from '../src/sim.js';
import {ITEMS,BUILDINGS,RESEARCH,RESEARCH_NAMES} from '../src/data.js';
import {BUILD_GROUPS} from '../src/visuals.js';
import {Animals} from '../src/animals.js';
import {height,isWater,inIsland,R} from '../src/terrain.js';
import {buildProcModels} from '../src/procmodels.js';

const fixture=()=>new World(new THREE.Scene(),{clone:()=>new THREE.Group()});
const find=(w,pred)=>{for(let x=-50;x<50;x++)for(let z=-50;z<50;z++)if(pred(x,z))return [x,z];throw new Error('no tile')};

test('all building and research definitions resolve and appear in the build menu',()=>{
 const groups=BUILD_GROUPS.flatMap(g=>g.items);
 assert.equal(new Set(groups).size,Object.keys(BUILDINGS).length);
 for(const key of Object.keys(BUILDINGS))assert.ok(groups.includes(key),key);
 for(const r of RESEARCH){assert.ok(RESEARCH_NAMES[r.id]);r.unlocks.forEach(k=>assert.ok(BUILDINGS[k]));r.needs.forEach(k=>assert.ok(RESEARCH_NAMES[k]));Object.keys(r.cost).forEach(k=>assert.ok(ITEMS[k]));}
});
test('deck enables building on water and survives save/load',()=>{
 const w=fixture();
 const tile=find(w,(x,z)=>inIsland(x+.5,z+.5)&&isWater(x+.5,z+.5)&&!w.canPlace('steg',x,z));
 assert.match(w.canPlace('kiste',...tile),/Holzsteg/);
 const deck=w.place('steg',...tile);assert.equal(w.deckAt(tile[0]+.5,tile[1]+.5),deck);
 assert.equal(w.canPlace('kiste',...tile),null);const chest=w.place('kiste',...tile);
 assert.ok(chest.y>=deck.y+.13);assert.equal(w.at(...tile),chest);
 const w2=fixture();w2.load(w.serialize());assert.equal(w2.at(...tile).type,'kiste');assert.ok(w2.deckAt(...tile));assert.equal(w2.at(...tile).y,chest.y);
});
test('supported belts transfer items on a bridge at deck height',()=>{
 const w=fixture();
 const [x,z]=find(w,(x,z)=>[x,x+1,x+2].every(k=>inIsland(k+.5,z+.5)&&!w.canPlace('steg',k,z)));
 for(let k=0;k<3;k++)w.place('steg',x+k,z);const a=w.place('rutsche',x,z),b=w.place('rutsche',x+1,z),c=w.place('kiste',x+2,z);
 w.insert(a,'holz');for(let i=0;i<100;i++) w.step(.05,i*.05);
 assert.equal(c.store.holz,1);
});
test('grill consumes meat and wood, and outputs cooked meat',()=>{
 const w=fixture(),tile=find(w,(x,z)=>!w.canPlace('grillstelle',x,z)),b=w.place('grillstelle',...tile);
 w.insert(b,'fleisch');w.insert(b,'holz');
 for(let i=0;i<110;i++)w.step(.05,i*.05);
 assert.equal(b.out[0],'braten');assert.equal(b.buf.fleisch,0);assert.equal(b.buf.holz,0);
});
test('hunting targets only forward, deer take two hits, animals respawn',()=>{
 const obj=(x,z)=>{let o=new THREE.Group();o.position.set(x,0,z);return {o,target:o.position.clone()};};
 const a=Object.create(Animals.prototype);a.rabbits=[obj(-5,0),obj(4,0)];a.deer=[obj(9,0)];
 let hit=a.hunt(new THREE.Vector3(),0);assert.equal(hit.killed,true);assert.equal(a.rabbits[0].o.visible,true);
 hit=a.hunt(new THREE.Vector3(),0);assert.equal(hit.killed,false);hit=a.hunt(new THREE.Vector3(),0);assert.equal(hit.killed,true);
 assert.equal(a.revive(a.deer[0],46),false);assert.equal(a.deer[0].o.visible,true);
});
test('procedural models have geometry and expected interactive parts',()=>{
 const templates={};for(const k of ['item_erz','item_eisen','eisenerz','lehmofen','erzmine','hochofen','eisenband'])templates[k]=new THREE.Group();
 buildProcModels(templates);for(const key of ['steg','spielrutsche','trampolin','grillstelle','item_fleisch','item_braten','item_fell']){let meshes=0;templates[key].traverse(o=>{if(o.isMesh)meshes++;});assert.ok(meshes>0,key);}
 assert.ok(templates.grillstelle.getObjectByName('grill_spit'));
});
test('ruins generate away from saved structures without changing resource-node order',async()=>{
 const {createRuins}=await import('../src/exploration.js');const w=fixture();w.place('kiste',-27,-38);
 const before=w.nodes.length;const r=createRuins(w);assert.ok(r);assert.equal(w.nodes.length,before);
 assert.ok(Math.hypot(r.x+26.5,r.z+37.5)>1);
 assert.ok(r.g.children.length>20);
});
