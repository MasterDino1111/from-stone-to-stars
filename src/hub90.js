import './hub90.css';
const groups=[
 ['Bauen & Technik','btnBuild open37 studioOpen lab90 book30 projectOpen'],
 ['Wissen & Welt','life36open academyOpen btnLuma btnBook btnJournal btnStars btnMoon orbit90'],
 ['Spiel & Freunde','btnFriends btnGames btnSave btnSound btnMenu']
];
const $=id=>document.getElementById(id);
const norm=s=>s.toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export function hub90(openLab,recipe){
 const dock=$('menuBtns');
 const add=(id,t,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.onclick=fn;dock.append(b);};
 add('lab90','Weltlabor',()=>openLab(false));
 add('orbit90','Raumstation',()=>openLab(true));
 const modal=document.createElement('dialog');modal.id='hub90';
 modal.innerHTML='<header><h2></h2><button aria-label="Schliessen">✕</button></header><input type="search" aria-label="Suchen"><main></main>';
 document.body.append(modal);
 const input=modal.querySelector('input'),list=modal.querySelector('main');
 modal.querySelector('button').onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal)modal.close();};
 modal.onkeydown=e=>{
   e.stopPropagation();
   if(e.key==='Enter'&&e.target===input)list.querySelector('button')?.click();
 };
 function show(bag){
   modal.querySelector('h2').textContent=bag?'Rucksack':'Übersicht';
   input.value='';input.placeholder=bag?'Material suchen …':'Menü oder Funktion suchen …';
   const draw=()=>{
     list.replaceChildren();
     const q=norm(input.value.trim());
     for(const [name,ids] of bag?[['Bestand','']]:groups){
       const section=document.createElement('section'),h=document.createElement('h3');h.textContent=name;
       for(const el of bag?$('inv').querySelectorAll('[data-ware]'):ids.split(' ').map($)){
         if(!el||!norm([name,el.textContent,el.dataset.ware].join(' ')).includes(q))continue;
         const b=document.createElement('button');
         b.textContent=bag?el.querySelector('small').textContent+' · '+el.lastElementChild.lastChild.textContent:el.textContent;
         b.title=el.title;b.onclick=()=>{modal.close();bag?recipe(el.dataset.ware):el.click();};
         section.append(b);
       }
       if(section.childElementCount)list.append(h,section);
     }
     if(!list.childElementCount)list.textContent=q?'Keine Treffer': 'Dein Rucksack ist leer.';
   };
   input.oninput=draw;draw();modal.showModal();input.focus();
 }
 add('bag90','Rucksack',()=>show(true));
 add('all90','☰ Übersicht',()=>show(false));
 $('goal').classList.add('mini');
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
