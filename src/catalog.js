import {BUILDINGS,ITEMS,RESEARCH,RESEARCH_NAMES} from './data.js';
import {BUILD_GROUPS} from './visuals.js';
export const unlockTech=id=>RESEARCH.find(r=>r.unlocks.includes(id));
const normalize=t=>t.toLowerCase().replaceAll('ae','ä').replaceAll('ue','ü').replaceAll('oe','ö').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const terms=new Map();
for(const g of BUILD_GROUPS)for(const id of g.items){
 const d=BUILDINGS[id];
 terms.set(id,normalize([d.name,g.name,d.desc,ITEMS[d.makes]?.name,RESEARCH_NAMES[unlockTech(id)?.id],...Object.keys(d.cost).map(k=>ITEMS[k].name)].join(' ')));
}
export const addTerm=(id,text)=>terms.set(id,normalize(text));
export function catalog(category,search,favorites,known,affordable,ready){
 const query=normalize(search.trim()).split(/\s+/);
 const group=category<0?[...favorites]:query[0]?[...terms.keys()]:BUILD_GROUPS[category].items;
 return group.filter(t=>terms.has(t)&&query.every(q=>terms.get(t).includes(q))&&(!ready||known.has(t)&&affordable(t)))
 .sort((a,b)=>Number(known.has(b))-Number(known.has(a)));
}
