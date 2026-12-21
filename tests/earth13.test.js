import test from 'node:test';
import assert from 'node:assert/strict';
import {point,coordinates,earth,local,relief,ground13,mercator,sample,decode,quality} from '../src/geo13.js';
import {forge,available} from '../src/forge13.js';
test('Decimal degrees and long Maps/Earth links select the pin before the camera',()=>{
 assert.deepEqual(coordinates('46.9, 7.4'),[46.9,7.4]);
 assert.deepEqual(coordinates('https://www.google.com/maps/place/x/@46.9,7.4,200m/data=!3d47.1!4d8.5'),[47.1,8.5]);
 assert.deepEqual(coordinates('https://earth.google.com/web/@-33.86,151.2,83a'),[-33.86,151.2]);
 assert.deepEqual(coordinates('https://maps.google.com/?q=20%2C30'),[20,30]);
 for(const v of ['91,2','2,181','',null,'https://maps.app.goo.gl/xxxxx','1.2.2,3'])assert.equal(coordinates(v),undefined);
});
test('Metre scale and longitude wrap at the dateline',()=>{
 for(const lat of [0,45,80]){
  const [a,b]=point([lat,179.9999],1000,0);
  assert.ok(b<0);
  assert.ok(Math.abs((b+180.0001)*111195.08*Math.cos(lat*Math.PI/180)-1000)<.01);
  assert.ok(Math.abs(a-lat)<.00001);
 }
 assert.deepEqual(mercator(0,0),[.5,.5]);
});
test('Terrarium numbers, subpixel interpolation and the polar fallback',()=>{
 assert.equal(decode(128,0,0),0);
 assert.equal(decode(127,255,128),-.5);
 assert.equal(sample([1,2,3,4],2,2,.5,.5),2.5);
 assert.equal(sample([1,2,3,4],2,2,-.5,.5,true),2.5);
 earth.base=new Float32Array(720*360).fill(41);
 assert.equal(relief(90,180),41);
 assert.equal(relief(-90,-180),41);
 earth.origin=[45.975,7.683];
 assert.deepEqual(local(1.5,5.5),earth.origin);
 earth.tiles.set('13/4270/2915',new Float32Array(65536).fill(2838));earth.revision++;
 assert.match(quality(...earth.origin),/13 m/);
 assert.equal(ground13(1.5,5.5),2838);
 earth.origin=null;
});
test('Forge rejects missing research, broken stations, insufficient stock and duplicates without losing materials',()=>{
 const s={journey:{},inv:{holz:2,kupfer:3,kohle:1},researched:[]},w={buildings:[{type:'lehmofen',broken:true}]};
 assert.ok(forge(s,w,1));s.researched.push('lehmofen','jagd');assert.ok(forge(s,w,1));
 w.buildings[0].broken=false;s.inv.kupfer=2;assert.ok(forge(s,w,1));assert.equal(s.inv.holz,2);
 s.inv.kupfer=5;assert.equal(forge(s,w,1),'');assert.equal(available(s,1),true);
 assert.ok(forge(s,w,1));assert.equal(s.inv.kupfer,2);assert.ok(forge(s,w,-1));
});
