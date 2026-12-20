import test from 'node:test';
import assert from 'node:assert/strict';
import {district,example,survey,offer,appraisal,contract,monthly,syncPeople,tickDistrict,applicants,kinds,roles,wishes,findPlot,buildSite} from '../src/district.js';
import {starter,freeStats,encodeFree,freeModel} from '../src/free37.js';
import {fitPlan,customCar} from '../src/garage.js';
import {model,drawDistrict} from '../src/districtView.js';
import * as T from 'three';
const state=()=>({money:100,journey:{},creative:true});
const site=(kind,id=1)=>({id,kind,x:0,y:1,z:0,code:example(kind),paint:0});
function action(s,op,id,i){const r=contract(s,op,id,i);syncPeople(district(s));return r;}
test('All facility plans are furnished. Classroom checks accessible desks, chairs, blackboards and walls',()=>{
 for(const [i] of kinds.entries()){const a=site(i);assert.deepEqual(survey(a.code,i).errors,[]);assert.ok(model(a).children.length===3);}
 const a=example(1);assert.equal(survey(a,1).classes.length,2);assert.equal(survey(a,1).seats,4);
 for(const k of ['C','B','T','D'])assert.ok(survey(a.replaceAll(k,'W'),1).errors.length);
 assert.ok(survey(a.replace('W','.'),1).errors.length);
});
test('A house pays 100%, 80% or a lower amount one time only',()=>{
 const s=state(),d=district(s),a=site(0);d.sites.push(a,site(0,2));
 assert.equal(offer(a,0).price,39400);assert.equal(offer(a,0).percent,100);
 a.code=a.code.replace('R','F');const q=offer(a,0);
 assert.equal(q.percent,80);assert.equal(q.price,30560);assert.match(q.missing[0],/Regal/);
 action(s,'give',1,0);action(s,'give',2,0);assert.equal(s.money,30660);
 assert.equal(d.sites[0].sale.price,30560);assert.equal(d.sites[1].res,undefined);
 a.code=a.code.replace('L','F');assert.equal(offer(a,0).price,22320);
});
test('Every request is achievable and matching cannot overpay',()=>{
 for(const [i,[,,needs]] of wishes.entries()){
   const a=site(0),tiles=[...a.code.replace(/[SRL]/g,'F')];
   if(i===2)tiles[25]='S';
   for(const [k,n] of Object.entries(needs))for(let j=tiles.filter(t=>t===k).length;j<n;j++)tiles[tiles.indexOf('F')]=k;
   a.code=tiles.join('');assert.equal(offer(a,i).price,appraisal(survey(a.code,0)).value,'family '+i);
 }
});
test('Teacher salaries accrue in game months, survive saves, and stop on dismissal',()=>{
 const s=state(),d=district(s);d.sites.push(site(1));
 action(s,'hire',1,0);action(s,'hire',1,4);action(s,'hire',1,5);
 assert.equal(d.staff.length,2);tickDistrict(s,299);assert.equal(s.money,100);
 const saved=JSON.parse(JSON.stringify(s)),dd=district(saved);
 tickDistrict(saved,1);assert.equal(saved.money,66);assert.equal(dd.staff[1].balance,28);assert.equal(dd.places,4);
 action(saved,'fire',1,4);tickDistrict(saved,300);assert.equal(saved.money,60);
 saved.money=1;tickDistrict(saved,300);assert.equal(dd.places,0);assert.equal(saved.money,1);
});
test('All paid professions have a workplace and actual salary. Vacancies, income and payroll are conserved',()=>{
 assert.equal(roles.length,18);assert.equal(applicants.length,42);
 for(const [i,[name,skill,wage,r]] of applicants.entries()){
   const s=state(),d=district(s);d.sites.push(site(roles[r][1]),site(0,2));
   action(s,'give',2,0);action(s,'hire',1,i);action(s,'hire',1,i);assert.equal(d.staff.length,1);
   monthly(s,d);assert.equal(s.money,39500-wage+roles[r][3],name);assert.equal(d.staff[0].balance,wage);
   assert.equal(d.people.length,2);
 }
});
test('World placement, collision index and actors work and reject overlapping sites',()=>{
 const s=state(),d=district(s),w={root:new T.Group(),at:()=>null},pos={x:51,z:45};
 const a=findPlot(w,d,pos,site(0));assert.ok(a);delete a.id;
 assert.equal(buildSite(s,w,pos,a),'');assert.ok(buildSite(s,w,pos,a));
 action(s,'give',1,0);drawDistrict(w,s,pos,.05);assert.equal(w.districtActors.size,1);
 assert.equal(w.cityTiles.size,63);assert.equal(w.districtModels.size,1);
});
test('Free vehicles retain dimensions and angles and reject unattached, invalid and stale edits',()=>{
 for(const type of ['rover','bootshaus','flieger']){
  const s=state(),frame=starter(type),code=encodeFree(frame),b={id:1,type};
  assert.equal(freeStats(code,type).error,'');assert.equal(freeModel(freeStats(code,type)).children.length,frame.length);
  assert.ok(fitPlan(s,b,code,null));assert.ok(customCar(code,type));assert.equal(fitPlan(s,b,code,null),false);
  frame[1][7]=45;assert.equal(freeStats(encodeFree(frame),type).data[1][7],45);
  frame[1][1]=599;assert.ok(freeStats(encodeFree(frame),type).error);
  frame[1][1]=800;assert.equal(freeStats(encodeFree(frame),type),null);
 }
});
test('A free shell reserves its own tiles and preserves its original machine and opening',()=>{
 const w={at:()=>null},s=state(),pos={x:51,z:45},b=findPlot(w,district(s),pos,site(7));
 w.at=(x,z)=>x===b.x+5&&z===b.z+4?{type:'saegewerk'}:null;
 delete b.id;b.code=b.code.slice(0,49)+'X'+b.code.slice(50);
 assert.equal(buildSite(s,w,pos,b),'');
 assert.equal(w.cityTiles.has((b.x+5)+','+(b.z+4)),false);assert.equal(w.cityTiles.size,62);
});
test('Absent guests simulate motion only. A second contract for an occupied trade is declined.',()=>{
 const s=state(),d=district(s);d.sites.push(site(2));
 action(s,'hire',1,8);action(s,'hire',1,9);
 assert.equal(d.staff.length,1);tickDistrict(s,302,true);assert.equal(s.money,100);assert.equal(d.months,0);
 assert.ok(d.people[0].xyz.every(Number.isFinite));
});
test('House values use interior area and furnishings, with a real minimum and ceiling',()=>{
 const plan=rows=>survey([...rows,...Array(9-rows.length).fill('')].map(r=>r.padEnd(11,'.')).join(''),0);
 const tiny=plan(['WWWW','WSFW','WWDW']);
 assert.deepEqual(tiny.errors,[]);assert.equal(appraisal(tiny).value,1000);
 assert.equal(appraisal(plan(['WWWWW','WSFFW','WWDWW'])).value,2000);
 assert.equal(appraisal(plan(['WWWWW','WSLFW','WWDWW'])).value,3000);
 const villa=plan(['WGGGGGGGGGW','WSSSSSFFFKW','WRRRRFFFFKW','WLLLLLLFFTW','WFFFFFFFFTW','WCCFFFFFFTW','WPPFFFFFFFW','WFFFFFFFFFW','WWWWWDWWWWW']);
 assert.deepEqual(villa.errors,[]);assert.equal(appraisal(villa).value,100000);
 assert.equal(appraisal(survey(example(1),1)).layout,6000);
});
