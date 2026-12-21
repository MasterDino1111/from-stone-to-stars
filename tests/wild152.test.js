import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {catalog} from '../src/species152.js';
import {model} from '../src/models152.js';
import {drops,pack,unpack,wound,members} from '../src/hunt152.js';
import {createGroup,step,migrate} from '../src/ecology152.js';
import {peerTravel} from '../src/travel13.js';
import {ITEMS} from '../src/data.js';

test('all catalogue entries have finite model parts and inventory loot',()=>{
 assert.equal(new Set(catalog.map(a=>a.name)).size,190);
 for(const a of catalog){
  let parts=0;
  model(a,.3,(...values)=>{parts++;assert.ok(values.every(Number.isFinite),a.name)});
  assert.ok(parts>1,a.name);
  for(const [k,n] of Object.entries(drops(a)))assert.ok(ITEMS[k]&&n>0,k);
 }
});
const shark=()=>createGroup(10,catalog.find(a=>a.shape==='shark'),0,0,0);
test('shark attacks swimmers with cooldown and ignores safe and dry players',()=>{
 const g=shark();let hits=0;
 const run=(t,swim,safe)=>step([g],t,.125,()=>false,()=>{},[{x:1,y:0,z:0,swim,safe,hit:()=>hits++}]);
 run(200,false,false);run(201,true,true);assert.equal(hits,0);
 run(202,true,false);run(203,true,false);assert.equal(hits,1);
});
test('one kill once and identical member IDs for late join',()=>{
 const g=shark();g.n=3;
 const id=members(g)[1].id;
 assert.equal(wound(g,id,100,10).haizahn,1);
 assert.equal(wound(g,id,100,10),undefined);
 const [remote]=unpack(pack([g]));
 assert.deepEqual(remote.members.map(m=>m.id),[1,3]);
 assert.equal(remote.a,g.a);
});
test('group breeds and changes seasonal destination',()=>{
 const g=createGroup(12,catalog.find(a=>a.count>=3),0,0,0);
 g.energy=1;g.next=0;
 step([g],200,.125,()=>true,()=>{});
 assert.equal(g.young,1);
 assert.notDeepEqual(migrate(g,0),migrate(g,1800));
});
test('peer paddles, switches to ski carving and brakes without duplicating rig',()=>{
 const scene=new T.Scene(),a={pos:new T.Vector3(2,5,7),face:1};
 for(const k of ['obj','body','armL','armR','legL','legR'])a[k]=new T.Group();
 peerTravel(scene,a,[4,3,0,0,0,0,1,.1,.2,0],1);
 assert.ok(a.travel.kits[4].visible&&a.obj.position.y<5&&a.travel.paddle.rotation.x>0);
 peerTravel(scene,a,[1,15,1,1,0,0,0,-.15,0,0],1);
 assert.equal(scene.children.length,1);
 assert.ok(!a.travel.kits[4].visible&&a.travel.kits[1].visible);
 assert.ok(a.body.rotation.x>.3&&a.travel.runners[0].rotation.y*a.travel.runners[1].rotation.y<0);
});
