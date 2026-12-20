import {inspect,run,heating} from './invent.js';
// The worker advances a 60-second test in 240 controller ticks.
onmessage=e=>{
 const {plan,input}=e.data,a=inspect(plan),vm={};let peak=20,temp=20,cycles=0,phase=0;
 for(let i=0;i<240;i++){
   run(a.cpu?a.rows:[],vm,{HINTEN:input,VORNE:cycles,LICHT:80,TEMP:Math.round(temp),REGEN:0,FUNK:0,TASTE:0});
   temp=heating(temp,a.motors,vm.on&&!a.fault,.25,0);
   const on=vm.on&&!a.fault&&temp<100;
   peak=Math.max(peak,temp);
   if(on&&a.transport&&(phase+=.25)>=a.cycle){phase=0;cycles++;}
 }
 postMessage({peak,cycles});
};
