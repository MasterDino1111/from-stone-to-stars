import {cleanPlan} from './invent.js';
import {plot} from './projects.js';
export function tradeCode(code){
 if(typeof code!=='string'||code.length>60000||!code.startsWith('LUMA1-'))throw Error('Ungültiger Code');
 const plan=cleanPlan(JSON.parse(decodeURIComponent(atob(code.slice(6)))));
 return {name:plan.name,code:'LUMA1-'+btoa(encodeURIComponent(JSON.stringify(plan)))};
}
export function exchange(){
 const listings=new Map(),purchases=new Map();
 let next=1;
 return {
   packet:()=>({offers:[...listings].map(([id,{name,price,no}])=>({id,name,price,no})),orders:Object.fromEntries(purchases)}),
   leave(id){listings.delete(id);purchases.delete(id);},
   clear(){listings.clear();purchases.clear();},
   act(a,id,bags,s){
     if(a.op==='cancel'){listings.delete(id);return 'Angebot zurückgezogen.';}
     if(a.op==='offer'&&[1,5,10].includes(a.price)){
       try{listings.set(id,{...tradeCode(a.code),price:a.price,no:next++});return 'Bauplan angeboten.';}
       catch{return 'Bitte den Exportcode aus F7 einfügen.';}
     }
     if(a.op==='buy'){
       const item=listings.get(a.id);
       if(!item||item.no!==a.no||id===a.id)return 'Angebot nicht mehr verfügbar.';
       const owned=purchases.get(id)||[];
       if(owned.length>=4)return 'Archiviere zuerst einen Kauf in F7 und entferne ihn hier.';
       if(!bags.move(s.inv,id,'pass','gold',item.price,a.id))return 'Zu wenig Gold im persönlichen Beutel.';
       owned.push(item);purchases.set(id,owned);listings.delete(a.id);return 'Plan gekauft. Im Markt kopieren und in F7 importieren.';
     }
     if(a.op==='forget'){purchases.set(id,(purchases.get(id)||[]).filter(x=>x.no!==a.no));return 'Eintrag entfernt.';}
     return 'Ungültige Aktion.';
   }
 };
}
export function privatePlot(s,id,x,z,size=1){
 const c=s.journey.company;
 if(!c?.rights)return false;
 for(let i=0;i<size;i++)for(let k=0;k<size;k++){
   const key=plot({x:x+i,z:z+k}),who=c.rights[key];
   if(c.lots[key]&&who&&who!==id)return true;
 }
 return false;
}
