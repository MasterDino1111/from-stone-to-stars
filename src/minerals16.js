// Values are game balance parameters, not measured material properties.
export const minerals={
 lithium:['Lithium','#b695ad',4,2],nickel:['Nickel','#adc4aa',7,6],chrom:['Chrom','#9aaad4',7,8],
 wolfram:['Wolfram','#606783',10,9],platin:['Platin','#e6e2d1',10,6],silber:['Silber','#c0dafa',7,3],
 blei:['Blei','#768097',9,2],magnesium:['Magnesium','#e9cabd',2,3],graphit:['Graphit','#454956',2,1],
 schwefel:['Schwefel','#efc733',2,2],phosphat:['Phosphat','#8db38c',3,4],selteneerden:['Seltene Erden','#4fb9b0',5,5],
 uranerz:['Uranerz','#8f9946',9,5],rubin:['Rubin','#e24563',4,9],saphir:['Saphir','#5574da',4,9]
};
const metal=[
 ['stahl','Stahl',8,7],['aluminium','Aluminium',3,3],['kupfer','Kupfer',8,3],['bronze','Bronze',7,5],
 ['messing','Messing',7,4],['titan','Titan',4,8],['nickel','Nickel',7,6],['chrom','Chrom',7,8],
 ['wolfram','Wolfram',10,9],['silber','Silber',7,3],['magnesium','Magnesium',2,3],['edelstahl','Edelstahl',8,8]
];
const shapes=[
 ['guss','Gussstück','Giesserei',null],['blech','Feinblech','Walzwerk','guss'],['stab','Rundstab','Strangpresse','guss'],
 ['draht','Draht','Drahtzug','stab'],['rohr','Rohr','Rohrwerk','blech'],['ring','Dichtung','Ringpresse','blech'],
 ['schiene','Schiene','Profilwalze','guss'],['bolzen','Bolzen','CNC-Drehbank','stab'],['netz','Gewebe','Drahtweberei','draht'],
 ['gehaeuse','Gehäuse','Hydraulikpresse','blech']
];
export const properties={};
const output=[
 ['bruch16','Bruchgestein','Schaufelradbagger',{},6],
 ['split16','Erzsplitt','Steinbrecher',{bruch16:1},4],
 ['konzentrat16','Mineralkonzentrat','Erzwaschanlage',{split16:1,wasserkanne:1},5],
 ['edelstahl','Edelstahl','Industrieschmelzofen',{stahl:2,chrom:1,nickel:1},9],
 ['schutz16','Korrosionsschutz','Verzinkerei',{zink:1,harz:1},4],
 ['akku16','Traktionsakku','Batteriewerk',{lithium:1,kobalt:1,graphit:1},9],
 ['bohrkopf16','Bohrkopf','Hartmetallwerk',{wolfram_bolzen:2,stahl:1},8],
 ['katalysator16','Katalysator','Katalysatorwerk',{platin:1,keramik:1},8],
 ['kontakt16','Schaltkontakt','Kontaktpresse',{silber_draht:1,plastik:1},5],
 ['abschirmung16','Abschirmung','Schutzplattenwerk',{blei:2,platte:1},6],
 ['fluegel16','Leichtflügel','Leichtbauwerk',{magnesium_blech:2,titan_stab:1},8],
 ['duenger16','Mineraldünger','Düngemittelwerk',{phosphat:1,schwefel:1},7],
 ['magnet16','Permanentmagnet','Magnetwerk',{selteneerden:1,eisen:1},7],
 ['strom16','Energiegutschrift','Kraftwerksverbund',{uranerz:1,abschirmung16:1},24],
 ['rubinring16','Rubinring','Goldschmiede',{rubin:1,gold:1},12],
 ['saphiruhr16','Saphiruhr','Uhrmacherei',{saphir:1,feder:1,silber_gehaeuse:1},12],
 ['scanner16','Bodenscanner','Sensorwerk',{sensor:1,quarz:1,kabel:1},6],
 ['lampe16','Grubenhelm','Helmmontage',{plastik:1,ledmodul:1},5],
 ['stuetze16','Stahlstütze','Trägerwerk',{stahl_schiene:1,stahl_bolzen:1},6],
 ['pumpe16','Grubenpumpe','Pumpenmontage',{motor:1,edelstahl_rohr:1},9],
 ['luft16','Lüfter','Lüfterbau',{motor:1,aluminium_blech:1},7],
 ['schacht16','Förderkorb','Aufzugswerk',{seil:2,stahl_gehaeuse:1},9],
 ['lore16','Grubenlok','Lokomotivwerk',{fahrwerk:1,akku16:1},14],
 ['tbm16','Tunnelbohrmaschine','Vortriebsmontage',{motor:2,bohrkopf16:2,stahl_gehaeuse:1},18],
 ['ladung16','Felsbrecher-Modul','Spielmodul-Montage',{chip:1,kristall:1},8],
 ['filter16','Wasserfilter','Filterbau',{kohle:1,edelstahl_netz:1},5],
 ['kuehler16','Kühlaggregat','Kältewerk',{kupfer_rohr:2,luft16:1},9],
 ['leitung16','Starkstromkabel','Kabelwerk',{kupfer_draht:2,gummi:1},7],
 ['roboter16','Montageroboter','Industrierobotik',{steuerung:1,magnet16:1,motor:1},12],
 ['rezyklat16','Rezyklat','Recyclinganlage',{plastik:1,blechteil:1},5],
 ['wartung16','Wartungssatz','Ersatzteilmontage',{rezyklat16:1,schmieroel:1},6],
 ['container16','Frachtcontainer','Containermontage',{stahl_blech:2,stahl_ring:1},9],
 ['kipper16','Muldenkipper','Schwerfahrzeugbau',{fahrwerk:1,stahl_blech:2,reifen:4},13],
 ['schiff16','Containerschiff','Schiffswerft',{motor:2,stahl_blech:5,container16:1},18],
 ['flug16','Frachtflugzeug','Flugzeugwerk',{motor:2,fluegel16:2,steuerung:1},18],
 ['diesel16','Industriekraftstoff','Raffinerie',{rohoel:2,katalysator16:1},8]
];
export const newLines=[
 ['Bergwerke','⛏','strom','#bd8a50',Object.entries(minerals).map(([id,[name,color,m,h]])=>{
  properties[id]={m,h,color};
  return [id,name,'Sortierung · '+name,{konzentrat16:2},5+h];
 })],
 ['Schwerindustrie','⚙','strom','#ed9847',output],
 ...shapes.map(([shape,name,machine,source],i)=>[machine,'⬡','strom',['#9bacbd','#deb871','#77b3ba','#b692be'][i%4],
  metal.map(([key,label,m,h])=>{
   const id=key+'_'+shape;
   properties[id]={m:Math.max(1,Math.round(m*[1,.6,.5,.2,.5,.2,.9,.2,.4,.8][i])),h,color:minerals[key]?.[1]};
   return [id,label+'-'+name,machine+' · '+label,{[source?key+'_'+source:key]:1},4+h];
  })])
];
export const veins=[...Object.keys(minerals),'kobalt','zink','salz','kalk','quarz','bauxit','eisenerz','erz','kohle','gold'];
