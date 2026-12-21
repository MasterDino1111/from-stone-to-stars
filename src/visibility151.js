import {limit,range14} from './horizon14.js';

// Require a persistent change of weather before changing optical range.
// Integrate in log metres so the same rate limit works over four decades.
export function visibility(){
 let fog=false,age=0,range;
 return (dt,km,rain,wantsFog)=>{
  const cap=limit(km);
  age=!!wantsFog===fog?0:age+dt;
  if(age>=4){fog=!fog;age=0}
  const target=fog?230:range14(km,rain);
  if(range===undefined)range=target;
  const delta=Math.log(target/range);
  range=Math.min(cap,range*Math.exp(Math.max(-.19,Math.min(.19,delta*.32))*Math.min(.1,dt)));
  if(Math.abs(range-target)<.001*target)range=target;
  return range;
 };
}
