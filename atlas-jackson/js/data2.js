// Atlas Jackson data, part 2: units, promotions, districts, buildings, wonders, projects, orbits.
(function (AJ) {
  'use strict';
  const D = AJ.D, T = AJ.T, Y = AJ.Y, f = AJ.fx;
  const yl = t => { for (const k in t) t[k].y = Y(t[k].ys); return t; };
  const r5 = v => Math.round(v / 5) * 5;

  // ---- units ----
  // Strength and cost come from the era and the kind of unit, so a unit's place in the world sets its numbers.
  D.eraS = [18, 27, 38, 49, 60, 72, 84, 96]; D.eraC = [42, 78, 132, 205, 290, 385, 490, 605];
  // kind: [strength, ranged strength, cost], each a share of the era's figure
  D.kind = { recon: [.62, 0, .7], melee: [1, 0, 1], ranged: [.64, .92, 1], anticav: [.97, 0, .93], lightcav: [.96, 0, 1.12], heavycav: [1.1, 0, 1.32], siege: [.52, 1, 1.2], navmelee: [1.02, 0, 1.08], navranged: [.76, .98, 1.18], raider: [.78, .94, 1.1], carrier: [.86, 0, 1.5], fighter: [1.02, 1, 1.15], bomber: [.84, 1.18, 1.35] };
  // plus: strength on top of the usual for units only one nation has.  give a cost to set it by hand
  D.unit = T('id name cl dom era# mv# rg# tech res up mt# plus# cost# note', `
settler|Settlers|settler|l|0|3||||||| 74|Found a city. Costs one person
builder|Work Gang|builder|l|0|3||||||| 46|Improves land. Good for four jobs
trader|Caravan|trader|l|0|2||c:barter|||||44|Runs a trade route
atlas|Atlas Jackson|hero|l|0|4||||||| 1|A time traveller. She cannot be bought, caught or killed: beaten, she jumps home to rest. Her device holds six charges, and landmarks, survey caches and new eras fill it
scout|Pathfinder|recon|l|0|4||||hillfoot|||28|
warrior|Hearthguard|melee|l|0|2||||swordsman|||38|
slinger|Stone Thrower|ranged|l|0|2|1|||archer|||32|
archer|Bowmen|ranged|l|0|2|2|snares||boltbow|1||58|
galley|Coaster|navmelee|s|0|4||reed||carrack|1||62|
spearman|Spear Line|anticav|l|1|2||smelt||pikeman|1|||
swordsman|Shieldmen|melee|l|1|2||smelt|iron:15|mailfoot|2|||
chariot|War Cart|heavycav|l|1|3||axle||knight|2|||Moves one farther when it starts in the open
horseman|Riders|lightcav|l|1|5||saddle|horses:15|courser|2|||
catapult|Stone Caster|siege|l|1|2|2|stone||trebuchet|2|||
barge|Fire Barge|navranged|s|1|3|1|ribs||frigate|2|||
ram|Log Ram|support|l|1|2||stone||medic|1||60|Foot units beside it hit a Stockade at full force
mailfoot|Mailed Foot|melee|l|2|2||furnace|iron:12|shotfoot|3|||
pikeman|Long Pikes|anticav|l|2|2||cranes||stakeshot|2|||
boltbow|Crossbow Company|ranged|l|2|2|2|trigger||gallopgun|3|||
courser|Swift Riders|lightcav|l|2|6||high|horses:15|cavalry|3|||
knight|Mailed Riders|heavycav|l|2|4||high|iron:15|breasthorse|4|||
trebuchet|Counterweight|siege|l|2|2|2|timber||bombard|3|||
tower|Scaling Tower|support|l|2|2||timber||medic|2||110|Foot units beside it climb any wall short of an Angle Fort
engineer|Sappers|sapper|l|2|3||timber|||2||120|Build roads and redoubts. Three jobs
shotfoot|Shot Company|melee|l|3|2||powder|sulphur:12|linefoot|4|||
stakeshot|Stake and Shot|anticav|l|3|2||powder||armourcrew|3|||
bombard|Siege Gun|siege|l|3|2|2|angled|sulphur:15|artillery|4|||
carrack|Carrack|navmelee|s|3|5||charts||ironclad|3|||
frigate|Broadside Ship|navranged|s|3|5|2|decks|sulphur:12|battleship|4|||
corsair|Corsair|raider|s|3|5|2|c:monopoly||submarine|4|||Hard to see. Raids coasts
hillfoot|Mountain Rangers|recon|l|4|4||survey||longpatrol|3|||
linefoot|Line Company|melee|l|4|2||rifled||infantry|4|||
breasthorse|Breastplate Horse|heavycav|l|4|4||rifled|iron:12|tank|5|||
cavalry|Hussars|lightcav|l|4|6||survey|horses:15|rotorcraft|4|||
gallopgun|Galloper Guns|ranged|l|4|3|2|rifled||machinegun|5|||
ironclad|Ironside|navmelee|s|4|5||ironh|coal:0:1|destroyer|5|||
balloon|Tethered Balloon|support|l|4|3||gas||medic|3||190|Guns beside it reach one tile farther
medic|Field Hospital|support|l|4|3||water|||4||230|Units beside it heal 15 more
infantry|Rifle Section|melee|l|5|3||gauges||trackfoot|5|||
machinegun|Machine Guns|ranged|l|5|3|2|alloy||missileteam|6|||
armourcrew|Anti-Armour Crew|anticav|l|5|3||spirit||missileteam|5|||
artillery|Howitzers|siege|l|5|2|3|alloy||rocketbat|6|||
tank|Landship|heavycav|l|5|5||spirit|oil:0:1|landcruiser|7|||
battleship|Big Gun Ship|navranged|s|5|5|3|alloy|oil:0:1|cruiser|7|||
submarine|Submarine|raider|s|5|4|2|dynamo|oil:0:1|huntersub|6|||Hard to see
biplane|Biplane|fighter|a|5|6|4|flight|||5|||
flak|Flak Crew|support|l|5|3||flight|||4||270|Shields the tiles beside it from the air
destroyer|Escort Ship|navmelee|s|6|6||echo|oil:0:1||6|||Finds hidden ships
carrier|Flat Top|carrier|s|6|5||jets|oil:0:1||8|||Carries three aircraft
fighter|Interceptor|fighter|a|6|9|6|jets|titanium:0:1|jet|6|||
bomber|Heavy Bomber|bomber|a|6|11|9|jets|titanium:0:1|nightbomber|7|||
rotorcraft|Rotorcraft|lightcav|l|6|6||rotor|titanium:0:1||6|||Ignores rough ground
longpatrol|Long Range Patrol|recon|l|6|5||c:airlift|||5|||
trackfoot|Carrier Infantry|melee|l|7|4||learn|||7|||
missileteam|Missile Team|anticav|l|7|4||guided|||6|||
landcruiser|Battle Tank|heavycav|l|7|5||weave|oil:0:1||9|||
rocketbat|Rocket Battery|siege|l|7|3|3|guided|oil:0:1||8|||
cruiser|Missile Ship|navranged|s|7|6|4|guided|oil:0:1||8|||
huntersub|Hunter Boat|raider|s|7|6|2|tide|lithium:0:1||8|||Hard to see. Runs silent and very fast
jet|Fast Jet|fighter|a|7|11|7|weave|titanium:0:1||8|||
nightbomber|Night Bomber|bomber|a|7|15|13|weave|titanium:0:1||9|||
preacher|Preacher|preacher|l|1|4||r:shrine|||||80|Carries your religion to other cities. Three sermons
teacher|Teacher|teacher|l|2|4||r:temple|||||260|Preaches, debates, and can add a belief
examiner|Examiner|examiner|l|2|4||r:inquis|||||80|Clears other religions from your cities
digger|Field Digger|archaeo|l|4|4||survey|||||300|Digs up artifacts. Three digs
spy|Agent|spy|l|3|99||c:embassies|||||190|Works inside cities
band|Touring Show|band|l|6|5||c:tv|||||420|Parks in a foreign city's land and draws visitors every turn it stays
sandrider|Sandriders|lightcav|l|1|5||saddle||courser|2|3||Kharsa. No horses needed. +1 movement in desert, and heals there anywhere
reachcutter|Reach Cutter|navmelee|s|0|5||reed||carrack|1|2|62|Orrin. Heals in open water, and coastal raids pay double
outrider|Outriders|heavycav|l|1|4||axle||knight|2|||Veldmark. +6 strength when no other friend is beside it
rockguard|Rock Guard|anticav|l|1|2||smelt||pikeman|2|2||Auldern. +8 strength on hills
greenbow|Greenbows|ranged|l|2|2|2|trigger||gallopgun|2|2||Merrowen. Woods do not slow it. +6 strength when shooting from them
fieldhowitzer|Pell Howitzer|siege|l|4|3|2|rifled||artillery|5|||Pyrrhan. Can move and fire in one turn
pilgrimguard|Pilgrim Guard|melee|l|2|2||furnace||shotfoot|2|||Sethari. +7 strength beside a Preacher or Teacher, and friends beside it heal 10 more a turn
surveycorps|Survey Corps|recon|l|3|5||charts||hillfoot|2|6||Halcyra. Gives 3 science for each new tile it sees
icewright|Icewrights|melee|l|2|2||furnace||shotfoot|2|||Tarnhold. Crosses ice and water without stopping. +6 strength on the coast and in the cold
envoyguard|Envoy Guard|melee|l|3|2||powder||linefoot|3|2||Bellcourt. +3 strength for every free city you lead, up to 12
dartcaster|Dartcasters|ranged|l|0|3|1|||boltbow||4|42|Tzarun. Moves after throwing. Ready from the first turn
dreadlancer|Dread Lancers|heavycav|l|2|4||high||breasthorse|4|||Vorga. +7 strength against wounded units`);
  for (const k in D.unit) {
    const u = D.unit[k]; if (u.up) u.up = u.up.trim();
    if (u.res) { const p = u.res.split(':'); u.res = p[0]; u.rn = +p[1]; u.fuel = +p[2] || 0; }
    const K = D.kind[u.cl]; u.cs = K ? Math.round(D.eraS[u.era] * K[0]) + u.plus : 0; u.rs = K && K[1] ? Math.round(D.eraS[u.era] * K[1]) + u.plus : 0; if (!u.cost) u.cost = r5(D.eraC[u.era] * (K ? K[2] : 1) * (u.plus ? 1.05 : 1));
    u.civ = ['settler', 'builder', 'trader', 'preacher', 'teacher', 'examiner', 'archaeo', 'spy', 'band', 'sapper', 'hero'].includes(u.cl);
    u.rel = ['preacher', 'teacher', 'examiner'].includes(u.cl);
    u.slot = u.cl === 'hero' ? 'hero' : u.dom === 'a' ? 'air' : u.rel ? 'rel' : u.civ ? 'civ' : u.cl === 'support' ? 'sup' : 'mil';
    u.mil = u.slot === 'mil' || u.slot === 'air';
    u.uniq = null; u.replaces = null;
  }
  D.unit.slinger.rs = 13; D.unit.dartcaster.rs = 16; D.unit.dartcaster.cs = 13; D.unit.archer.rs = 21;
  // units of one nation -> the standard unit each takes the place of
  D.uniqUnit = { sandrider: 'horseman', reachcutter: 'galley', outrider: 'chariot', rockguard: 'spearman', greenbow: 'boltbow', fieldhowitzer: null, pilgrimguard: 'mailfoot', surveycorps: null, icewright: 'mailfoot', envoyguard: 'shotfoot', dartcaster: 'slinger', dreadlancer: 'knight' };
  for (const k in D.uniqUnit) D.unit[k].replaces = D.uniqUnit[k];
  D.unit.spy.dom = 'l';
  D.classes = {
    recon: 'Scouts', melee: 'Foot', ranged: 'Shooters', anticav: 'Spears', lightcav: 'Light riders', heavycav: 'Heavy riders', siege: 'Guns', support: 'Support',
    navmelee: 'Boarders', navranged: 'Gun ships', raider: 'Raiders at sea', carrier: 'Carriers', fighter: 'Fighters', bomber: 'Bombers',
    hero: 'Time traveller', settler: 'Civilian', builder: 'Civilian', trader: 'Civilian', sapper: 'Civilian', preacher: 'Religious', teacher: 'Religious', examiner: 'Religious', archaeo: 'Civilian', spy: 'Agent', band: 'Civilian'
  };

  // ---- districts ----  how many a city can hold comes from its size
  D.distAt = [1, 3, 6, 10, 15, 21, 28];
  D.dist = T('id name cost# tech spec# mt# gpp note col', `
center|Town Square|0||0|0||Every city starts with one|#d8d2c4
academy|Academy|58|tally|1|1|sci:1|Science|#4f8fd0
sanctuary|Sanctuary|50|sky|1|0|pro:1|Faith|#f2f2f2
playhouse|Playhouse|58|c:stage|1|1|wri:1,art:1,mus:1|Culture and masterworks|#b45cc0
market|Market|52|coin|1|0|mer:1|Gold and trade routes|#e8bd3a
harbour|Harbour|56|ribs|1|0|adm:1|Sea trade and ships. Built on coast or lake|#3c8fb0
works|Works|62|pattern|1|1|eng:1|Production|#d07a3a
garrison|Garrison|50|smelt|1|0|gen:1|Trains troops and shoots at attackers. Not beside the Town Square|#b8403c
fairground|Fairground|52|c:feast|1|1||Comfort|#e58ab8
aqueduct|Waterworks|44|canals|0|0||+3 room, or +5 in a city without fresh water. Beside a river, lake, oasis or mountain|#8fb8c8
quarter|Lodging Quarter|60|c:parks|0|0||Room for 3 people, and 1 more for each district beside it, up to 4. Up to three in a city|#8fae6a
capitol|Capitol|64|c:rule|1|0||One in the nation. +5 loyalty here, and +1 production in every city for each building in it|#c8a24a
envoyrow|Embassy Row|52|c:embassies|1|0||One in the nation. Its buildings bring influence and goodwill|#9a86d6
reserve|Reserve|48|c:songs|1|0||Raises scenery two tiles around. Untouched woods beside it give culture|#5f9e5a
airfield|Airfield|66|flight|1|1||Holds aircraft. Flat land, not beside the Town Square|#9aa4ae
launch|Launch Yard|1300|boosters|0|2||Satellites, probes and the ship. Flat land|#e0e4ea`);
  // what each district likes beside it: [what, bonus each, count only once]
  D.distAdj = {
    academy: [['kinds', 1], ['vent', 2], ['nw', 1]],
    sanctuary: [['quiet', 0.5], ['nw', 3], ['mount', 1]],
    playhouse: [['crowd', 1], ['wonder', 2], ['fairground', 1]],
    market: [['road', 0.5], ['fine', 1], ['river', 2, 1], ['harbour', 2]],
    harbour: [['shelter', 0.5], ['seares', 2], ['reef', 1]],
    works: [['strat', 2], ['hill', 0.5], ['river', 1, 1], ['quarry', 1], ['aqueduct', 1]]
  };
  D.distY = { academy: 'sci', sanctuary: 'fai', playhouse: 'cul', market: 'gold', harbour: 'gold', works: 'prod' };
  for (const k in D.dist) { const d = D.dist[k]; d.gp = {}; (d.gpp || '').split(',').filter(Boolean).forEach(s => { const p = s.split(':'); d.gp[p[0]] = +p[1]; }); }

  // ---- buildings ----  slots: room for masterworks; sp people it can put to work; req any-of building.  Many second steps are a choice of two
  D.bld = yl(T('id name dist tier# cost# mt# ys tech req* am# ho# sp# gpp slots note', `
palace|Seat of Government|center|0|0|0|3p2s2c4g||||2|||any:1|
granary|Storehouse|center|1|58|0|1f|clay|||2|||
monument|Meeting Stone|center|1|46|0|1c||||||||+1 culture for every four people here, +1 loyalty
watermill|Water Wheel|center|1|74|1|1p|axle|||||||Needs a river. +1 production for every two farms in the city
walls1|Stockade|center|1|70|0||stone||||||
walls2|Ringwall|center|2|190|0||timber|walls1|||||
walls3|Angle Fort|center|3|330|1||angled|walls2|||||
sewer|Water Pipes|center|3|250|2||water||1|3|||
seabank|Sea Wall|center|4|420|1|3p|tide|||||||Keeps the rising sea off this city's low coast. The tide turns a wheel in it
library|Reading Room|academy|1|80|1|3s|tally||||1|sci:1|
college|Lecture Hall|academy|2|230|2|5s|halls|library|||2|sci:1|
startower|Star Tower|academy|2|230|1|2s|geometry|library|||1|sci:1||+1 science for each hill or mountain beside the Academy
lab|Research Hall|academy|3|520|3|7s|vacc|college,startower|||1|sci:2||+5 science with power
stage|Players' Yard|playhouse|1|110|1|3c|c:stage||||1|wri:1|wri:2|
gallery|Picture House|playhouse|2|280|2|3c|c:portraits|stage|||1|art:2|art:3
museum|Cabinet of Curiosities|playhouse|2|280|2|2c2s|survey|stage|||1|art:1|rel:4|Room for artifacts
broadcast|Radio House|playhouse|3|500|3|4c|wires|gallery,museum|||1|mus:2|mus:3|+5 culture with power
shrine|Wayside Shrine|sanctuary|1|60|0|2r|sky||||1|pro:1||Preachers can be sent from here
temple|Bell Hall|sanctuary|2|150|1|5r|c:creeds|shrine|||1|pro:1|relic:1|Teachers and Examiners can be sent from here
hospice|Hospice|sanctuary|2|150|1|3r2f|c:creeds|shrine||2|1|||Units in this city heal 15 more
bazaar|Covered Stalls|market|1|90|0|3g|coin||||1|mer:1||+1 trade route
bank|Counting House|market|2|260|0|7g|ledgers|bazaar|||1|mer:1||
guildhall|Guild Hall|market|2|260|1|3g3p|c:fairs|bazaar|||2|eng:1||
exchange|Share Exchange|market|3|430|0|9g|shares|bank,guildhall|||1|mer:2||+8 gold with power
lighthouse|Harbour Light|harbour|1|90|0|2f|stars||||1|adm:1||+1 trade route
shipyard|Slipway|harbour|2|260|1|2p|docks|lighthouse|||1|adm:1||+1 production for each water tile worked, up to 6. Ships learn faster
fishhall|Fish Hall|harbour|2|260|0|4f3g|c:charters|lighthouse||1|1|||
seaport|Container Port|harbour|3|480|1|3f6g|box|shipyard,fishhall|||2|adm:1||+1 trade route
workshop|Workshop|works|1|130|1|3p|pattern||||1|eng:1|
factory|Mill Works|works|2|340|2|5p|boilers|workshop|||1|eng:1||+4 production with power. Nearby cities without one gain 2
craftyard|Craft Yard|works|2|300|0|3p3c|c:coffee|workshop|1||1|||
coalplant|Coal Plant|works|3|260|2|3p|gas|factory|||1|||Burns coal to power cities within 6 tiles
oilplant|Oil Plant|works|3|300|2|4p|spirit|factory|||1|||Burns oil to power cities within 6 tiles
heatplant|Deep Heat Plant|works|3|460|1|5p|heat|factory,craftyard|||1|||Clean power for cities within 6 tiles, with nothing to burn. Needs a hot spring or three hills in the city
barracks|Muster Hall|garrison|1|76|1|1p1c|smelt||||1|gen:1||Foot, shooters and spears learn 30% faster
stables|Horse Lines|garrison|1|76|1|2p|saddle||||1|gen:1||Riders and guns learn 30% faster
armoury|Armoury|garrison|2|210|2|3p|furnace|barracks,stables|||1|gen:1||Land units learn 30% faster. Holds 20 more of each material
staffschool|Staff School|garrison|3|400|2|3p3s|c:callup|armoury|||1|gen:2||New land units start with a promotion
arena|Show Ring|fairground|1|120|1|1c|c:feast||2||||
zoo|Menagerie|fairground|2|300|2|2c|c:parks|arena|2|||||
stadium|Stadium|fairground|3|560|3|6g|c:weekend|arena,zoo|3|||||With power, every city within 6 tiles gains 1 comfort
foodhall|Food Hall|quarter|1|210|1|4f|c:timetables||||||
mall|Department Store|quarter|2|380|0|6g|c:credit|foodhall|1||||
planeshed|Hangar|airfield|1|330|1|2p|flight||||1|||Room for two more aircraft, and they learn 30% faster
terminal|Terminal|airfield|2|460|1|8g|c:airlift|planeshed|||1|||Room for two more aircraft. +15% tourism
guesthouse|Guest House|envoyrow|1|130|0|2g|c:embassies||||||
treatyhouse|Treaty House|envoyrow|2|340|0|3c|c:headlines|guesthouse|||||
grove|Old Grove|reserve|1|110|0|1r|c:songs|||||||+1 faith and food for each untouched forest or rainforest beside the Reserve
refuge|Wild Refuge|reserve|2|300|1|2s|c:parks|grove||||||+2 science for each lovely tile or landmark beside the Reserve
r_house|Room|capitol|2|170|0||||||||
r_spear|Room|capitol|2|170|0||||||||
r_trade|Room|capitol|2|220|0||||||||
r_maker|Room|capitol|2|220|0||||||||
r_faith|Room|capitol|2|220|0||||||||
r_book|Room|capitol|2|260|0||||||||
r_stage|Room|capitol|2|260|0||||||||
r_voice|Room|capitol|2|220|0||||||||
w_hall|House of Debate|sanctuary|3|210|0|3r|w:hall|temple,hospice|||||
w_pagoda|Lantern House|sanctuary|3|210|0|3r|w:pagoda|temple,hospice||||||
w_minster|Minster|sanctuary|3|210|0|3r|w:minster|temple,hospice||||||
w_garden|Walled Garden|sanctuary|3|210|0|3r|w:garden|temple,hospice||||||
w_spire|Bell Spire|sanctuary|3|210|0|3r|w:spire|temple,hospice||||||
w_stupa|White Dome|sanctuary|3|210|0|3r|w:stupa|temple,hospice||||||`));
  for (const k in D.bld) {
    const b = D.bld[k]; b.gp = {}; (b.gpp || '').split(',').filter(Boolean).forEach(s => { const p = s.split(':'); b.gp[p[0]] = +p[1]; });

    b.sl = {}; (b.slots || '').split(',').filter(Boolean).forEach(s => { const p = s.split(':'); b.sl[p[0]] = +p[1]; });
  }
  const XB = [['college', 'startower'], ['temple', 'hospice'], ['bank', 'guildhall'], ['shipyard', 'fishhall'], ['factory', 'craftyard'], ['barracks', 'stables'], ['gallery', 'museum'], ['coalplant', 'oilplant', 'heatplant'], ['w_hall', 'w_pagoda', 'w_minster', 'w_garden', 'w_spire', 'w_stupa']];
  XB.forEach(g => g.forEach(b => { D.bld[b].not = g.filter(x => x !== b); }));
  D.plants = ['heatplant', 'oilplant', 'coalplant']; D.bld.coalplant.fuel = 'coal'; D.bld.oilplant.fuel = 'oil';
  D.bld.lab.pw = { sci: 5 }; D.bld.broadcast.pw = { cul: 5 }; D.bld.exchange.pw = { gold: 8 }; D.bld.factory.pw = { prod: 4 };
  D.specY = { academy: Y('3s'), playhouse: Y('3c'), sanctuary: Y('3r1c'), market: Y('5g'), harbour: Y('2f3g'), works: Y('3p1g'), garrison: Y('2p1c'), airfield: Y('2p3g') };

  // what each kind of masterwork gives its city
  D.gwY = { wri: Y('2c1s'), art: Y('4c'), mus: Y('4c2g'), rel: Y('2c2s'), relic: Y('5r') };

  // ---- projects ----
  D.proj = T('id name cost# need tech text', `
p_sci|Ask Everyone|85|d:academy||Finds a spark for a discovery, and some science
p_cul|Travelling Players|55|d:playhouse||+12 loyalty in every city of yours within nine tiles, and some culture
p_fai|Long Vigil|55|d:sanctuary||Faith, and two charges for Atlas if she is with you
p_gold|Fair Day|55|d:market||Every trade route you run pays three times over, at once
p_har|Sound the Coast|55|d:harbour||Charts all water within thirteen tiles, and pays gold for each new tile
p_prod|Road Works|55|d:works||Lays a road to your nearest city that has none, and stores work for what comes next
p_gar|Rest and Refit|55|d:garrison||Your troops within five tiles are healed and dug in, and half the walls are put back
p_fair|Big Supper|70|d:fairground||The city gains a person if it has room, and 15 loyalty
p_lend|Lend a Hand|110||c:oath|Gives 110 toward the shared work of the World Council
p_clean|Plant the Edges|300|d:reserve|c:one|Plants up to four empty tiles with woods. Less carbon, and 3 goodwill for each
s_eye|Eye|620|d:launch|orbits|Takes an orbit. The whole chart, as it is right now
s_relay|Relay|620|d:launch|orbits|Takes an orbit. +8% science and +20% tourism
s_harvest|Harvest|620|d:launch|orbits|Takes an orbit. +4 food in every city, and storms do half the harm
s_shade|Shade|620|d:launch|c:one|Takes an orbit. Cools the world a little each turn. +2 goodwill a turn
s_lantern|Lantern|700|d:launch|weave|Takes an orbit. Clean power for one building in every city
s_veil|Veil|760|d:launch|learn|Takes an orbit. Every eight turns it can black out a rival city
downer|Chaser|480|d:launch|guided|Kept ready on the ground. Knocks one satellite out of the sky and fills that orbit with scrap
probe1|Near Probe|800|d:launch|boosters|Gives a spark in science. First of three probes
probe2|Far Probe|1000|d:launch|orbits|Needs the Near Probe
probe3|Deep Probe|1250|d:launch|ion|Needs the Far Probe. Finds somewhere to go
hull|The Hull|1500|d:launch|weave|Part of the ship. Needs all three probes
garden|The Garden|1500|d:launch|gardens|Part of the ship. Needs all three probes
sail|The Sail|1700|d:launch|farmap|Part of the ship. Needs all three probes`);

  // ---- orbits ----  room up there is short, and everyone wants it
  D.sat = { s_eye: 'eye', s_relay: 'relay', s_harvest: 'harvest', s_shade: 'shade', s_lantern: 'lantern', s_veil: 'veil' }; D.satN = { eye: 'Eye', relay: 'Relay', harvest: 'Harvest', shade: 'Shade', lantern: 'Lantern', veil: 'Veil' };
  D.shipParts = ['hull', 'garden', 'sail']; D.space = Object.keys(D.sat).concat(['downer', 'probe1', 'probe2', 'probe3'], D.shipParts);
  D.orbit = { slots: n => 4 + n, scrap: 14, need: 3, fuel: 12, veil: 8, dark: 4 }; // orbits for n nations, turns a slot stays full of scrap, satellites the ship needs, turns of fuelling, turns between blackouts, turns a blackout lasts
  D.isSpace = id => D.space.includes(id);
})(globalThis.AJ = globalThis.AJ || {});
