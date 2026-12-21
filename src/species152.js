// Gameplay ranges and proportions, not a biological distribution atlas.
// Name | body plan | scale | coat | feeding guild | starting group
export const biomes={
 sav:'Afrikanische Savanne',sah:'Nordafrika & Arabien',con:'Regenwald Afrikas',south:'Südliches Afrika',
 eur:'Europa',alp:'Hochgebirge Europas',arc:'Arktis',taiga:'Nördliche Wälder',asia:'Asien',ind:'Süd- und Südostasien',
 aus:'Australien',ama:'Tropisches Amerika',andes:'Anden & Patagonien',prairie:'Nordamerika',rim:'Südwesten der USA',
 tundra:'Antarktis',reef:'Tropisches Meer',ocean:'Offenes Meer',lake:'Binnengewässer',steppe:'Zentralasien',isles:'Neuseeland'
};
export const kind={h:'Pflanzen',p:'Beutetiere',o:'Mischkost',i:'Kleintiere',f:'Fische',k:'Plankton'};
export const catalog=[];
function add(place,lines){
 for(const line of lines.trim().split('\n')){
  const [name,shape,size,color,diet,count]=line.split('|');
  catalog.push({name,shape,size:+size,color:parseInt(color,16),diet,count:+count,place});
 }
}
add('sav',`
Steppenzebra|Zebra|1.26|e8dfcc|h|6
Massai-Giraffe|Giraffe|1.22|df9e42|h|4
Afrikanischer Savannenelefant|Elefant|1.28|908278|h|4
Löwe|Löwe|1.04|d69b51|p|3
Streifengnu|gnu|1.26|786353|h|7
Thomson-Gazelle|gazelle|.78|ca8440|h|6
Impala|gazelle|1|be7139|h|5
Kaffernbüffel|buffalo|1.44|433c38|h|5
Gepard|spots|.89|d69a49|p|2
Tüpfelhyäne|hyena|.83|a28059|p|4
Afrikanischer Wildhund|dog|.69|c57d3c|p|5
Warzenschwein|Wildschwein|1.07|776051|o|3
Strauss|ostrich|1.4|242427|h|3
Sekretär|crane|.97|c3c8c5|i|2
Weissrückengeier|eagle|1.01|705544|p|3
Gabelracke|parrot|.39|6dc4cb|i|3`)
add('sah',`
Dromedar|camel|1.12|ce9859|h|4
Fennek|Fennek|.31|ebcc98|i|2
Mendesantilope|oryx|1.02|d9c7a8|h|4
Dorkasgazelle|gazelle|.65|d4a268|h|4
Sandkatze|cat|.35|cea16a|p|1
Wüstenwaran|lizard|.75|b79863|i|2
Sahara-Hornviper|snake|.55|c8a066|p|1
Wüstenrabe|crow|.58|352d30|o|4
Wüstenspringmaus|mouse|.17|cca677|h|5`)
add('con',`
Afrikanischer Waldelefant|Waldelefant|1.03|726b62|h|3
Okapi|okapi|1.21|784430|h|2
Westlicher Gorilla|ape|1.12|373533|h|4
Gemeiner Schimpanse|ape|.71|3b3532|o|5
Bongo|oryx|1.17|ac572e|h|3
Leopard|spots|.94|dd9b45|p|1
Kongo-Pfau|peacock|.72|2c6871|o|2
Graupapagei|parrot|.46|939991|h|5`)
add('south',`
Breitmaulnashorn|rhino|1.58|918478|h|3
Springbock|gazelle|.88|c58742|h|7
Spiesbock|oryx|1.17|ae8971|h|5
Erdmännchen|meerkat|.33|c19562|i|6
Schabrackenschakal|dog|.64|b66832|p|2
Karakal|cat|.61|b87444|p|1
Erdferkel|anteater|.81|97745c|i|2
Bergzebra|Zebra|1.1|f1e9d9|h|4`)
add('eur',`
Rothirsch|Rothirsch|1.14|97542f|h|4
Reh|doe|.83|bd7242|h|3
Wildschwein|Wildschwein|1.1|594333|o|4
Rotfuchs|fox|.58|c45523|o|2
Europäischer Dachs|badger|.48|80817d|o|2
Feldhase|hare|.42|a07a4a|h|4
Europäisches Eichhörnchen|squirrel|.25|ac4622|h|4
Europäischer Igel|hedgehog|.29|745642|i|3
Grauwolf|dog|.89|777675|p|4
Eurasischer Luchs|lynx|.68|ab7645|p|1
Waldkauz|owl|.48|836142|p|2
Buntspecht|parrot|.32|333536|i|2
Kolkrabe|crow|.58|24242b|o|3
Rotmilan|eagle|.77|a75532|p|2
Weissstorch|crane|.89|efeadb|i|3`)
add('alp',`
Alpensteinbock|ibex|1.02|946537|h|4
Gämse|gazelle|.88|846443|h|4
Alpenmurmeltier|marmot|.4|94734c|h|5
Alpenschneehuhn|hen|.46|e5e5dc|h|3
Steinadler|eagle|1.12|593821|p|2
Bartgeier|eagle|1.29|c29153|p|2
Alpendohle|crow|.41|22222a|o|5`)
add('arc',`
Eisbär|bear|1.35|f5eddb|p|2
Polarfuchs|fox|.48|eeeae2|p|2
Rentier|Rothirsch|1.09|9f8872|h|7
Moschusochse|buffalo|1.19|514337|h|5
Schneehase|hare|.4|faf9ee|h|4
Schnee-Eule|owl|.72|eae7da|p|2
Küstenseeschwalbe|gull|.43|edefec|f|5`)
add('taiga',`
Elch|moose|1.54|594130|h|3
Braunbär|bear|1.13|65422c|o|2
Vielfrass|badger|.67|513b2a|p|2
Baummarder|otter|.39|835339|p|2
Auerhuhn|hen|.77|414c47|h|3
Bartkauz|owl|.76|716c63|p|2
Singschwan|swan|1.25|efefeb|h|4`)
add('asia',`
Grosser Panda|panda|.92|e7dfcf|h|2
Kleiner Panda|fox|.48|ba5328|o|2
Sikahirsch|doe|.87|b96932|h|4
Mandarinente|duck|.61|ae5c27|h|4
Marderhund|badger|.54|795c40|o|2
Kragenbär|bear|.91|2c2926|o|2
Mandschurenkranich|crane|1.16|f7f6ed|i|3
Amurtiger|Tiger|1.24|c76e25|p|1`)
add('ind',`
Bengaltiger|Tiger|1.12|d87b27|p|1
Asiatischer Elefant|Elefant|1.16|82756a|h|4
Panzernashorn|rhino|1.42|807872|h|2
Axishirsch|doe|.91|bf7135|h|5
Wasserbüffel|buffalo|1.31|4f4845|h|5
Borneo-Orang-Utan|ape|.92|a44921|h|2
Königskobra|snake|1.86|58482a|p|1
Bengalwaran|lizard|.96|757450|i|2
Blauer Pfau|peacock|1.08|21568b|o|2
Doppelhornvogel|toucan|.89|2f3031|h|3
Halsbandsittich|parrot|.39|70ae46|h|6
Roter Muntjak|doe|.68|a8542f|h|3`)
add('steppe',`
Trampeltier|camel2|1.14|9e6c38|h|4
Przewalski-Pferd|horse|1.25|c28745|h|5
Saiga|gazelle|.86|c79963|h|6
Schneeleopard|spots|.89|c6c1b1|p|1
Kulan|horse|1.06|c19c70|h|4
Korsakfuchs|fox|.47|bc9469|p|2
Steppenadler|eagle|.97|754724|p|2`)
add('aus',`
Rotes Riesenkänguru|Känguru|1.2|aa6032|h|5
Koala|bear|.44|8c9093|h|2
Nacktnasenwombat|marmot|.68|82674e|h|3
Dingo|dog|.74|c08040|p|3
Emu|ostrich|1.05|62564b|h|3
Kurznasenigel|hedgehog|.39|755438|i|2
Dornteufel|lizard|.22|d49246|i|3
Gelbhaubenkakadu|parrot|.55|eee9dc|h|5
Rosakakadu|parrot|.42|db809d|h|6
Keilschwanzadler|eagle|1.1|5f432e|p|2`)
add('ama',`
Jaguar|Jaguar|1.06|e1a553|p|1
Ozelot|spots|.59|ca984c|p|1
Flachlandtapir|tapir|1.13|6e5243|h|2
Grosser Ameisenbär|anteater|.97|807668|i|2
Wasserschwein|marmot|.86|89633b|h|5
Grüner Leguan|lizard|1.01|608447|h|2
Grüne Anakonda|snake|2.12|606438|p|1
Hellroter Ara|parrot|.91|d33521|h|4
Gelbbrustara|parrot|.85|187eaf|h|4
Riesentukan|toucan|.65|252523|h|3
Harpyie|eagle|1.07|53575e|p|2`)
add('andes',`
Guanako|llama|1.07|b67b45|h|5
Vikunja|llama|.94|c78850|h|5
Andenkondor|eagle|1.43|302929|p|2
Brillenbär|panda|.94|423930|o|2
Patagonischer Mara|hare|.64|97704f|h|3
Nandu|ostrich|.94|928c82|h|4
Andenschakal|fox|.66|957157|p|2`)
add('prairie',`
Amerikanischer Bison|Bison|1.34|54392a|h|6
Gabelbock|gazelle|.98|b98048|h|5
Weisswedelhirsch|Rothirsch|1|ae7148|h|4
Schwarzbär|bear|.96|302b29|o|2
Waschbär|badger|.48|83817b|o|3
Streifenskunk|badger|.42|222227|o|2
Rotluchs|lynx|.67|ad8058|p|1
Präriehund|meerkat|.29|b88954|h|6
Weisskopfseeadler|eagle|1.13|49392e|f|2
Truthuhn|hen|.89|49403b|o|4`)
add('rim',`
Dickhornschaf|Dickhornschaf|.98|997152|h|4
Puma|Puma|1.04|b5895e|p|1
Kojote|dog|.71|ad8763|p|3
Maultierhirsch|doe|1.05|9e7854|h|4
Kalifornischer Kondor|eagle|1.41|29282e|p|3
Wegekuckuck|hen|.51|80674b|i|2
Gila-Krustenechse|lizard|.44|c7663a|i|2
Seitenwinder-Klapperschlange|snake|.67|c19e66|p|1`)
add('isles',`
Kea|parrot|.52|6a8038|h|4
Nordstreifenkiwi|hen|.42|856546|i|2
Takahe|hen|.55|275275|h|3
Kakapo|hen|.51|718b42|h|2`)
add('tundra',`
Kaiserpinguin|penguin|1.13|24252c|f|7
Adeliepinguin|penguin|.69|393b40|f|6
Zügelpinguin|penguin|.75|292a34|f|5
Schneesturmvogel|gull|.51|f5f3ed|f|5
Südpolarskua|gull|.73|806958|p|3`)
add('reef',`
Falscher Clownfisch|clown|.14|ff7021|o|7
Paletten-Doktorfisch|fish|.23|245bc2|h|6
Gelber Segelflossendoktor|fish|.19|f7cf2a|h|6
Kaiserfisch|stripe|.34|4883db|o|4
Rotfeuerfisch|stripe|.27|ba462d|p|2
Echte Karettschildkröte|turtle|.88|927346|o|2
Riesenmanta|ray|2.11|324155|k|2
Schwarzspitzen-Riffhai|shark|1.16|758b8e|p|2
Walhai|whale|3.46|466272|k|1
Grüne Meeresschildkröte|turtle|1.03|668051|h|2`)
add('ocean',`
Grosser Tümmler|dolphin|1.41|7095a9|p|5
Orca|orca|2.68|17232f|p|3
Buckelwal|whale|4.45|486377|k|2
Blauwal|whale|6.5|486e82|k|1
Weisser Hai|shark|2.15|778a94|p|1
Atlantischer Hering|fish|.21|6398a9|k|9
Atlantischer Blauflossenthun|fish|1.14|345777|p|4
Atlantische Makrele|stripe|.32|418078|o|7
Silbermöwe|gull|.69|d2d6d9|f|5
Wanderalbatros|gull|1.5|fcf8ee|f|3`)
add('lake',`
Stockente|duck|.66|765642|o|4
Höckerschwan|swan|1.19|f6f4ec|h|3
Blässhuhn|duck|.51|2b3032|h|4
Graugans|duck|.89|95887c|h|4
Hecht|fish|.74|778349|p|2
Flussbarsch|stripe|.32|8d9442|p|4
Rotauge|fish|.25|a5b3ae|h|6
Bachforelle|stripe|.36|957e59|i|5
Karpfen|fish|.59|b69753|o|4
Europäischer Biber|otter|.62|8a5737|h|3
Fischotter|otter|.61|654434|p|2`)
export const byPlace=Object.fromEntries(Object.keys(biomes).map(id=>[id,catalog.filter(a=>a.place===id)]));
export function biome(lat,lon,id,h){
 if(lat< -60)return 'tundra';
 if(lat>=67)return 'arc';
 if(lat>57)return 'taiga';
 if(lat< -33&&(lon>165||lon< -175))return 'isles';
 if(lat>32&&lon>=-10&&lon<35&&id>=9&&id<=17)return h>=1550?'alp':'eur';
 if(lat< -10&&lon>=112&&lon<156)return 'aus';
 if(lon< -30){
  if(lat<23)return lat< -24||lon< -70&&h>1700?'andes':'ama';
  return lat<39&&lon< -101?'rim':'prairie';
 }
 if(lat<36&&lon>= -18&&lon<53){
  if(lat< -16)return 'south';
  if(lat>=15||id===7)return 'sah';
  return id===1||id===2?'con':'sav';
 }
 if(lon<46&&lat>=35)return h>=1550?'alp':'eur';
 if(lat>34&&lon<113)return 'steppe';
 return lat>28?'asia':'ind';
}
