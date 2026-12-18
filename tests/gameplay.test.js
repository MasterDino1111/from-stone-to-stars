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

import {cell,cells,rooms,routes,solid,roof,doors} from '../src/mountain.js';
import {joint} from '../src/motion.js';
test('all tunnel centre lines clear the astronaut and meet outside terrain',()=>{
 for(const path of routes)for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[c,d]=path[i];
   for(let j=0;j<=100;j++){
     const x=a+(c-a)*j/100,z=b+(d-b)*j/100;
     assert.equal(solid(x,z,.38),false);
     if(Math.abs(z)<24)assert.equal(cell(x,z),1);
     assert.ok(roof(x,z)-height(x,z)>2.3);
   }
 }
 assert.equal(rooms.length,7);
 for(const {x,z} of doors)assert.ok(!cell(x,z)&&inIsland(x,z)&&!isWater(x,z));
 assert.equal(cell(92,22),1);assert.ok(solid(89,22));
});
test('expanded land, mining reserve and joint flexion',()=>{
 assert.ok(R>120&&inIsland(96,26));assert.ok(fixture().canPlace('kiste',96,0));
 const leg=new THREE.Mesh(new THREE.BoxGeometry(.14,.8,.15).translate(0,-.4,0));
 const bend=joint(leg,-.4,-1);bend(.6);assert.deepEqual(leg.morphTargetInfluences,[1,0]);
 bend(0);assert.deepEqual(leg.morphTargetInfluences,[0,0]);
});

import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {bindSuit} from '../src/motion.js';
test('real suit keeps shoulder and hip anchors attached in swim, lean and float poses',async()=>{
 const bytes=readFileSync(new URL('../public/models/astronaut_rig.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
 const part=name=>scene.getObjectByName('astro_'+name);
 const actor={body:part('body'),armL:part('arm_l'),armR:part('arm_r'),legL:part('leg_l'),legR:part('leg_r')};
 const limbs=[actor.armL,actor.armR,actor.legL,actor.legR];
 const anchors=limbs.map(o=>o.position.clone());
 bindSuit(actor);
 for(const angle of [0,-.5,.35,-1.3]){
   actor.body.rotation.set(.1,.4,angle);
   for(const [i,limb] of limbs.entries()){
     limb.rotation.z=Math.sin(i+angle)*2;
     const actual=limb.getWorldPosition(new THREE.Vector3());
     assert.ok(actual.distanceTo(actor.torso.localToWorld(anchors[i].clone()))<1e-6);
   }
 }
});
test('both side routes climb and descend, with dry floors and headroom',()=>{
 for(const path of routes.slice(0,2)){
   const elevations=path.map(([x,z])=>height(x,z));
   const crest=Math.max(...elevations);
   assert.ok(crest-elevations[0]>3.4&&crest-elevations.at(-1)>3.4);
   assert.ok(crest-height(96,0)>4);
 }
 for(const [a,b,k] of cells)if(k===1){
   const x=a+.5,z=b+.5;
   if(Math.min(Math.hypot(x-87,z-15),Math.hypot(x-108,z+13))<3.5)continue;
   assert.ok(height(x,z)>.1&&roof(x,z)-height(x,z)>2.8);
   assert.ok(Math.hypot(height(x+.5,z)-height(x-.5,z),height(x,z+.5)-height(x,z-.5))<.85);
 }
});
