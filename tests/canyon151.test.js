import test from 'node:test';
import assert from 'node:assert/strict';
import {earth,inCanyon,relief,mercator} from '../src/geo13.js';
import {canyonRing} from '../src/horizon14.js';
import {clearRim} from '../src/canyon151.js';
test('Südrand verwendet das feinste verfügbare Höhenraster',()=>{
 const lat=36.06162,lon=-112.10808;
 assert.ok(inCanyon(lat,lon)&&!inCanyon(46,7));
 earth.base=new Float32Array(720*360);
 const [x,y]=mercator(lat,lon).map(t=>Math.floor(t*16384));
 earth.tiles.set('14/'+x+'/'+y,new Float32Array(65536).fill(2172));
 assert.equal(relief(lat,lon),2172);
 assert.equal(relief(lat,lon,true,true),2172);
});
test('Canyonpanorama bleibt bis zum Horizont geordnet',()=>{
 for(const n of [220,320]){
  for(let j=1;j<=n;j++)assert.ok(canyonRing(j,n)>canyonRing(j-1,n));
  assert.ok(canyonRing(n,n)>200000);
 }
});
test('Freier Blick nach Norden, Holz auf dem Plateau',()=>{
 assert.ok(clearRim({x:1,z:0},()=>0));
 assert.ok(clearRim({x:11,z:10},x=>x));
 assert.ok(!clearRim({x:1,z:12},()=>0));
});
