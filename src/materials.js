import {newLines,properties} from './minerals16.js';
// Each row is a real machine. Sources have no ingredients and cannot run in the Crafter.
// A leading + means that the output is an existing game item.
export const lines=[
 ['Geologie','⛏','eisen','#db9965',[
 ['perle','+Perle','Perlenzucht',{wasserkanne:3},32],
 ['erde','+Erde','Erdschaufel',{},4],
 ['ton','Ton','Tongrube',{},5],
 ['kalk','Kalkstein','Kalkbruch',{},6],
 ['salz','Salz','Saline',{},6],
 ['wasserkanne','Wasser','Brunnenpumpe',{},3],
 ['quarz','Quarz','Quarzsieb',{sand:2},4],
 ['kristall','+Kristall','Kristallzüchter',{quarz:2,salz:1,wasserkanne:1},10],
 ['zement','Zement','Zementofen',{kalk:2,ton:1,kohle:1},6],
 ['keramik','Keramik','Töpferei',{ton:2,kohle:1},5],
 ['moertel','Mörtel','Mörtelmischer',{zement:1,sand:1,wasserkanne:1},4],
 ['fliese','Fliesen','Fliesenwerk',{keramik:1,moertel:1},4],
 ['porzellan','Porzellan','Porzellanofen',{quarz:1,ton:2},6],
 ]],
 ['Textilien','🧵','dorf','#eb94b3',[
 ['baumwolle','Baumwolle','Baumwollfeld',{},6],
 ['flachs','Flachs','Flachsfeld',{},5],
 ['wolle','Wolle','Schafweide',{nahrung:1},6],
 ['fell','+Fell','Pelztierzucht',{nahrung:3},10],
 ['fleisch','+Rohes Fleisch','Viehhof',{nahrung:2},8],
 ['leder','Leder','Gerberei',{fell:1,salz:1},6],
 ['garn','Garn','Spinnerei',{baumwolle:2},3],
 ['tuch','Baumwollstoff','Webstuhl',{garn:2},4],
 ['filz','Filz','Walkerei',{wolle:2},4],
 ['leinen','Leinen','Leinenweberei',{flachs:2},4],
 ['seil','Seil','Seilerei',{flachs:2,garn:1},4],
 ['farbstoff','Naturfarbe','Farbmühle',{nahrung:1,kohle:1},3],
 ['farbtuch','Buntstoff','Färberei',{tuch:1,farbstoff:1},4],
 ['segel','Segeltuch','Segelmacherei',{leinen:2,seil:1},5],
 ['polster','Sitzpolster','Polsterei',{filz:1,tuch:1},5],
 ]],
 ['Lebensmittel','🍞','dorf','#ebb653',[
 ['weizen','Weizen','Kornfeld',{},5],
 ['milch','Milch','Milchhof',{nahrung:1},6],
 ['honig','Honig','Imkerei',{},9],
 ['mehl','Mehl','Getreidemühle',{weizen:2},3],
 ['brot','Brot','Bäckerei',{mehl:1,wasserkanne:1},5],
 ['kaese','Käse','Käserei',{milch:2,salz:1},6],
 ['kuchen','Honigkuchen','Konditorei',{mehl:1,honig:1,milch:1},7],
 ['proviant','Reiseproviant','Grossküche',{brot:1,kaese:1,braten:1},6],
 ]],
 ['Metallurgie','⚙','eisen','#8eb9d7',[
 ['bauxit','Bauxit','Bauxitmine',{},8],
 ['zink','Zink','Zinkhütte',{erz:2,kohle:1},6],
 ['messing','Messing','Messinggiesserei',{kupfer:1,zink:1},5],
 ['stahl','Stahl','Stahlwerk',{eisen:2,kohle:1},6],
 ['rohrteil','Stahlrohr','Walzwerk',{stahl:1},4],
 ['schraube','Schraubensatz','Dreherei',{eisen:1},3],
 ['feder','Stahlfeder','Federwickler',{stahl:1},3],
 ['kugellager','Kugellager','Lagerpresse',{stahl:1,messing:1},5],
 ['rahmen','Fahrgestell','Rahmenbau',{rohrteil:2,schraube:2,feder:1},8],
 ]],
 ['Chemie','⚗','strom','#64ce9b',[
 ['rohoel','+Rohöl','Ölbohrturm',{},8],
 ['latex','Naturlatex','Kautschukplantage',{},7],
 ['gummi','Gummi','Gummipresse',{latex:2,kohle:1},5],
 ['reifen','Reifen','Reifenwerk',{gummi:2,stahl:1},6],
 ['granulat','Kunststoffgranulat','Polymerwerk',{rohoel:1},6],
 ['plastik','Kunststoff','Spritzgiesserei',{granulat:2},5],
 ['nylon','Nylon','Faserspinnerei',{granulat:1},5],
 ['papier','Papier','Papiermühle',{holz:1,wasserkanne:1},3],
 ['karton','Karton','Kartonpresse',{papier:2},3],
 ['harz','Harz','Harzkocher',{holz:2},5],
 ['kleber','Klebstoff','Leimkocher',{harz:1,wasserkanne:1},4],
 ['verbund','Verbundplatte','Laminierwerk',{kleber:1,nylon:1,balken:1},6],
 ['schmieroel','Schmieröl','Ölseparator',{rohoel:1},5],
 ]],
 ['Feintechnik','🔬','strom','#72dae9',[
 ['aluminium','Aluminium','Aluminiumschmelze',{bauxit:2},7],
 ['silizium','Silizium','Quarzofen',{quarz:2,kohle:1},6],
 ['platine','Leiterplatte','Platinenwerk',{kupfer:1,plastik:1,silizium:1},6],
 ['sensor','Sensor','Sensormontage',{platine:1,glas:1},6],
 ['ledmodul','LED-Modul','Diodenfertigung',{silizium:1,kabel:1},4],
 ['zelle','Batteriezelle','Zellenwerk',{zink:1,kupfer:1,kohle:1},6],
 ['akkupack','Akkupack','Akkumontage',{zelle:3,kabel:1},7],
 ['motor','Elektromotor','Motorenwerk',{kabel:2,kugellager:1,eisen:1},7],
 ['getriebe','Getriebe','Getriebebau',{zahnrad:2,kugellager:1,schmieroel:1},7],
 ['rotorblatt','Rotorblatt','Rotorfertigung',{aluminium:1,verbund:1},6],
 ['steuerung','Steuergerät','Elektronikmontage',{chip:1,sensor:1,platine:1},9],
 ['fahrwerk','Antriebsmodul','Fahrzeugmontage',{rahmen:1,motor:1,getriebe:1,akkupack:1},10],
 ]],
 ['Präzisionsbau','◎','strom','#ff855c',[
 ['zuschnitt','Blechzuschnitt','Laserschneider',{platte:1},4],
 ['winkel','Montagewinkel','Abkantpresse',{zuschnitt:1},3],
 ['nabe','Radnabe','CNC-Drehbank',{stahl:1,schmieroel:1},6],
 ['achse','Radachse','Achsmontage',{nabe:2,kugellager:2,rohrteil:1},7],
 ['leichtbau','Leichtbaurahmen','Schweissroboter',{winkel:2,aluminium:2},6],
 ['walzblech','Karosserieblech','Walzwerk',{stahl:2},4],
 ['blechteil','Seitenteil','Karosseriepresse',{walzblech:1,schmieroel:1},5],
 ['rohbau','Rohkarosserie','Schweisszelle',{blechteil:2,leichtbau:1},8],
 ['autolack','Autolack','Lackmischerei',{harz:1,farbstoff:1},4],
 ['lackiert','Lackierte Karosserie','Lackierkabine',{rohbau:1,autolack:1},7],
 ['radsatz','Radsatz','Radmontage',{reifen:2,achse:1},5],
 ['fahrzelle','Fahrgastzelle','Innenausbau',{lackiert:1,glas:2,plastik:1},8],
 ['montageauto','Elektroauto','Endmontage',{fahrzelle:1,radsatz:2,fahrwerk:1,steuerung:1},12],
 ['pruefwagen','Geprüftes Elektroauto','Rollenprüfstand',{montageauto:1},9],
 ['optik','Fokuslinse','Linsenschleiferei',{glas:2,quarz:1},5],
 ['messkopf','Lasersensor','Optikmontage',{optik:1,sensor:1},6],
 ['kernmodul','Versiegeltes Kernmodul','Isotopenlabor',{meteorit:1,keramik:2,titan:1},18],
 ]],
 ['Raumfahrt','🚀','rakete','#b595fa',[
 ['meteorit','+Meteorit','Meteoritenfänger',{},48],
 ['mondgestein','+Mondgestein','Mondfrachtstation',{},24],
 ['mondstein','+Mondprobe','Mondlabor',{mondgestein:2},10],
 ['helium3','+Helium-3','Regolithtrenner',{mondgestein:4},18],
 ['diamant','+Diamant','Hochdruckpresse',{kohle:8,kristall:2},22],
 ['kobalt','+Kobalt','Kobaltraffinerie',{eisenerz:4},10],
 ['ferrit','+Ferrit','Sinterwerk',{eisen:2,zink:1},9],
 ['sporen','+Giftsporen','Sporenzucht',{erde:2,wasserkanne:1},12],
 ['obsidian','+Obsidian','Lavakühler',{stein:4,wasserkanne:1},10],
 ['titan','Titan','Titanschmelze',{mondgestein:2,kobalt:1},12],
 ['hitzeschild','Hitzeschild','Schildpresse',{keramik:2,titan:1},10],
 ['triebwerk','Ionentriebwerk','Triebwerkbau',{titan:2,steuerung:1,helium3:1},18],
 ]]
];
lines.push(...newLines);
export const goods={},symbols={},plants={},tech={};
for(const [category,icon,unlock,color,rows] of lines){
 const entries=plants[category]={};
 for(const [key,label,inputName,input,time] of rows){
   const source=!Object.keys(input).length,elec=['strom','rakete'].includes(unlock);
   const name=label.replace(/^\+/,'');
   if(!label.startsWith('+')){
     goods[key]={name,color:properties[key]?.color||color,model:'item_'+key,category};
     symbols[key]=icon;
   }
   const id='werk_'+key;
   (tech[key==='kernmodul'?'rakete':unlock]??=[]).push(id);
   const cost=key==='zuschnitt'?{optik:1,steuerung:1,stahl:3}:unlock==='rakete'?{eisen:10,chip:2,glas:4}:elec?{eisen:6,kupfer:4,glas:2}:unlock==='eisen'?{stein:8,eisen:3}:{holz:8,stein:4};
   entries[id]=[icon,inputName,cost,(source?'Gewinnt ':'Produziert ')+name+' alle '+time+' s. '+(elec?'Braucht Strom. ':'')+'Ausgabe vorne.',{kind:source?'producer':'crafter',...(source?{}:{input}),makes:key,time,elec,accent:color,automatic:true,dedicated:category==='Präzisionsbau',category}];
 }
}
