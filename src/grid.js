// Cable coverage forms islands. Consumers are shed from newest to oldest within each island.
const watts={solarpanel:12,wasserrad:24,windrad:16,akku:12,reaktor:96,generator:32,damm:64,geothermie:40};
const center=b=>[b.x+b.def.size/2,b.z+b.def.size/2];
export function grid(world,nodes,parent){
 const roots=nodes.map((_,i)=>i),pos=nodes.map(center),reach=nodes.map(n=>world.reachOf(n));
 function root(i){while(i!==roots[i])i=roots[i];return i;}
 for(let i=0;i<pos.length;i++)for(let j=0;j<i;j++){
   if(Math.hypot(pos[i][0]-pos[j][0],pos[i][1]-pos[j][1])<=Math.max(reach[i],reach[j]))roots[root(i)]=root(j);
 }
 const circuits=new Map(),supply=new Map();
 nodes.forEach((b,i)=>{
   const id=root(i);
   if(!circuits.has(id))circuits.set(id,{capacity:0,demand:0,load:0,off:0});
   circuits.get(id).capacity+=watts[b.type]||0;
 });
 const consumers=world.buildings.filter(b=>b.def.elec||b.def.power||b.def.kind==='lamp');
 for(const b of consumers){
   const [x,z]=center(b);
   const i=pos.findIndex(([a,c],j)=>(a-x)**2+(c-z)**2<=reach[j]**2);
   b.overload=false;
   if(i<0||b.broken||b.paused){supply.set(b,false);continue;}
   const circuit=circuits.get(root(i)),cost=b.def.kind==='belt'?0.25:b.def.kind==='crafter'?3:b.def.kind==='producer'?2:1;
   circuit.demand+=cost;
   if(circuit.load+cost<=circuit.capacity)circuit.load+=cost;
   else {b.overload=true;circuit.off++;}
   supply.set(b,!b.overload);
 }
 return {nodes,parent,circuits:[...circuits.values()],supply};
}
