import './bag100.css';
const id=k=>document.getElementById(k);
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const fmt=new Intl.NumberFormat('de-CH');
let options={pins:[],size:1};
try{
 const p=JSON.parse(localStorage.getItem('bag100'));
 if(Array.isArray(p?.pins))options.pins=p.pins;
 if([0,1,2].includes(p?.size))options.size=p.size;
}catch{}
const save=()=>{try{localStorage.setItem('bag100',JSON.stringify(options));}catch{}};
export function backpack100(state,items,icons,recipe,stop,books,explore){
 const modal=document.createElement('dialog');modal.id='bag100';modal.setAttribute('aria-label','Rucksack');
 modal.innerHTML='<header><h2>Rucksack</h2><output></output><button class="close100" aria-label="Schliessen">✕</button></header><nav><input type="search" placeholder="Material suchen …" aria-label="Material suchen"><select aria-label="Sortieren"><option>Nach Name</option><option>Grösste Menge</option><option>Kleinste Menge</option></select><button class="stars100">☆ Favoriten</button><button class="size100" title="Grösse wechseln">Aa</button></nav><section></section><footer>Material antippen für Rezepte · ★ heftet es vorne an die Spielanzeige</footer>';
 document.body.append(modal);
 if(explore){
  const more=document.createElement('button');more.textContent='Entdecken';
  more.onclick=()=>{modal.close();explore()};modal.querySelector('header').style.flexWrap='wrap';modal.querySelector('header').append(more);
 }
 if(books){
  const book=document.createElement('button');book.textContent='📚 Bücher';
  book.onclick=()=>{modal.close();books()};modal.querySelector('header').insertBefore(book,modal.querySelector('.close100'));
 }
 const $=s=>modal.querySelector(s),q=$('input'),sort=$('select'),list=$('section'),stars=$('.stars100');
 let only=false,last='';
 const pinned=k=>options.pins.includes(k);
 function draw(force=false){
   const all=Object.keys(items).filter(k=>state.inv[k]>0);
   const hash=all.map(k=>k+state.inv[k]).join('|');
   if(!force&&hash===last)return;
   last=hash;
   const term=norm(q.value.trim()),scroll=list.scrollTop;
   const keys=all.filter(k=>(!only||pinned(k))&&norm([items[k].name,k,items[k].category].join(' ')).includes(term));
   keys.sort((a,b)=>(+pinned(b)-pinned(a))||([0,1,-1][sort.selectedIndex]*(state.inv[b]-state.inv[a]))||items[a].name.localeCompare(items[b].name,'de'));
   modal.dataset.size=options.size;
   $('.size100').textContent=['Aa · M','Aa · L','Aa · XL'][options.size];
   $('output').textContent=keys.length+' / '+all.length+' Arten';
   stars.setAttribute('aria-pressed',only);
   list.replaceChildren();
   for(const k of keys){
     const card=document.createElement('article'),it=items[k];
     card.innerHTML='<button class="item100"><i></i><span></span><b></b></button><button class="pin100"></button>';
     const main=card.firstChild,pin=card.lastChild;
     main.firstChild.textContent=icons[k]||'◆';
     main.children[1].textContent=it.name;main.lastChild.textContent=fmt.format(state.inv[k]);
     main.title='Rezept für '+it.name;main.onclick=()=>{modal.close();recipe(k);};
     pin.textContent=pinned(k)?'★':'☆';pin.setAttribute('aria-label',it.name+' anheften');pin.setAttribute('aria-pressed',pinned(k));
     pin.onclick=()=>{options.pins=pinned(k)?options.pins.filter(v=>v!==k):[k,...options.pins];save();draw(true);order100();id('inv').scrollTop=0;};
     list.append(card);
   }
   if(!keys.length)list.textContent=!all.length?'Dein Rucksack ist leer.':only?'Keine passenden Favoriten.':'Kein passendes Material.';
   list.scrollTop=scroll;
 }
 function reset(){list.scrollTop=0;draw(true);}
 stars.onclick=()=>{only=!only;reset();};q.oninput=sort.onchange=reset;
 $('.size100').onclick=()=>{options.size=(options.size+1)%3;save();draw(true);};
 $('.close100').onclick=()=>modal.close();
 modal.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&e.target===q)list.querySelector('button')?.click();};
 return {show(){stop();q.value='';only=false;reset();modal.showModal();},update(){if(modal.open)draw();}};
}
export function order100(){
 const hud=id('inv');
 for(const el of hud.children){
   const i=options.pins.indexOf(el.dataset.ware);
   el.style.order=i<0?0:i-options.pins.length;
   el.classList.toggle('pinned100',i>=0);
 }
 if(options.pins.length)hud.scrollLeft=0;
}
