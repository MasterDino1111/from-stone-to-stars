import {nearestSite} from './terrain.js';
import {ITEMS} from './data.js';

export function frontierLabel(site,j){
 const town=j.settlements?.[site.id];
 if(town)return 'Aussenposten · '+town.people+' Bewohner · '+town.food+' Rationen · '+town.stock+' Platten abholen · Umschalt + E versorgen';
 return site.name+' · '+site.n+' '+ITEMS[site.item].name+' sammeln'+(site.zone==='Ruinenstadt'?' · Umschalt + E für Siedlung (4 Balken, 4 Ziegel)':'');
}
export function frontierAction(state,p,time,a,dry=false){
 const j=state.journey,inv=state.inv,s=nearestSite(p,j,time);
 if(!s||s.id!==a.site)return 'Zu weit weg oder bereits abgeerntet.';
 const towns=j.settlements??={},t=towns[s.id];
 if(t){
   if(!a.supply){
     if(!t.stock)return 'Lager leer. Liefere Brot und Wasser mit Umschalt + E.';
     inv.platte+=t.stock;t.stock=0;return 'Metallplatten abgeholt';
   }
   const n=Math.min(12-t.food,inv.brot,inv.wasserkanne);
   if(!(n>0))return 'Speicher voll oder Brot und Wasser fehlen.';
   inv.brot-=n;inv.wasserkanne-=n;t.food+=n;return n+' Rationen geliefert';
 }
 if(a.supply&&s.zone==='Ruinenstadt'){
   if(Object.keys(towns).length>=24)return 'Maximal 24 Siedlungen pro Welt';
   if(!state.creative){
     if(inv.balken<4||inv.ziegel<4)return 'Vier Balken und vier Ziegel nötig';
     inv.balken-=4;inv.ziegel-=4;
   }
   towns[s.id]={people:2,food:0,stock:0,next:time+120};
   return 'Siedlung gegründet · Liefere Brot und Wasser mit Umschalt + E.';
 }
 inv[s.item]=(inv[s.item]||0)+s.n;
 const living=['Moor','Dschungel','Wüste'].includes(s.zone);
 (j.harvests??={})[s.id]=time+s.delay*(living&&dry?1.8:1);
 return '+'+s.n+' '+ITEMS[s.item].name;
}
export function advanceSettlements(j,time){
 for(const [k,end] of Object.entries(j.harvests||{}))if(time>=end)delete j.harvests[k];
 for(const t of Object.values(j.settlements||{})){
   if(t.next>time)continue;
   let cycles=Math.floor((time-t.next)/120)+1;
   t.next+=120*cycles;
   while(cycles>0&&t.food>0){
     t.food--;cycles--;t.stock=Math.min(60,t.stock+t.people);
     t.people=Math.min(8,t.people+1);
   }
   t.people=Math.max(1,t.people-cycles);
 }
}
