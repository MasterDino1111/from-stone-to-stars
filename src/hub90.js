import {guide180} from './guide180.js';
import './hub90.css';
const $=id=>document.getElementById(id);
const norm=s=>s.toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export function hub90(openLab,openBag,laptop,quick,ctx){
 const dock=$('menuBtns');
 const add=(id,t,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.onclick=fn;dock.append(b);};
 add('lab90','Weltlabor',()=>openLab(false));
 add('orbit90','Raumstation',()=>openLab(true));
 const show=guide180(ctx);
 add('bag90','Rucksack',openBag);
 add('laptop100open','◈ Laptop',laptop);
 add('quick100','Schnellmenü',quick);
 add('hide100','HUD umschalten',()=>document.body.classList.toggle('quiet100'));
 const back=document.createElement('button');back.id='restore100';back.textContent='☰';back.title='HUD anzeigen';back.onclick=()=>document.body.classList.remove('quiet100');document.body.append(back);
 add('all90','☰ LUMA · Menü',()=>show(false));
 $('goal').classList.add('mini');
 return show;
}
export function filter90(area){
 const search=document.createElement('input');search.type='search';search.placeholder='Funktion suchen …';search.id='search90';
 const buttons=[...area.querySelectorAll('button')];
 function filter(){
   const q=norm(search.value.trim());
   for(const b of buttons)b.hidden=!norm(b.textContent+' '+b.title).includes(q);
 }
 search.oninput=filter;area.prepend(search);filter();
}

export function wheel100(){
 const modal=document.createElement('dialog');modal.id='wheel100';modal.setAttribute('aria-label','Schnellmenü');
 const choices=[['bag90','Rucksack'],['btnBuild','Bauen'],['btnLuma','LUMA'],['btnJournal','Reise'],['laptop100open','Laptop'],['btnSave','Speichern']];
 choices.forEach(([k,t],i)=>{
   const a=i*Math.PI/3,b=document.createElement('button');
   b.textContent=t;b.style.left=(50+34*Math.sin(a))+'%';b.style.top=(50-35*Math.cos(a))+'%';
   b.onclick=()=>{modal.close();idClick(k);};modal.append(b);
 });
 function idClick(k){$(k).click();}
 const x=document.createElement('button');x.innerText='✕';x.setAttribute('aria-label','Schliessen');x.onclick=()=>modal.close();modal.append(x);
 document.body.append(modal);
 return ()=>modal.showModal();
}
