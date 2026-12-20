import test from 'node:test';
import assert from 'node:assert/strict';
import {frame,point,origin,shift,local,radius,elevation,build,production} from '../src/globe110.js';
for(let i=0;i<7;i++)test('Globe '+i+' closes along meridian and equator without a polar seam',()=>{
 const r=radius(i);
 for(const [x,z] of [[1,0],[0,1],[.6,.8]]){
   let f=frame();
   const n=1024,s=2*Math.PI*r/n;
   for(let j=0;j<n;j++){
     const a=point(f,s*x,s*z,r),b=local(f,a,r);
     assert.ok(Math.abs(b.x-s*x)<1e-6&&Math.abs(b.z-s*z)<1e-6);
     const next=shift(f,s*x,s*z,r);
     assert.ok(Math.abs(elevation(i,next.n)-elevation(i,a))<1e-7);
     f=next;
   }
   assert.ok(f.n.distanceTo(origin())*r<1e-5);
 }
});
test('Colony stays at its location after reload and has no double production',()=>{
 const s={journey:{},inv:{stahl:6,chip:1}},r=radius(4);
 const put=(k,x)=>build(s,4,point(frame(),x,0,r),k);
 assert.ok(put('Farm',0));assert.equal(put('Fabrik',0),null);assert.equal(s.inv.stahl,0);
 s.creative=true;assert.ok(put('Farm',1));
 for(const [k,x] of [['Solarturm',7],['Farm',14],['Wohnkuppel',21],['Fabrik',93]])assert.equal(put(k,x),null);
 const list=JSON.parse(JSON.stringify(s.journey.frontier[4]));
 const now=Date.now()+61000;production(list,r,now);production(list,r,now+60000);production(list,r,now+60000);
 assert.equal(list[3].people,2);assert.equal(list[2].stock,2);assert.equal(list[4].stock,0);assert.equal(list[0].stock,1);
});
