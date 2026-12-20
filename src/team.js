import {BUILDINGS,ITEMS} from './data.js';
// Personal session pouches settle back into the shared inventory when a player leaves.
// Save a single consolidated balance so loading a snapshot cannot duplicate a transfer.
export function pockets(){
 const bags=new Map();
 const get=id=>{if(!bags.has(id))bags.set(id,{});return bags.get(id);};
 function total(inv){
   const stock={...inv};
   for(const bag of bags.values())for(const [k,n] of Object.entries(bag))stock[k]=(stock[k]||0)+n;
   return stock;
 }
 function move(inv,id,op,k,n,to){
   if(!Object.hasOwn(ITEMS,k)||![1,5,10].includes(n)||!['take','give','pass'].includes(op)||op==='pass'&&(!to||id===to))return false;
   const src=op==='take'?inv:get(id),dst=op==='give'?inv:get(op==='pass'?to:id);
   if(!(src[k]>=n))return false;
   src[k]-=n;dst[k]=(dst[k]||0)+n;return true;
 }
 function release(id,inv){
   for(const [k,n] of Object.entries(get(id)))inv[k]=(inv[k]||0)+n;
   bags.delete(id);
 }
 return {get,total,move,release,all:()=>Object.fromEntries(bags)};
}
export function parseBlueprint(raw){
 if(typeof raw!=='string'||raw.length>80000)return null;
 try{
   const a=JSON.parse(raw);
   if(!Array.isArray(a)||!a.length||a.length>400)return null;
   if(a.some(p=>!p||!Object.hasOwn(BUILDINGS,p.t)||![p.dx,p.dz,p.r].every(Number.isInteger)||p.r<0||p.r>3||Math.min(p.dx,p.dz)<0||Math.max(p.dx,p.dz)>500))return null;
   return a.map(({t,dx,dz,r,recipe,rule})=>({t,dx,dz,r,recipe:Object.hasOwn(BUILDINGS,recipe)?recipe:undefined,
    rule:rule&&Object.hasOwn(ITEMS,rule.k)&&Number.isInteger(rule.n)&&rule.n>0&&rule.n<=999&&['lt','ge','off'].includes(rule.op)?{k:rule.k,n:rule.n,op:rule.op}:undefined}));
 }catch{return null;}
}
