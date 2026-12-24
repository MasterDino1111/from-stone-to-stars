// Dimensions in metres. Positive local X is the uphill direction.
export function stepHeight(o,u,v){
 if(Math.abs(u)>o.l/2||Math.abs(v)>.61)return -Infinity;
 return o.y+o.h*(u/o.l+.5);
}
export function carry202(items,p,dt,canMove){
 for(const o of items||[]){
  if(o.shape!==20||o.ruin||o.open)continue;
  const c=Math.cos(o.a),s=Math.sin(o.a),x=p.x-o.x,z=p.z-o.z,u=x*c-z*s;
  if(Math.abs(stepHeight(o,u,x*s+z*c)-p.y)>.15)continue;
  const d=Math.min(dt*1.15,o.l/2-u);
  if(d>0&&canMove(p.x+d*c,p.z-d*s)){
   p.x+=d*c;p.z-=d*s;p.y+=d*o.h/o.l;
  }
  break;
 }
}
const has=(o,k)=>o.plan?.parts?.some(a=>a.kind===k);
export function devices202(items){
 const controls=items.filter(o=>o.kind==='rig'&&has(o,'sensor')&&has(o,'motor')&&has(o,'chip'));
 for(const door of items){
  if(door.kind!=='part'||door.ruin||![4,14].includes(door.shape))continue;
  const close=controls.filter(o=>Math.hypot(o.x-door.x,o.y-door.y,o.z-door.z)<=4);
  if(close.length){
   door.auto202=true;
   door.open=close.some(o=>o.active&&o.running);
  }else if(door.auto202){delete door.auto202;door.open=false}
 }
}
export function broadcast202(v,monitor){
 if(!monitor.active||!monitor.running||!has(monitor,'display')||!has(monitor,'chip'))return;
 return v.items.find(o=>o!==monitor&&o.active&&o.running&&has(o,'linse')&&has(o,'chip')&&o.plan.channel===monitor.plan.channel);
}
export function newSeat(type,ids,me){
 const count=({liner180:12,bus162:6,cargo162:6,schiene:4,camper180:3,doppel162:1})[type]||1;
 const i=[...new Set([...ids,me])].sort().indexOf(me);
 return i<count?i:-1;
}
export function suspension202(o,offset,dt){
 const rest=o.userData.rest??=o.position.y;
 let v=o.userData.v202||0,y=o.position.y-rest;
 const target=Math.max(-.14,Math.min(.14,offset));
 for(let left=Math.min(dt,.15);left>0;left-=.01){
  const h=Math.min(left,.01);
  v+=((target-y)*245-v*22)*h;
  y=Math.max(-.16,Math.min(.16,y+v*h));
 }
 o.userData.v202=v;o.position.y=rest+y;
}
export function ventures202(d,people){
 if(d.months%3||!d.months)return;
 const candidates=people.filter(f=>f.cash>=900+(f.rent||0)&&f.joy>=60&&!d.sites.some(b=>b.firm?.owner202===f.i));
 const b=d.sites.find(b=>[3,4,6,8,9,10].includes(b.kind)&&!b.firm&&d.staff.some(t=>t.id===b.id&&t.active));
 if(!candidates.length||!b)return;
 const owner=candidates[0];owner.cash-=500;
 b.firm={name:b.name+' · Familienbetrieb',owner202:owner.i,fund:500,profit:0};
 return b;
}
export function accounts202(f){
 const names=['Haushalt',...(f.partner?['Partner/in']:[]),...(f.kids?['Kind']:[])];
 const balances=f.accounts202??=[0,0,0];
 // Set aside part of the monthly disposable balance, preserving rent and food.
 const saved=names.length===1?0:Math.max(0,Math.min(30,Math.floor((f.cash-(f.rent||0)-150)*.05)));
 f.cash-=saved;
 for(let i=0;i<saved;i++)balances[i%names.length]++;
 if(f.cash<(f.rent||0)+30){
  const draw=Math.min(balances[0],(f.rent||0)+30-f.cash);
  balances[0]-=draw;f.cash+=draw;
 }
 return balances;
}
