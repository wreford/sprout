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
  D.kind = { recon: [.62, 0, .7], melee: [1, 0, 1], ranged: [.64, .92, 1], rider: [1.02, 0, 1.2], siege: [.52, 1, 1.2], navmelee: [1.02, 0, 1.08], navranged: [.76, .98, 1.18], raider: [.78, .94, 1.1], carrier: [.86, 0, 1.5], fighter: [1.02, 1, 1.15], bomber: [.84, 1.18, 1.35] };
  // plus: strength on top of the usual for units only one nation has.  give a cost to set it by hand
  D.unit = T('id name cl dom era# mv# rg# tech res up mt# plus# cost# note', `
settler|Settlers|settler|l|0|3||||||| 74|Found a city. Costs one person
builder|Work Gang|builder|l|0|3||||||| 46|Improves land. Good for four jobs
trader|Caravan|trader|l|0|2||c:barter|||||44|Runs a trade route
atlas|Atlas Jackson|hero|l|0|4||||||| 1|A time traveller. She cannot be bought, caught or killed: beaten, she jumps home to rest. Her device holds six charges, and landmarks, survey caches and new eras fill it
scout|Pathfinder|recon|l|0|4||||hillfoot|||28|
warrior|Hearthguard|melee|l|0|2||||swordsman|||38|
archer|Bowmen|ranged|l|0|2|2|snares||boltbow|1||54|
galley|Coaster|navmelee|s|0|4||reed||carrack|1||62|
swordsman|Shieldmen|melee|l|1|2||smelt||shotfoot|2|||
horseman|Riders|rider|l|1|5||saddle|horses:12|knight|2|||Can move on after it attacks
catapult|Stone Caster|siege|l|1|2|2|stone||bombard|2|||
barge|Fire Barge|navranged|s|1|3|1|ribs||frigate|2|||
boltbow|Crossbow Company|ranged|l|2|2|2|trigger||machinegun|3|||
knight|Mailed Riders|rider|l|2|4||high|iron:12|cavalry|3|||+3 for each tile it rode this turn, up to 9
engineer|Sappers|sapper|l|2|3||timber|||2||110|Builds roads and redoubts, or digs under a wall beside it. Three jobs
shotfoot|Shot Company|melee|l|3|2||powder|sulphur:10|infantry|4|||
bombard|Siege Gun|siege|l|3|2|2|angled|sulphur:12|artillery|4|||
carrack|Carrack|navmelee|s|3|5||charts||destroyer|3|||
frigate|Broadside Ship|navranged|s|3|5|2|decks|sulphur:12|battleship|4|||
corsair|Corsair|raider|s|3|5|2|c:monopoly||submarine|4|||Hard to see. Raids coasts
hillfoot|Mountain Rangers|recon|l|4|4||rifled||longpatrol|3|||
cavalry|Hussars|rider|l|4|6||survey|horses:12|tank|4|||Can move on after it attacks
infantry|Rifle Section|melee|l|5|3||gauges||trackfoot|5|||
machinegun|Machine Guns|ranged|l|5|3|2|alloy||missileteam|6|||
artillery|Howitzers|siege|l|5|2|3|alloy||rocketbat|6|||
tank|Landship|rider|l|5|5||spirit|oil:0:1|landcruiser|7|||+3 for each tile it drove this turn, up to 9
battleship|Big Gun Ship|navranged|s|5|5|3|alloy|oil:0:1|cruiser|7|||
submarine|Submarine|raider|s|5|5|2|dynamo|oil:0:1||6|||Hard to see
biplane|Biplane|fighter|a|5|7|5|flight||jet|5|||
destroyer|Escort Ship|navmelee|s|6|6||echo|oil:0:1||6|||Finds hidden ships
carrier|Flat Top|carrier|s|6|5||jets|oil:0:1||8|||Carries three aircraft
bomber|Heavy Bomber|bomber|a|6|11|9|jets|titanium:0:1||7|||
rotorcraft|Rotorcraft|rider|l|6|6||rotor|titanium:0:1||6|||Ignores rough ground. Can move on after it attacks
longpatrol|Long Range Patrol|recon|l|6|5||c:airlift|||5|||
trackfoot|Carrier Infantry|melee|l|7|4||learn|||7|||
missileteam|Missile Team|ranged|l|7|4|2|guided|||6|||+8 against anything with an engine
landcruiser|Battle Tank|rider|l|7|5||weave|oil:0:1||8|||+3 for each tile it drove this turn, up to 9
rocketbat|Rocket Battery|siege|l|7|3|3|guided|oil:0:1||8|||
cruiser|Missile Ship|navranged|s|7|6|4|guided|oil:0:1||8|||
jet|Fast Jet|fighter|a|7|11|7|weave|titanium:0:1||8|||
preacher|Preacher|preacher|l|1|4||r:shrine|||||90|Moves into a city and wins people over, more every turn they stay
digger|Field Digger|archaeo|l|4|4||survey|||||300|Digs up artifacts. Three digs
spy|Agent|spy|l|3|99||c:embassies|||||190|Works inside cities
band|Touring Show|band|l|6|5||c:tv|||||420|Parks in a foreign city's land and draws visitors every turn it stays
sandrider|Sandriders|rider|l|1|5||saddle||knight|2|3||Kharsa. No horses needed. +1 movement in desert, and heals there anywhere
reachcutter|Reach Cutter|navmelee|s|0|5||reed||carrack|1|2|62|Orrin. Heals in open water, and coastal raids pay double
outrider|Outriders|rider|l|1|4||axle||knight|2|||Veldmark. +6 strength when no other friend is beside it
rockguard|Rock Guard|melee|l|1|2||smelt||shotfoot|2|2||Auldern. +8 strength on hills
greenbow|Greenbows|ranged|l|2|2|2|trigger||machinegun|2|2||Merrowen. Woods do not slow it. +6 strength when shooting from them
fieldhowitzer|Pell Howitzer|siege|l|4|3|2|rifled||artillery|5|||Pyrrhan. Can move and fire in one turn
pilgrimguard|Pilgrim Guard|melee|l|2|2||furnace||shotfoot|2|||Sethari. +7 strength in or beside a city where one of your Preachers lives, and friends beside it heal 10 more a turn
surveycorps|Survey Corps|recon|l|3|5||charts||hillfoot|2|6||Halcyra. Gives 3 science for each new tile it sees
icewright|Icewrights|melee|l|2|2||furnace||shotfoot|2|||Tarnhold. Crosses ice and water without stopping. +6 strength on the coast and in the cold
envoyguard|Envoy Guard|melee|l|3|2||powder||infantry|3|2||Bellcourt. +3 strength for every free city you lead, up to 12
dartcaster|Dartcasters|ranged|l|0|3|1|||boltbow||4|42|Tzarun. Moves after throwing. Ready from the first turn
dreadlancer|Dread Lancers|rider|l|2|4||high||cavalry|3|||Vorga. +7 strength against wounded units`);
  for (const k in D.unit) {
    const u = D.unit[k]; if (u.up) u.up = u.up.trim();
    if (u.res) { const p = u.res.split(':'); u.res = p[0]; u.rn = +p[1]; u.fuel = +p[2] || 0; }
    const K = D.kind[u.cl]; u.cs = K ? Math.round(D.eraS[u.era] * K[0]) + u.plus : 0; u.rs = K && K[1] ? Math.round(D.eraS[u.era] * K[1]) + u.plus : 0; if (!u.cost) u.cost = r5(D.eraC[u.era] * (K ? K[2] : 1) * (u.plus ? 1.05 : 1));
    u.civ = ['settler', 'builder', 'trader', 'preacher', 'archaeo', 'spy', 'band', 'sapper', 'hero'].includes(u.cl);
    u.rel = u.cl === 'preacher';
    u.slot = u.cl === 'hero' ? 'hero' : u.dom === 'a' ? 'air' : u.rel ? 'rel' : u.civ ? 'civ' : 'mil';
    u.mil = u.slot === 'mil' || u.slot === 'air';
    u.uniq = null; u.replaces = null;
  }
  D.unit.dartcaster.rs = 16; D.unit.dartcaster.cs = 13; D.unit.archer.rs = 21;
  // units of one nation -> the standard unit each takes the place of
  D.uniqUnit = { sandrider: 'horseman', reachcutter: 'galley', outrider: 'horseman', rockguard: 'swordsman', greenbow: 'boltbow', fieldhowitzer: null, pilgrimguard: null, surveycorps: null, icewright: null, envoyguard: 'shotfoot', dartcaster: 'archer', dreadlancer: 'knight' };
  for (const k in D.uniqUnit) D.unit[k].replaces = D.uniqUnit[k];
  D.unit.spy.dom = 'l';
  D.classes = {
    recon: 'Scouts', melee: 'Foot', ranged: 'Shooters', rider: 'Riders', siege: 'Guns',
    navmelee: 'Boarders', navranged: 'Gun ships', raider: 'Raiders at sea', carrier: 'Carriers', fighter: 'Fighters', bomber: 'Bombers',
    hero: 'Time traveller', settler: 'Civilian', builder: 'Civilian', trader: 'Civilian', sapper: 'Civilian', preacher: 'Religious', archaeo: 'Civilian', spy: 'Agent', band: 'Civilian'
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
green|The Green|46|c:songs|1|1||Comfort, and lovelier land two tiles around. Untouched woods beside it give culture|#5f9e5a
quarter|Lodging Quarter|42|canals|0|0||Room for 2 people, 1 more for each district beside it up to 4, and 2 more in a city with no fresh water. A second one from the Steam era and a third from the Jet era|#8fae6a
capitol|Capitol|64|c:rule|1|0||One in the nation. +5 loyalty here, and +1 production in every city for each building in it. Its houses bring influence and goodwill|#c8a24a
airfield|Airfield|66|flight|1|1||Holds aircraft, and later a Launch Tower. Flat land, not beside the Town Square|#9aa4ae`);
  // what each district likes beside it: [what, bonus each, count only once]
  D.distAdj = {
    academy: [['kinds', 1], ['vent', 2], ['nw', 1]],
    sanctuary: [['quiet', 0.5], ['nw', 3], ['mount', 1]],
    playhouse: [['crowd', 1], ['wonder', 2], ['green', 1]],
    market: [['road', 0.5], ['fine', 1], ['river', 2, 1], ['harbour', 2]],
    harbour: [['shelter', 0.5], ['seares', 2], ['reef', 1]],
    works: [['strat', 2], ['hill', 0.5], ['river', 1, 1], ['quarry', 1], ['quarter', 1]]
  };
  D.distY = { academy: 'sci', sanctuary: 'fai', playhouse: 'cul', market: 'gold', harbour: 'gold', works: 'prod' };
  for (const k in D.dist) { const d = D.dist[k]; d.gp = {}; (d.gpp || '').split(',').filter(Boolean).forEach(s => { const p = s.split(':'); d.gp[p[0]] = +p[1]; }); }

  // ---- buildings ----  slots: room for masterworks; sp people it can put to work; req any-of building.  Many second steps are a choice of two
  D.bld = yl(T('id name dist tier# cost# mt# ys tech req* am# ho# sp# gpp slots note', `
palace|Seat of Government|center|0|0|0|3p2s2c4g||||2|||any:1|
granary|Storehouse|center|1|58|0|1f|clay|||2|||
monument|Meeting Stone|center|1|46|0|1c||||||||+1 culture for every four people here, +1 loyalty
watermill|Water Wheel|center|1|74|1|1p|axle|||||||Needs a river. +1 production for every two farms in the city
walls1|Town Wall|center|1|80|0||stone|||||||Must fall before the city can. Grows thicker by itself with Siege Timber and again with Angled Walls
seabank|Sea Wall|center|4|420|1|3p|tide|||||||Keeps the rising sea off this city's low coast. The tide turns a wheel in it
library|Reading Room|academy|1|80|1|3s|tally||||1|sci:1|
startower|Star Tower|academy|2|170|1|2s|geometry||||1|sci:1||+1 science for each hill or mountain beside the Academy
printshop|Print Shop|academy|2|210|1|2s4g|type||||1|wri:1||
college|Lecture Hall|academy|2|240|2|6s|halls||||2|sci:1|
physic|Physic Garden|academy|2|280|1|3s2f|survey|||1|1|sci:1||+1 science for every two kinds of country in the city
lab|Research Hall|academy|3|520|3|8s|vacc||||1|sci:2||+5 science with power
stage|Players' Yard|playhouse|1|110|1|3c|c:stage||||1|wri:1|wri:2|
gallery|Picture House|playhouse|2|280|2|3c|c:portraits||||1|art:2|art:3
dancehall|Dance Hall|playhouse|2|260|1|3c|c:coffee||1||1|mus:1|mus:1|+1 culture for each trade route that starts or ends here
museum|Cabinet of Curiosities|playhouse|2|280|2|2c2s|survey||||1|art:1|rel:4|Room for artifacts
broadcast|Radio House|playhouse|3|500|3|5c|wires||||1|mus:2|mus:3|+5 culture with power
shrine|Wayside Shrine|sanctuary|1|60|0|2r|sky||||1|pro:1||Can train Preachers, and keeps one on the road
temple|Bell Hall|sanctuary|2|150|1|5r|c:creeds||||1|pro:1|relic:1|Keeps one more Preacher on the road. Foreign Preachers win half as many people here
hospice|Hospice|sanctuary|2|150|1|3r2f|c:creeds|||2|1|||Units in this city heal 15 more
almshouse|Almshouse|sanctuary|2|170|0|2r|c:charters||1|1|1|||+1 loyalty a turn
inn|Pilgrim Inn|sanctuary|2|220|0|3r3g|c:fairs||||1|||+1 gold for each city that follows the religion here, up to 10
bazaar|Covered Stalls|market|1|90|0|3g|coin||||1|mer:1||+1 trade route
weighhouse|Weigh House|market|1|130|0|2g|c:charters||||1|mer:1||+2 gold for each trade route that starts or ends here
guildhall|Guild Hall|market|2|260|1|3g3p|c:fairs||||2|eng:1||
bank|Counting House|market|2|260|0|7g|ledgers||||1|mer:1||
bigstore|Department Store|market|3|380|0|8g|c:credit||1|||||
exchange|Share Exchange|market|3|430|0|9g|shares||||1|mer:2||+8 gold with power
lighthouse|Harbour Light|harbour|1|90|0|2f|stars||||1|adm:1||+1 trade route
customs|Customs Shed|harbour|2|200|0|5g|c:monopoly||||1|||
shipyard|Slipway|harbour|2|260|1|2p|docks||||1|adm:1||+1 production for each water tile worked, up to 6. Ships learn faster
fishhall|Fish Hall|harbour|2|240|0|4f3g|c:charters|||1|1|||
seaport|Container Port|harbour|3|480|1|3f6g|box||||2|adm:1||+1 trade route
workshop|Workshop|works|1|130|1|3p|pattern||||1|eng:1|
craftyard|Craft Yard|works|2|280|0|3p3c|c:coffee||1||1|||
factory|Mill Works|works|2|340|2|6p|boilers||||1|eng:1||+4 production with power. Nearby cities without one gain 2
foundry|Foundry|works|3|360|2|3p|alloy||||1|||+2 production for each source of materials in the city
coalplant|Coal Plant|works|3|260|2|3p|gas||||1|||Burns coal to power cities within 6 tiles
oilplant|Oil Plant|works|3|300|2|4p|spirit||||1|||Burns oil to power cities within 6 tiles
heatplant|Deep Heat Plant|works|3|460|1|5p|heat||||1|||Clean power for cities within 6 tiles, with nothing to burn. Needs a hot spring or three hills in the city
barracks|Muster Hall|garrison|1|76|1|1p1c|smelt||||1|gen:1||Foot and shooters learn 30% faster
stables|Horse Lines|garrison|1|76|1|2p|saddle||||1|gen:1||Riders and guns learn 30% faster
mess|Mess Hall|garrison|2|160|1|2f1p|c:swords|||1|1|||New land units arrive with a piece of kit, if you know one
armoury|Armoury|garrison|2|210|2|3p|furnace||||1|gen:1||Land units learn 30% faster. Holds 20 more of each material
staffschool|Staff School|garrison|3|400|2|3p3s|c:callup||||1|gen:2||New land units start with a promotion
arena|Show Ring|green|1|120|1|1c|c:feast||2||||
oldgrove|Old Trees|green|1|100|0|1r|c:songs|||||||+1 faith and food for each untouched forest or rainforest beside the Green
pond|Boating Pond|green|1|140|0|1f2g|c:charters||1|1|||
zoo|Menagerie|green|2|290|2|2c|c:parks||2|||||
refuge|Wild Refuge|green|2|290|1|2s|c:parks|||||||+2 science for each lovely tile or landmark beside the Green
stadium|Stadium|green|3|540|3|6g|c:weekend||3|||||With power, every city within 6 tiles gains 1 comfort
cisternhouse|Cistern House|quarter|1|80|0|1f|canals|||2|||
bathhouse|Bath House|quarter|1|130|1|1c|geometry||1|1|||
sewer|Water Pipes|quarter|2|240|2||water||1|3|||
foodhall|Food Hall|quarter|2|210|1|5f|c:timetables|||1|||
flats|Courtyard Flats|quarter|3|360|2||c:strikes|||5|||
planeshed|Hangar|airfield|1|330|1|2p|flight||||1|||Room for two more aircraft, and they learn 30% faster
terminal|Terminal|airfield|2|460|1|8g|c:airlift||||1|||Room for two more aircraft. +15% tourism
launchtower|Launch Tower|airfield|3|1300|2||boosters||||1|||Satellites, probes and the ship leave from here
guesthouse|Guest House|capitol|1|130|0|2g|c:embassies||||||
treatyhouse|Treaty House|capitol|2|340|0|3c|c:headlines||||||
r_house|Room|capitol|2|170|0||||||||
r_spear|Room|capitol|2|170|0||||||||
r_trade|Room|capitol|2|220|0||||||||
r_maker|Room|capitol|2|220|0||||||||
r_faith|Room|capitol|2|220|0||||||||
r_book|Room|capitol|2|260|0||||||||
r_stage|Room|capitol|2|260|0||||||||
r_voice|Room|capitol|2|220|0||||||||
w_hall|House of Debate|sanctuary|3|210|0|3r|w:hall||||||
w_pagoda|Lantern House|sanctuary|3|210|0|3r|w:pagoda|||||||
w_minster|Minster|sanctuary|3|210|0|3r|w:minster|||||||
w_garden|Walled Garden|sanctuary|3|210|0|3r|w:garden|||||||
w_spire|Bell Spire|sanctuary|3|210|0|3r|w:spire|||||||
w_stupa|White Dome|sanctuary|3|210|0|3r|w:stupa|||||||`));
  for (const k in D.bld) {
    const b = D.bld[k]; b.gp = {}; (b.gpp || '').split(',').filter(Boolean).forEach(s => { const p = s.split(':'); b.gp[p[0]] = +p[1]; });

    b.sl = {}; (b.slots || '').split(',').filter(Boolean).forEach(s => { const p = s.split(':'); b.sl[p[0]] = +p[1]; });
  }
  const XB = [['coalplant', 'oilplant', 'heatplant'], ['w_hall', 'w_pagoda', 'w_minster', 'w_garden', 'w_spire', 'w_stupa']];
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
p_fair|Big Supper|70|d:green||The city gains a person if it has room, and 15 loyalty
p_lend|Lend a Hand|110||c:oath|Gives 110 toward the shared work of the World Council
p_clean|Plant the Edges|300|d:green|c:one|Plants up to four empty tiles with woods. Less carbon, and 3 goodwill for each
s_eye|Eye|620|b:launchtower|orbits|Takes an orbit. The whole chart, as it is right now
s_relay|Relay|620|b:launchtower|orbits|Takes an orbit. +8% science and +20% tourism
s_harvest|Harvest|620|b:launchtower|orbits|Takes an orbit. +4 food in every city, and storms do half the harm
s_shade|Shade|620|b:launchtower|c:one|Takes an orbit. Cools the world a little each turn. +2 goodwill a turn
s_lantern|Lantern|700|b:launchtower|weave|Takes an orbit. Clean power for one building in every city
s_veil|Veil|760|b:launchtower|learn|Takes an orbit. Every eight turns it can black out a rival city
downer|Chaser|480|b:launchtower|guided|Kept ready on the ground. Knocks one satellite out of the sky and fills that orbit with scrap
probe1|Near Probe|800|b:launchtower|boosters|Gives a spark in science. First of three probes
probe2|Far Probe|1000|b:launchtower|orbits|Needs the Near Probe
probe3|Deep Probe|1250|b:launchtower|ion|Needs the Far Probe. Finds somewhere to go
hull|The Hull|1500|b:launchtower|weave|Part of the ship. Needs all three probes
garden|The Garden|1500|b:launchtower|gardens|Part of the ship. Needs all three probes
sail|The Sail|1700|b:launchtower|farmap|Part of the ship. Needs all three probes`);

  // ---- orbits ----  room up there is short, and everyone wants it
  D.sat = { s_eye: 'eye', s_relay: 'relay', s_harvest: 'harvest', s_shade: 'shade', s_lantern: 'lantern', s_veil: 'veil' }; D.satN = { eye: 'Eye', relay: 'Relay', harvest: 'Harvest', shade: 'Shade', lantern: 'Lantern', veil: 'Veil' };
  D.shipParts = ['hull', 'garden', 'sail']; D.space = Object.keys(D.sat).concat(['downer', 'probe1', 'probe2', 'probe3'], D.shipParts);
  D.orbit = { slots: n => 4 + n, scrap: 14, need: 3, fuel: 12, veil: 8, dark: 4 }; // orbits for n nations, turns a slot stays full of scrap, satellites the ship needs, turns of fuelling, turns between blackouts, turns a blackout lasts
  D.isSpace = id => D.space.includes(id);
})(globalThis.AJ = globalThis.AJ || {});
