// Resolve routes once at the checkpoint. An empty, unbranched belt may carry
// a batch. Occupied belts, junctions and mobile freight wait for a live host.
export function offlineRoutes(w){
 const index=new Map(w.buildings.map((b,i)=>[b,i])),list=[];
 const generators=w.net().nodes.filter(b=>['wasserrad','windrad','damm','geothermie'].includes(b.type));
 const live=b=>b&&!b.broken&&!b.paused&&!b.labStop&&!b.flooded&&(!b.def.elec||w.hasElec(b)&&generators.some(g=>Math.hypot(b.x-g.x,b.z-g.z)<=w.reachOf(g)));
 for(const b of w.buildings){
   if(list.length===256)break;
   const d=b.def;
   // The batch snapshot has no per-tree balances. Only a running world can debit them.
   if(d.near==='baum')continue;
   if(!live(b)||!['producer','crafter'].includes(d.kind)||!d.makes||!(d.time>0)||d.near&&!b.hasSource||b.out.length)continue;
   let next=w.at(...w.outTile(b)),steps=0;
   while(next?.def.kind==='belt'&&!next.item&&live(next)&&!next.def.turn&&!next.def.cross&&next.type!=='weiche'&&next.type!=='filter'&&steps++<20)next=w.at(...w.outTile(next));
   if(!live(next)||next===b)continue;
   const box=next.type==='kiste',limit=box?500:(next.def.input?.[d.makes]||0)*5;
   if(!limit||!box&&next.def.kind!=='crafter')continue;
   list.push({src:index.get(b),dst:index.get(next),out:d.makes,input:d.input||{},period:d.time,box,limit});
 }
 return list;
}
