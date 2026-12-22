import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {CHAPTERS,ORDER,currentStep,finished} from '../src/story20.js';
import {CLOTHES,feels,strain,advance,fresh,slowdown} from '../src/climate20.js';
import {MILES,REWARD,mergePass,nearbySpots} from '../src/passport20.js';
import {spots} from '../src/spots20.js';
import {ITEMS,BUILDINGS,RESEARCH} from '../src/data.js';
import {models20,driftwood} from '../src/models20.js';
import {mergeParts} from '../src/performance.js';
import {World} from '../src/sim.js';
test('every step belongs to exactly one chapter and old progress stays valid',()=>{
 assert.equal(new Set(ORDER).size,30);assert.equal(ORDER.length,30);
 assert.deepEqual([...ORDER].sort((a,b)=>a-b),Array.from({length:30},(_,i)=>i));
 assert.equal(ORDER[currentStep([])],0);assert.equal(ORDER[currentStep([0,1])],20);
 assert.deepEqual(finished([0,1,20,2,3,28]),[0]);
});
test('all rewards and clothes use real items',()=>{
 for(const r of [...CHAPTERS.map(c=>c.reward),...MILES.map(m=>m[1]),REWARD,...Object.values(CLOTHES).map(c=>c.cost)])for(const k in r)assert.ok(ITEMS[k],k);
});
test('body temperature: cold, heat, fitting clothes, shelter and thirst',()=>{
 const s=fresh();for(let i=0;i<600;i++)advance(s,-40,1);assert.ok(s.body<-.95&&slowdown(s)<1);
 s.wear='polar';for(let i=0;i<60;i++)advance(s,-40,1);assert.equal(s.body,0);
 for(let i=0;i<600;i++)advance(s,40,1);assert.ok(s.body>.95);
 assert.ok(feels({temp:-20,inside:true})>feels({temp:-20}));assert.ok(feels({temp:-20,fire:true})>=8);
 assert.ok(feels({temp:20,arid:true,day:1})>32);assert.equal(strain(20,CLOTHES.anzug.range),0);
 const a=fresh(),b=fresh();for(let i=0;i<300;i++){advance(a,15,1);advance(b,42,1)}assert.ok(b.thirst<a.thirst);
});
test('passport merges both sources and finds spots near the start',()=>{
 assert.deepEqual(mergePass({a:5},{a:3,b:9}),{a:3,b:9});
 for(const [name,lat,lon] of spots)assert.ok(nearbySpots([lat,lon]).some(s=>s.name===name));
 assert.equal(nearbySpots([47.2,7.6]).length,0);
});
test('wind wheel gives power without water, both buildings have models and research',()=>{
 const m={};models20(m);for(const k of ['windrad','taufaenger']){assert.ok(m[k].children.length&&BUILDINGS[k]&&RESEARCH.some(r=>r.unlocks.includes(k)))}
 const w=new World(new T.Scene(),{clone:k=>m[k]?.clone(true)||new T.Group()});w.place('windrad',0,0);assert.ok(w.powered(w.place('lederband',4,0)));
 w.step(.05,1);
});
test('merged rocks keep their triangles and colours in one mesh',()=>{
 const g=new T.Group();for(const c of ['#ff0000','#00ff00'])g.add(new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:c})));
 assert.equal(mergeParts(g),1);assert.equal(g.children.length,1);assert.equal(g.children[0].geometry.attributes.position.count,72);
 assert.ok(driftwood().children.length);
});
