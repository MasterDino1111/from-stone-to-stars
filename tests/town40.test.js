import test from 'node:test';
import assert from 'node:assert/strict';
import {district,example,syncPeople,monthly,contract} from '../src/district.js';
import {manageTown,valuation,cityPulse,city,price,rent} from '../src/town40.js';
function setup(){
 const s={money:20000,inv:{nahrung:5,holz:90,stein:90},journey:{}},d=district(s),w={buildings:[],nodes:[],byId:()=>null};
 const b={id:1,x:0,z:0,code:example(0),kind:0,name:'Villa',paint:0};
 d.sites.push(b,{...b,id:2,x:20,kind:1,code:example(1)});
 const cmd=(cmd,i=0,extra={})=>{const r=manageTown(s,w,{cmd,i,id:1,...extra});syncPeople(d);return r;};
 return {s,d,w,b,cmd,c:city(d)};
}
test('Lease survives saves, is exclusive and blocks demolition and double payment',()=>{
 const {s,d,w,b,cmd}=setup();cmd('rent');cmd('rent');
 contract(s,'give',1,1);contract(s,'remove',1);
 assert.equal(s.money,20000);assert.equal(b.families.length,1);assert.equal(d.sites.length,2);
 const restored=JSON.parse(JSON.stringify(s)),other=district(restored);
 monthly(restored,other);
 assert.equal(restored.money,20000+rent(b,0));
 assert.equal(other.soc.ledger.rent,rent(b,0));
 assert.equal(other.sites[0].families[0].cash,3640-rent(b,0));
});
test('Construction takes a minute, frees another apartment and consumes supplies once',()=>{
 const {s,d,w,b,cmd}=setup();cmd('rent');cmd('rent',1);cmd('extra',11);cmd('extra',11);
 assert.equal(s.inv.holz,70);assert.equal(s.inv.stein,75);assert.equal(s.money,19100);
 assert.equal(b.families.length,1);
 const tick=t=>cityPulse(s,w,t,0,{rainTarget:0,weatherTimer:50});
 cmd('inspect');tick(59);assert.ok(!b.visitor&&!b.floors);
 tick(1);cmd('rent',1);assert.equal(b.families.length,2);assert.equal(b.floors,1);
 assert.equal(valuation({...b,floors:11,finish:3,pool:true}),100000);
 assert.equal(price(b,0).price,valuation(b));
});
test('Bank and warehouse cannot withdraw stock twice, families pay per unit',()=>{
 const {s,d,b,c,cmd}=setup();
 cmd('deposit');cmd('withdraw');cmd('withdraw');assert.equal(s.money,20000);
 cmd('borrow');cmd('borrow');assert.equal(s.money,23000);assert.equal(c.loan,3300);
 cmd('rent');b.families[0].food=0;
 for(let i=0;i<2;i++)cmd('product',100,{k:'nahrung',name:'Brot'});
 assert.equal(c.products.length,1);assert.equal(s.inv.nahrung,0);
 monthly(s,d);assert.equal(c.ledger.sales,12);assert.equal(c.loan,3000);
 cmd('takeback');cmd('takeback');assert.equal(s.inv.nahrung,4);
});
test('Pay, experience, family formation and education share the city clock',()=>{
 const {s,d,b,cmd,c}=setup();contract(s,'hire',2,0);cmd('rent');cmd('extra',2);cmd('tax',10);
 cmd('promote');assert.equal(d.pay[0].wage,6);
 for(let i=0;i<3;i++)monthly(s,d);
 assert.equal(d.staff[0].balance,18);assert.equal(c.ledger.tax,24);
 cmd('promote');assert.equal(d.pay[0].wage,8);assert.equal(d.staff[0].xp,0);
 monthly(s,d);monthly(s,d);
 assert.equal(b.families[0].kids,1);assert.ok(b.families[0].education>0);
 cmd('recycle');assert.equal(s.inv.holz,88);
});
test('Insurance limits storm damage and renovation debits only once',()=>{
 const {s,d,b,cmd,c}=setup();cmd('extra',5);c.rain=1;d.months=1;monthly(s,d);
 assert.equal(b.damage,1);assert.equal(s.money,19988);
 cmd('extra',7);cmd('extra',7);assert.equal(s.money,19958);assert.equal(b.damage,0);
});
