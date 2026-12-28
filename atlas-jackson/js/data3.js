// Atlas Jackson data, part 3: nations, governments, laws, beliefs, notable people, free cities, stewards.
(function (AJ) {
  'use strict';
  const D = AJ.D, T = AJ.T, Y = AJ.Y, f = AJ.fx;

  // ---- nations ----
  const N = D.nation = {};
  const nat = (id, o) => { o.id = id; o.ix = Object.keys(N).length; N[id] = o; };
  nat('orrin', { name: 'Orrin Reach', adj: 'Orrin', leader: 'Tessaly Vane', title: 'Admiral of the Reach', c1: '#0f6f8c', c2: '#ffd9a0', start: 'coast', focus: ['gold', 'cul'], win: 'culture',
    ab: 'Born Afloat', at: 'Settlers and Caravans can cross water from the start. Ships move 1 farther. Coast tiles give +1 gold. Coastal cities give +3 production and +2 science.', fx: [f.flag('embarkEarly'), f.mv(1, { dom: 's' }), f.ty('t:coast', 'gold', 1), f.cy('prod', 3, { if: 'coastal' }), f.cy('sci', 2, { if: 'coastal' })],
    lb: 'Far Harbours', lt: 'Cities founded away from your first landmass start with 2 people and gain +3 loyalty. Trade routes to them give +3 production.', lfx: [f.flag('farHarbours'), f.lo(3, { if: 'foreign' })],
    uu: 'reachcutter', ud: { base: 'harbour', name: 'Long Quay', note: 'Costs half. +3 gold, and ships trained here learn 30% faster.', fx: [f.dy('harbour', 'gold', 3)] },
    cities: 'Saltmere,Vanehold,Tidewatch,Corrow,Gullhaven,Brinemouth,Osterquay,Farlight,Kelstrand,Wrackton,Merrin,Ebbing,Longspar,Stillwater,Anchor Hill,Petrel,Skerry,Lowtide' });
  nat('kharsa', { name: 'Kharsa', adj: 'Kharsan', leader: 'Idrun Sabe', title: 'Keeper of the Wells', c1: '#d9912b', c2: '#3a2352', start: 'desert', focus: ['gold', 'fai'], win: 'diplomacy',
    ab: 'Caravan Law', at: 'Trade routes to other nations give +4 gold and +1 faith. +1 trade route with Weights and Coin. Desert tiles give +1 food and gold.', fx: [f.tr('intl', 'gold', 4), f.tr('intl', 'fai', 1), f.tc(1, { need: 'coin' }), f.ty('t:desert', 'gold', 1), f.ty('t:desert', 'food', 1)],
    lb: 'The Price of Water', lt: 'Cities in or beside desert count as having fresh water. Anything bought with gold costs 12% less.', lfx: [f.flag('desertWater'), f.bc('gold', -12)],
    uu: 'sandrider', ui: 'cistern', cities: 'Sabe,Wadihal,Orrakar,Deshret Well,Tamarun,Zirrah,Khemet Gate,Amberline,Sandrest,Oulad,Nine Wells,Farouj,Palmyre,Sirocca,Dry Ford,Rahal,Qasrin,Lastwater' });
  nat('veldmark', { name: 'Veldmark', adj: 'Veld', leader: 'Hask Toro', title: 'Rider of the Long Grass', c1: '#8a3b22', c2: '#f3e2b3', start: 'plains', focus: ['prod', 'gold'], win: 'domination',
    ab: 'The Long Grass', at: '+30% production toward riders, and they move 1 farther when they start in the open. Paddocks give +1 production. +1 production in every city.', fx: [f.pp('cav', 30), f.flag('cavOpen'), f.ty('imp:pasture', 'prod', 1), f.cy('prod', 1)],
    lb: 'Take What Moves', lt: 'Riders fight at +3 strength. Pillaging pays half again as much and heals the raider fully.', lfx: [f.cb(3, { cl: ['lightcav', 'heavycav'] }), f.flag('pillage50')],
    uu: 'outrider', ub: { base: 'stables', name: 'Round Corral', note: 'Costs half. +1 culture and production for each paddock in the city.', half: 1, fx: [f.flag('corral')] }, cities: 'Torosteading,Hoofrun,Grassgate,Wide Ford,Redbarrow,Longmane,Outer Fold,Dunhollow,Kettleplain,Ridgeback,Amberfield,Windrow,Farrier,Stampede,Stony Ford,Haskvale,Bridle,Ninefold' });
  nat('auldern', { name: 'Auldern', adj: 'Auldern', leader: 'Marta Kell', title: 'First Engineer', c1: '#59636e', c2: '#ffb347', start: 'mountain', focus: ['prod', 'sci'], win: 'science',
    ab: 'Offcuts', at: 'Whatever a city finishes leaves a tenth of its cost for the next job. Mines and quarries give +1 gold.', fx: [f.flag('offcuts'), f.ty('imp:mine', 'gold', 1), f.ty('imp:quarry', 'gold', 1)],
    lb: 'Load Bearing', lt: '+15% production toward districts and wonders. Waterworks give +3 production.', lfx: [f.pp('dist', 15), f.pp('wonder', 15), f.dy('aqueduct', 'prod', 3)],
    uu: 'rockguard', ui: 'spoil', cities: 'Kellhold,High Adit,Greywork,Lintel,Stonegate,Overpass,Cairnfall,Deep Seven,Plumbline,Keystone,Scarp,Ironstep,Coldshaft,Buttress,Tallow Peak,Switchback,Undercroft,Lastlamp' });
  nat('merrowen', { name: 'Merrowen', adj: 'Merrow', leader: 'Ione Merrow', title: 'Warden of the Deepwood', c1: '#2f7d4f', c2: '#e9f2c9', start: 'forest', focus: ['cul', 'fai'], win: 'culture',
    ab: 'Leave It Standing', at: 'Untouched forest and rainforest give +1 culture, and +1 more after Public Parks. The woods count as fresh water. +30% production toward Playhouses.', fx: [f.flag('wildWoods'), f.flag('woodWater'), f.pp('dist:playhouse', 30)],
    lb: 'The Old Quiet', lt: 'A city with five forest or rainforest tiles gains +1 comfort. Units heal 10 more in them and fight there at +4.', lfx: [f.flag('oldQuiet'), f.cb(4, { w: 'woods' })],
    uu: 'greenbow', ui: 'lodge', ud: { base: 'reserve', name: 'Hollow Grove', note: 'Costs half and may stand beside the Town Square.', fx: [] }, cities: 'Merrow,Deepshade,Fernhollow,Mosswick,Elderbough,Thornmere,Larkfell,Greenwater,Hushwood,Alderbrook,Nightroot,Owl Stand,Briarkeep,Willowend,Dapple,Rookery,Sapling,Mistgrove' });
  nat('pyrrhan', { name: 'Pyrrhan League', adj: 'Pyrrhan', leader: 'Brannoch Pell', title: 'Chair of the Furnace Board', c1: '#c4461d', c2: '#1f1f24', start: 'hills', focus: ['prod', 'gold'], win: 'science',
    ab: 'Furnace Towns', at: 'The Works gains 60% more from what stands beside it. Each improved source of materials gives 1 more a turn.', fx: [f.da('works', 60), f.strat(1)],
    lb: 'Pour Before Dawn', lt: '+8% production in cities with a Works, and +8% more with a Mill Works. +25% production toward buildings in the Works.', lfx: [f.cp('prod', 8, { hasd: 'works' }), f.cp('prod', 8, { hasb: 'factory' }), f.pp('bld:works', 25)],
    uu: 'fieldhowitzer', ub: { base: 'workshop', name: 'Crucible Hall', note: '+2 production and +1 culture.', fx: [f.by('workshop', 'prod', 2), f.by('workshop', 'cul', 1)] }, cities: 'Pellgate,Cinderford,Blackvale,Anvil Row,Slagmoor,Redmouth,Furnace End,Tongs,Bellows,Coke Hill,Tapping,Ingot,Hammerfall,Quench,Ashworth,Rivet,Smelt,Longstack' });
  nat('sethari', { name: 'Sethari', adj: 'Sethari', leader: 'Oru-Anh', title: 'The Quiet Voice', c1: '#e59ab6', c2: '#5d1f6b', start: 'any', focus: ['fai', 'cul'], win: 'religion',
    ab: 'Speak Softly', at: 'There is always room in the world for one more faith if it is yours. +3 pull on Visionaries a turn after House Spirits. Your Preachers and Teachers argue at +6, and your religion presses 15% harder. +2 production and +1 food in every city.', fx: [f.flag('prophet'), { k: 'gp', g: 'pro', n: 3, need: 'spirits' }, f.rcs(6), f.sprd(15), f.cy('prod', 2), f.cy('food', 1)],
    lb: 'The Long Listening', lt: 'A Preacher or Teacher standing in or beside a city listens there: science and culture each turn, more in later eras. Nobody blames you for preaching. +2 loyalty in cities following your religion.', lfx: [f.flag('listening'), f.lo(2, { if: 'myrel' })],
    uu: 'pilgrimguard', ud: { base: 'sanctuary', name: 'Quiet House', note: 'Costs half. +2 faith.', fx: [f.dy('sanctuary', 'fai', 2)] }, cities: 'Anh,Setharun,Whisper Gate,Orisol,Low Bell,Candle Reach,Mirelle,Hushfall,Stillhand,Vesper,Aruun,White Stair,Noon Shade,Kneeling Rock,Ollin,Prayerford,Ember Shrine,Lastword' });
  nat('halcyra', { name: 'Halcyra', adj: 'Halcyran', leader: 'Vessa Quill', title: 'Provost of the Collegium', c1: '#3557a8', c2: '#f7f3d6', start: 'any', focus: ['sci', 'cul'], win: 'science',
    ab: 'Show Your Work', at: 'Every spark in science also moves your current study along by an eighth. Finishing a wonder gives a random spark. Reading Rooms give +2 production.', fx: [f.flag('sparkShare'), f.flag('wonderSpark'), f.by('library', 'prod', 2)],
    lb: 'Open Stacks', lt: 'Each Academy gives +1 science for every other district beside it. Each Thinker who joins you brings a gift of science.', lfx: [f.flag('openStacks'), f.flag('sciGift')],
    uu: 'surveycorps', ub: { base: 'library', name: 'Reading Stair', note: '+1 science, +1 culture and +1 pull on Thinkers a turn.', fx: [f.by('library', 'sci', 1), f.by('library', 'cul', 1), f.gp('sci', 1, { hasb: 'library' })] }, cities: 'Collegium,Quillon,Inkwell,Margin,Folio,Lecternham,Proof,Lemma,Appendix,Corollary,Vellum,Slate Row,Notation,Footnote,Codex,Primer,Errata,Index' });
  nat('tarnhold', { name: 'Tarnhold', adj: 'Tarn', leader: 'Sten Aldervane', title: 'Lord of the Short Days', c1: '#7fb4d6', c2: '#1b2b44', start: 'tundra', focus: ['prod', 'fai'], win: 'domination',
    ab: 'Winter Stores', at: 'Tundra gives +1 food and production, ice field +2 food, +1 production and faith. Cities there keep half their food when they grow.', fx: [f.ty('t:tundra', 'food', 1), f.ty('t:tundra', 'prod', 1), f.ty('t:snow', 'food', 2), f.ty('t:snow', 'prod', 1), f.ty('t:snow', 'fai', 1), f.flag('winterStores')],
    lb: 'Nobody Comes This Far', lt: 'Enemies in your land lose 6 health each turn. Your units there fight at +4.', lfx: [f.flag('coldBite'), f.cb(4, { w: 'home' })],
    uu: 'icewright', ui: 'smokehouse', cities: 'Tarn,Aldervik,Frosthearth,Snowmark,Icefoot,Short Day,Bearholm,Pale Fjord,Hollowpine,Woolgate,Northing,Sled Run,Cold Harbour,Rimeford,Drift,Lantern Post,Palewatch,Farthest' });
  nat('bellcourt', { name: 'Republic of Bellcourt', adj: 'Bellcourt', leader: 'Odile Marchetti', title: 'Premier', c1: '#6b4fb3', c2: '#ffe27a', start: 'river', focus: ['cul', 'gold'], win: 'diplomacy',
    ab: 'A Seat at the Table', at: '+4 influence a turn toward envoys. +1 goodwill a turn for each free city you lead. +1 production, science and culture in every city.', fx: [{ k: 'inf', n: 4 }, f.flag('suzFav'), f.cy('prod', 1), f.cy('sci', 1), f.cy('cul', 1)],
    lb: 'Good Company', lt: 'Free cities you lead give +2 science, culture and gold. Trust between you and an ally grows 50% faster.', lfx: [f.flag('goodCompany'), f.flag('fastAlly')],
    uu: 'envoyguard', ub: { base: 'guesthouse', name: 'Glass Salon', note: 'Costs half. +3 culture and +2 influence.', half: 1, fx: [f.by('guesthouse', 'cul', 3), f.flag('salon')] }, cities: 'Bellcourt,Marchetti,Arcade,Lindenplatz,Rue Haute,Promenade,Cassis,Belvoir,Auclair,Tribune,Old Mint,Parterre,Charter Hill,Sainte-Orme,Colonnade,Quai Vert,Pavilion,Rotunda' });
  nat('tzarun', { name: 'Tzarun', adj: 'Tzarun', leader: 'Cualli Teyo', title: 'Mother of Ten Cities', c1: '#17a08a', c2: '#ffcf33', start: 'jungle', focus: ['food', 'cul'], win: 'culture',
    ab: 'Full Baskets', at: 'Cities grow 10% faster and have room for two more people. Rainforest gives +1 food.', fx: [f.gr(10), f.ho(2), f.ty('f:jungle', 'food', 1)],
    lb: 'Many Hands', lt: 'Every city of 9 or more people gives +3 production, +2 culture and +1 comfort. Work Gangs do one more job.', lfx: [f.cy('prod', 3, { minpop: 9 }), f.cy('cul', 2, { minpop: 9 }), f.am(1, { minpop: 9 }), f.bch(1)],
    uu: 'dartcaster', ui: 'chinampa', cities: 'Tzaru,Teyocan,Greenmouth,Ixmar,Ten Drums,Heronlake,Cacaotan,Obsidian Quay,Yaxhal,Raincourt,Marigold,Quetzil,Lakeshore,Turtle Step,Feather Hill,Copal,Reedmarket,Sunladder' });
  nat('vorga', { name: 'Vorga Dominion', adj: 'Vorgan', leader: 'Rusk Dreyer', title: 'Marshal', c1: '#2b2d36', c2: '#ff6a5c', start: 'any', focus: ['prod', 'sci'], win: 'domination',
    guest: 'spear', ab: 'Standing Orders', at: 'Spears have a chair of their own at your table, on top of the others. Units learn 30% faster. Each Garrison gives +3 production, science and gold.', fx: [f.xp(30), f.dy('garrison', 'prod', 3), f.dy('garrison', 'sci', 3), f.dy('garrison', 'gold', 3)],
    lb: 'No Second Draft', lt: 'Units fight at +5 when attacking a city or its districts. Taking a city heals every unit within 5 tiles by 30.', lfx: [f.cb(5, { w: 'atkcity' }), f.flag('takeHeal')],
    uu: 'dreadlancer', ub: { base: 'barracks', name: 'Drill Hall', note: 'Costs half. +2 production and +1 pull on Marshals a turn.', half: 1, fx: [f.by('barracks', 'prod', 2), f.gp('gen', 1, { hasb: 'barracks' })] }, cities: 'Dreyerstadt,Vorga,Redoubt,Bastion Nine,Ironmark,Hardpoint,Musterfeld,Gate Six,Sabre Hill,Karst,Blackparade,Trenchford,Ordnung,Longmarch,Grenadier,Salient,Rearguard,Endline' });
  for (const k in N) { N[k].cities = N[k].cities.split(','); if (N[k].uu) D.unit[N[k].uu].uniq = k; if (N[k].ui) D.imp[N[k].ui].uniq = k; }

  // leader lines: greet, happy, angry, war, warned, peace, deal yes, deal no, beaten, calm
  D.lines = {
    orrin: ['Vane. I sail this coast. Now it seems you do too.', 'Good water between us. Let us keep it that way.', 'You are in my shipping lane.', 'Raise the storm flags. All of them.', 'I wondered which of us would do it first.', 'Enough. Call the boats in.', 'Done. Load it before the tide.', 'No. That would sink us both.', 'The sea was here before me. It will not notice.', 'The tide is slack today. Say what you came to say.'],
    kharsa: ['Sit. Drink. After that we can talk about price.', 'You pay on time. I value little more than that.', 'You were offered water and you spat in it.', 'Close the wells. Let them learn thirst.', 'Then no caravan will carry your name again.', 'War is bad arithmetic. We stop here.', 'A fair price. I almost feel guilty.', 'My camel laughed. My camel does not laugh.', 'The wells are yours. Be gentle with them.', 'The well is open. What brings you?'],
    veldmark: ['I am Toro. Fast horse you have there.', 'Ride with us any time.', 'I count your fences. There are too many.', 'We ride at first light. Try to keep up.', 'Ha! At last, some weather.', 'The horses are tired. So am I.', 'Good. My hand on it.', 'I would not trade a lame goat for that.', 'Let my horses go. They did nothing wrong.', 'My horse is saddled, so speak quickly.'],
    auldern: ['Kell. I build things. What do you do?', 'Your work is sound. I checked.', 'You cut corners. I can see it from here.', 'I have done the sums on you. They do not hold.', 'Poor planning on your part.', 'We both have repairs to make.', 'Agreed. I will put it in writing.', 'That does not carry its own weight.', 'It was built to last. I was not.', 'I have ten minutes before the next shift.'],
    merrowen: ['Step quietly. You are under old trees.', 'The wood is easy when you visit.', 'I hear axes. Are they yours?', 'You will not find the path out.', 'So be it. The trees have seen worse than you.', 'Let it grow over.', 'Yes. That is a kind trade.', 'No. Some things are not for carrying off.', 'Plant something where I fell.', 'The woods are quiet. I am listening.'],
    pyrrhan: ['Pell. Shift starts at five. What do you need?', 'You keep your furnaces hot. I respect that.', 'You are short on output and long on talk.', 'The board voted. It was not close.', 'Fine. We make shells as easily as rails.', 'Shut it down. We are losing money.', 'Signed. Freight is on you.', 'I have thrown out better offers with the slag.', 'Bank the fires. Someone will want them.', 'Is this business, or a visit?'],
    sethari: ['I was listening before you spoke.', 'There is peace in your voice.', 'You are very loud.', 'I had hoped for silence. This is another way to it.', 'You will tire. We will still be here.', 'Let us be quiet together again.', 'I accept, with thanks.', 'I would rather sit with nothing.', 'Hush now. It is only an ending.', 'You may speak.'],
    halcyra: ['Provost Quill. Do you have references?', 'Your methods are excellent. I have told people.', 'Your conclusions do not follow from your evidence.', 'I have reviewed your country and I recommend against it.', 'An aggressive hypothesis. Let us test it.', 'The experiment has run long enough.', 'Accepted, with minor revisions.', 'Rejected. See attached notes.', 'Keep the library open. Please.', 'I can spare you a page or two.'],
    tarnhold: ['Aldervane. You walked a long way to be cold.', 'You leave us be. Best neighbour there is.', 'You are standing on my snow.', 'Tonight the snow walks downhill, and we walk with it.', 'You will want warmer boots.', 'Go home. Shut the door behind you.', 'Aye. Fair.', 'No.', 'Leave the lamp lit. Someone may be out there.', 'Close the door behind you. It is cold.'],
    bellcourt: ['Premier Marchetti. How lovely. We have so much to discuss.', 'You are always welcome at my table.', 'I have asked the others about you. They had a great deal to say.', 'I tried every other sentence first.', 'You will find I have more friends than you have soldiers.', 'Let us say we both won, and go to dinner.', 'Splendid. My secretary will be in touch.', 'Oh, my dear. No.', 'I would like the minutes to show I objected.', 'The Assembly sits in an hour. What do you need?'],
    tzarun: ['Come, eat. Then tell me who you are.', 'Your children are fat and happy. So are mine.', 'You let your people go hungry. I saw it.', 'I have ten cities of sons and daughters. Count them.', 'You came to a full house with a torch.', 'Enough burying. Let us plant.', 'Good. Take a basket with you.', 'I would not feed that to the ducks.', 'Feed them. That is all I ask.', 'Sit. The council can wait a little.'],
    vorga: ['Dreyer. State your business.', 'Disciplined. I have few complaints.', 'Your border guards were asleep at noon.', 'You have until I finish this sentence.', 'Good. I had the orders drafted already.', 'Cease fire. We will not discuss why.', 'Approved.', 'Denied. Dismissed.', 'I made one mistake. You were it.', 'Report.']
  };

  AJ.wText = b => { const Y = { food: 'food', prod: 'production', gold: 'gold', sci: 'science', cul: 'culture', fai: 'faith' }; return Object.keys(b.y).map(k => '+' + b.y[k] + ' ' + Y[k]).concat(b.ho ? ['room for ' + b.ho + ' more'] : [], b.am ? ['+' + b.am + ' comfort'] : [], b.sl && b.sl.relic ? ['room for ' + b.sl.relic + ' relics'] : []).join(', '); };
  D.relIcons = ['sun', 'eye', 'wave', 'leaf', 'flame', 'star', 'hand', 'bell', 'wheel', 'moon', 'mount', 'knot'];
  D.relNames = ['The Lamp', 'Way of Salt', 'The Ninth Bell', 'Open Palm', 'The Green Vow', 'Ember Creed', 'The Listening', 'Star Ledger', 'The Turning', 'House of Tides', 'The Long Road', 'Order of Threads'];
  D.belCls = { pan: 'Folk', fol: 'Everyday', fou: 'First', enh: 'Reach', wor: 'House' };

  // ---- notable people ---- op codes are read by the engine (see AJ.gpUse)
  D.gpCls = { gen: 'Marshal', adm: 'Navigator', eng: 'Maker', mer: 'Financier', pro: 'Visionary', sci: 'Thinker', wri: 'Author', art: 'Painter', mus: 'Composer' };
  D.great = {}; let gi = 0;
  const gp = (cls, rows) => rows.trim().split('\n').forEach(r => { const a = r.split('|').map(s => s.trim()); const id = cls + (gi++); D.great[id] = { id, cls, era: +a[0], name: a[1], op: a[2], t: a[3], w: a[4] ? a[4].split(';').map(s => s.trim()) : null }; });
  gp('gen', `
1|Aldis Korr|promo:1|Every land unit within two tiles gains a promotion
1|Sefa Dun-Hal|unit:horseman:1|Brings a company of Riders
2|Berent of the Marsh|corps:1|Pairs a unit up on the spot, as a brigade
2|Yezna Harrow|slot:any|The Head of your table holds one more law
3|Ottoline Brack|loyal:25|+25 loyalty in every city
3|Cadoc Rime|perm2:xp:20|Your units learn 20% faster
4|Vikram Osei-Lund|army:1|Makes a unit a full division on the spot
5|Dame Petra Sholto|unit:tank:1|Brings a Landship
6|Ruan Calloway|perm2:heal:5|Your units heal 5 more a turn
7|Imre Halász-Webb|promo:1|Every land unit within two tiles gains a promotion`);
  gp('adm', `
1|Neris Tollan|unit:barge:1|Brings a Fire Barge
1|Old Pim Hatherley|gold:180|Gives 180 gold
2|Sunniva Drake|perm2:mvs:1|Your ships move 1 farther
3|Captain Bo Laurent|unit:frigate:1|Brings a Broadside Ship
3|Hana Westerly|trade:1|+1 trade route
4|Isidore Quayle|bldy:lighthouse:gold:3|Harbour Lights give +3 gold
5|Rear Admiral Fenn|unit:battleship:1|Brings a Big Gun Ship
6|Maren Oyelaran|army:1|Makes a ship a full squadron on the spot
7|Lucan Straits|unit:huntersub:1|Brings a Hunter Boat`);
  gp('eng', `
1|Tobiah Lintel|wonder:150|Adds 150 production to a wonder being built here
1|Ansa Merrit|bld:granary,monument,watermill|Finishes every early Town Square building here
2|Brother Hollis|wonder:280|Adds 280 production to a wonder being built here
2|Ysmay Carrow|perm:housing2|This city has room for three more people
3|Leopold Vance|bldy:workshop:cul:2|Workshops give +2 culture
3|Mina Threlkeld|bldy:workshop:prod:2|Workshops give +2 production
4|Josephine Rudge|bldy:factory:prod:3|Mill Works give +3 production
4|Harald Osk|wonder:600|Adds 600 production to a wonder being built here
5|Ngaio Bright|bldy:broadcast:cul:3|Radio Houses give +3 culture
5|Caspar Wright-Oduya|power:3|Every city gains clean power for one building
6|Tove Lindqvist|space:700|Adds 700 production to work in a Launch Yard here
7|Ada Marsh-Kovac|space:1100|Adds 1100 production to work in a Launch Yard here`);
  gp('mer', `
1|Zahir Tolliver|trade:1|+1 trade route
1|Pavla Quince|tiles:3|Claims nearby land for this city
2|Ruth Ambergris|gold:260|Gives 260 gold
2|Giordan Vey|suz:1|Gives an envoy to every free city you have met
3|Lady Ines Corbet|slot:any|The Head of your table holds one more law
3|Thackeray Boon|bldy:bazaar:gold:3|Covered Stalls give +3 gold
4|Oluchi Vandermeer|bldy:bank:gold:4|Counting Houses give +4 gold
4|Silas Hawk|each:gold:4:partners|4 gold a turn for each nation you trade with
5|Delphine Ashe|each:gold:3:friends|3 gold a turn for each friend and ally
5|Hugo Marchmain|gold:900|Gives 900 gold
6|Priya Lockhart|tourr:25|+25% tourism toward nations you trade with
7|Wendell Cho|gold:1800|Gives 1800 gold`);
  gp('pro', `
0|The Ferrywoman|relig|Founds a religion
0|Amon of the Reeds|relig|Founds a religion
0|Sister Calla|relig|Founds a religion
0|The Blind Potter|relig|Founds a religion
1|Tamsin Bright-Eye|relig|Founds a religion
1|Old Father Dace|relig|Founds a religion
1|The Weaver Oon|relig|Founds a religion`);
  gp('sci', `
1|Hestia Volk|boost:1:tech:1|Gives a spark for a Hearth, Road or Guild discovery
1|Iddo Rahn|each:sci:1:marks|1 science a turn for each landmark you have found
2|Marguerite Sorrel|boost:2:tech:2|Gives two sparks for discoveries around the Guild era
2|Ibn Tashir|bldy:college:sci:3|Lecture Halls give +3 science
3|Corwin Pike|sci:320|Gives 320 science
3|Emeline Drax|bldy:startower:sci:3|Star Towers give +3 science
4|Nikolai Farrow|boost:2:tech:4|Gives two sparks for discoveries around the Steam era
4|Beatrix Ong|sci:600|Gives 600 science
5|Augusta Whitlock|bldy:lab:sci:4|Research Halls give +4 science
5|Raj Penhaligon|tech:1|Gives a discovery you can study now
6|Selma Kjeldsen|boost:3:tech:6|Gives three sparks for discoveries around the Jet era
7|Theo Abara|space:1000|Adds 1000 production to work in a Launch Yard here`);
  gp('wri', `
1|Old Marrable|work:2|Two books|The Goat Who Would Be King;Songs for a Slow River
1|Sana of Kethe|work:2|Two books|What the Salt Said;Letters Never Sent
2|Alarice Dunmore|work:2|Two books|The Bridge at Harrow;A Year of Bad Weather
3|Piers Lackland|work:2|Two books|The Tempest Clerk;Eleven Polite Thieves
3|Mei-Lin Ostrander|work:2|Two books|Inventory of a Small House;The Tax Collector's Dream
4|Cordelia Finch|work:2|Two books|The Governess of Fog;Low Water
4|Emeka Strand|work:2|Two books|Nine Miles of Bad Road;The Pearl Ledger
5|Rosalind Achterberg|work:2|Two books|The Long Lunch;Nobody Phoned
6|Tomasz Bell|work:2|Two books|Static;The Man Who Sold the Moon Back
7|Yara Quillfeather|work:2|Two books|Terms and Conditions;A Field Guide to Silence`);
  gp('art', `
2|Fra Lucan|work:3|Three paintings|Saint with a Broken Oar;The Blue Ceiling;Portrait of a Cook
2|Aiko Verrault|work:3|Three paintings|Crane in Snow;Forty Boats;The Kitchen Garden
3|Bastian Holm|work:3|Three paintings|The Night Shift;Woman Reading a Map;Self Portrait, Annoyed
3|Seraphine Dour|work:3|Three paintings|Lemons;The Drowned Bell;The Winter Court
4|Claude-Marie Ives|work:3|Three paintings|Fog on the Slipway;Poppies, Again;The Railway Hotel
4|Wilhelmina Oake|work:3|Three paintings|The Quarrymen;Red Barn;Study of a Sleeping Cat
5|Dov Kessler|work:3|Three paintings|Triangle, Falling;Untitled No. 9;The Argument
6|Nkechi Lund|work:3|Three paintings|Television;Soup;Everyone I Know`);
  gp('mus', `
3|Anselm Brae|work:2|Two pieces of music|Mass for Low Voices;Canon in the Rain
4|Theodora Winge|work:2|Two pieces of music|The Sea Symphony;Nocturne for a Late Train
4|Lucjan Przybyl|work:2|Two pieces of music|Mazurka of the Two Brothers;The Miller's Waltz
5|Ruby Delacroix-Hart|work:2|Two pieces of music|Backroom Blues;Take the Slow Road
5|Ilse Nordgren|work:2|Two pieces of music|Suite for Nine Bells;Midwinter
6|Joaquim Reyes|work:2|Two pieces of music|Beach Radio;Three Chords and a Bill
7|DJ Halcyon|work:2|Two pieces of music|Lowlight;The Drop That Never Came`);
  // the last era keeps producing notable people, each dearer than the one before
  gp('gen', `
7|Imke Strandberg|promo:1|Every land unit within two tiles gains a promotion
7|Tariq Bellweather|army:1|Makes a unit a full division on the spot
7|Constance Yarrow|loyal:40|+40 loyalty in every city
7|Osric Vale|perm2:xp:20|Your units learn 20% faster
7|Paloma Reinholt|army:1|Makes a unit a full division on the spot
7|Dmitri Oakes|slot:any|The Head of your table holds one more law
7|Nadia Ferreira-Holt|promo:1|Every land unit within two tiles gains a promotion
7|Gwilym Sarr|army:1|Makes a unit a full division on the spot`);
  gp('adm', `
7|Leocadia Marsh|promo:1|Every ship within two tiles gains a promotion
7|Hamish Okonjo|army:1|Makes a ship a full squadron on the spot
7|Saoirse Van Dyke|trade:1|+1 trade route
7|Bruno Castellane|promo:1|Every ship within two tiles gains a promotion
7|Ingrid Paloheimo|army:1|Makes a ship a full squadron on the spot
7|Rafi Dunmore|trade:1|+1 trade route`);
  gp('eng', `
7|Milos Aldana|space:900|Adds 900 production to work in a Launch Yard here
7|Fenella Crowe|wonder:1300|Adds 1300 production to a wonder being built here
7|Kofi Lindgren|power:3|Every city gains clean power for one building
7|Agnes Thibault|space:900|Adds 900 production to work in a Launch Yard here
7|Jun Whitacre|wonder:1300|Adds 1300 production to a wonder being built here
7|Sabine Orlov|bldy:factory:prod:3|Mill Works give +3 production
7|Eamon Kruse|space:1200|Adds 1200 production to work in a Launch Yard here
7|Lakshmi Forde|power:3|Every city gains clean power for one building`);
  gp('mer', `
7|Caspian Moreau|trade:1|+1 trade route
7|Birgit Alonzo|gold:2200|Gives 2200 gold
7|Tendai Marsh|bldy:exchange:gold:6|Share Exchanges give +6 gold
7|Elspeth Kwon|suz:1|Gives an envoy to every free city you have met
7|Ludo Farrant|slot:any|The Head of your table holds one more law
7|Marisol Teague|gold:2700|Gives 2700 gold
7|Anders Pell|trade:1|+1 trade route
7|Zadie Holloway|tourr:25|+25% tourism toward nations you trade with`);
  gp('sci', `
7|Ottilie Brandt|sci:1300|Gives 1300 science
7|Kwame Ellery|bldy:college:sci:3|Lecture Halls give +3 science
7|Freya Santangelo|space:900|Adds 900 production to work in a Launch Yard here
7|Leopold Nakamura|sci:1600|Gives 1600 science
7|Oriel Vance|bldy:lab:sci:4|Research Halls give +4 science
7|Mateus Hargreave|space:1200|Adds 1200 production to work in a Launch Yard here
7|Signe Okafor|sci:1900|Gives 1900 science
7|Ravi Colborne|bldy:library:sci:3|Reading Rooms give +3 science`);
  gp('wri', `
7|Dilys Ambrose|work:2|Two books|The Second Weather;Minutes of the Last Meeting
7|Hector Ryland|work:2|Two books|A Short History of Doors;Leftovers
7|Amina Solberg|work:2|Two books|Unsent, Volume Two;The Ferry Timetable
7|Cormac Ueda|work:2|Two books|Return to Harrow;Everything but the Roof
7|Philippa Osei|work:2|Two books|The Understudy;Small Print
7|Gustav Merrin|work:2|Two books|Ninety Eight Percent Rain;The Lodger's Cat`);
  gp('art', `
7|Lin Abernathy|work:3|Three paintings|Car Park at Dusk;Hand, Phone, Hand;Blue Tarpaulin
7|Oskar Mbeki|work:3|Three paintings|Nine Hundred Bricks;The Waiting Room;Untitled No. 40
7|Clementine Roux|work:3|Three paintings|Laundry, North Side;Border Crossing;Mother at the Window
7|Teodor Finch|work:3|Three paintings|Satellite;Two Chairs;The Last Lighthouse
7|Hana Beaumont|work:3|Three paintings|Motorway Flowers;Portrait of the Night Bus;Ice, Melting
7|Isidro Lowe|work:3|Three paintings|The Allotment;Receipts;Study for a Bigger Study`);
  gp('mus', `
7|Marlowe Adeyemi|work:2|Two pieces of music|Ring Road;Four in the Morning
7|Sunniva Clay|work:2|Two pieces of music|Quartet for the Lift;Salt and Static
7|The Ostler Sisters|work:2|Two pieces of music|Gone to the Coast;Keep the Engine Running
7|Emil Castro|work:2|Two pieces of music|Overture, Unplugged;Slow Applause
7|Nayeli Brandt|work:2|Two pieces of music|Hometown Remix;Seven Eight
7|Old Tom Vickery|work:2|Two pieces of music|One More for the Road Crew;The Kettle Song`);

  // ---- free cities ---- a few envoys bring yields, more bring better ones, and the nation with the most leads the city
  D.envAt = [2, 4, 7]; D.leadAt = 4;
  D.csType = { sci: { n: 'Scholarly', y: 'sci', d: 'academy', c: '#3f7fc4' }, cul: { n: 'Artistic', y: 'cul', d: 'playhouse', c: '#a64fb2' }, fai: { n: 'Devout', y: 'fai', d: 'sanctuary', c: '#c9c9c0' }, gold: { n: 'Trading', y: 'gold', d: 'market', c: '#d8a91f' }, prod: { n: 'Working', y: 'prod', d: 'works', c: '#c0672a' }, mil: { n: 'Martial', y: 'prod', d: 'garrison', c: '#ad352f' } };
  D.cs = T('id name type text', `
amberwick|Amberwick|sci|Lecture Halls and Star Towers give +2 science
tolland|Tolland|sci|Reaching a new era gives a spark in it
quernstone|Quernstone|sci|Every Academy gives +2 production
esker|Esker|sci|Trade routes to other nations give +2 science
lissome|Lissome|cul|+2 culture for each wonder you own
piccolet|Piccolet|cul|Masterworks give +1 culture
vantry|Vantry|cul|Trade routes to other nations give +2 culture
hallowmere|Hallowmere|fai|Your cities press your religion 60% harder
sorrowgate|Sorrowgate|fai|Sends you a relic every 35 turns
yarrow|Yarrow|fai|+1 faith for each kind of fine goods you own, and +1 gold
cressida|Cressida Bay|gold|Your fine goods reach two more cities each
tarrakeen|Tarrakeen|gold|+1 trade route
obolus|Obolus|gold|Land costs half
sellick|Sellick|gold|+2 gold for each kind of fine goods you own
ferrous|Ferrous|prod|Cities with a plant give +5 production
brickfield|Brickfield|prod|+12% production toward districts
cog|Cog|prod|+1 production for each trade route you run
quarrelton|Quarrelton|prod|+12% production toward buildings
stannard|Stannard|mil|Your units learn 60% faster
varrow|Holt Varrow|mil|Upgrades cost 40% less gold
ravelin|Ravelin|mil|+4 strength in your own land
moor|Carrow Moor|mil|Your units heal 10 more a turn`);
  D.csSuz = {
    amberwick: [f.by('college', 'sci', 2), f.by('startower', 'sci', 2)], tolland: [f.flag('eraSpark')], quernstone: [f.dy('academy', 'prod', 2)], esker: [f.tr('intl', 'sci', 2)], lissome: [f.cy('cul', 2, { per: 'wonder' })], piccolet: [f.gw('any', 'cul', 1)], vantry: [f.tr('intl', 'cul', 2)],
    hallowmere: [f.sprd(60)], sorrowgate: [f.flag('relicTick')], yarrow: [f.flag('luxFaith')], cressida: [f.flag('luxReach')], tarrakeen: [f.tc(1)], obolus: [f.flag('tilehalf')], sellick: [f.flag('luxGold')], ferrous: [f.flag('plant5')], brickfield: [f.pp('dist', 12)],
    cog: [f.flag('cog')], quarrelton: [f.pp('building', 12)], stannard: [f.xp(60)], varrow: [f.upg(-40)], ravelin: [f.cb(4, { w: 'home' })], moor: [f.heal(10)]
  };

  D.ageN = { normal: 'even', golden: 'bright', dark: 'lean' };

  // ---- world council rulings ---- each has two outcomes and a target
  // ---- game set-up ----
  D.sizes = { tiny: { n: 'Small', W: 40, H: 26, civs: 4, cs: 5, rel: 3 }, small: { n: 'Medium', W: 52, H: 34, civs: 6, cs: 8, rel: 4 }, std: { n: 'Large', W: 64, H: 42, civs: 8, cs: 12, rel: 5 }, large: { n: 'Huge', W: 80, H: 52, civs: 10, cs: 16, rel: 6 } };
  D.speeds = { quick: { n: 'Quick', m: 0.45, turns: 160 }, std: { n: 'Standard', m: 0.7, turns: 260 }, epic: { n: 'Long', m: 1, turns: 380 }, mara: { n: 'Marathon', m: 1.6, turns: 600 } };
  D.mapTypes = { continents: 'Continents', pangaea: 'One land', islands: 'Islands', shuffle: 'Surprise' };
  // difficulty: AI yield bonus percent, AI combat, AI start extras, barbarian strength, player bonus vs barbarians
  D.diffs = [
    { n: 'Deckhand', y: -15, pf: 0, cs: -2, su: 0, xp: 40, bb: 12 },
    { n: 'Surveyor', y: 0, pf: 0, cs: 0, su: 0, xp: 20, bb: 8 },
    { n: 'Navigator', y: 5, pf: 12, cs: 0, su: 1, xp: 0, bb: 5 },
    { n: 'Captain', y: 11, pf: 26, cs: 1, su: 2, xp: 0, bb: 3 },
    { n: 'Commodore', y: 20, pf: 50, cs: 2, su: 3, st: 1, bo: 1, xp: 0, bb: 0 },
    { n: 'Admiral', y: 32, pf: 80, cs: 3, su: 4, st: 1, bu: 1, bo: 4, xp: 0, bb: 0 }
  ];
})(globalThis.AJ = globalThis.AJ || {});
