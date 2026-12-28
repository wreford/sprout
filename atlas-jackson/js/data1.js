// Atlas Jackson data, part 1: land, goods, improvements, eras, discoveries and ideas.
(function (AJ) {
  'use strict';
  const D = AJ.D = AJ.D || {};
  // table helper: rows of "a|b|c" with typed columns
  const T = AJ.T = function (cols, text) {
    const C = cols.split(' '), out = {};
    text.trim().split('\n').forEach((ln, i) => {
      const f = ln.split('|').map(s => s.trim()), o = { ix: i };
      C.forEach((c, j) => {
        let v = f[j]; const num = c.endsWith('#'), list = c.endsWith('*'), key = c.replace(/[#*]$/, '');
        if (v === undefined || v === '') { o[key] = num ? 0 : list ? [] : null; return; }
        o[key] = num ? +v : list ? v.split(',').map(s => s.trim()) : v;
      });
      out[o.id] = o;
    });
    return out;
  };
  const Y = AJ.Y = function (s) { // "2f1p" => {food:2,prod:1}
    const M = { f: 'food', p: 'prod', g: 'gold', s: 'sci', c: 'cul', r: 'fai' }, o = {};
    (s || '').replace(/(-?[\d.]+)([fpgscr])/g, (m, n, k) => { o[M[k]] = +n; }); return o;
  };
  const yl = t => { for (const k in t) t[k].y = Y(t[k].ys); return t; };

  // ---- effect builders. Every rule bonus in the game is one of these; the engine reads k. ----
  const fx = AJ.fx = {};
  const mk = (k, names) => { fx[k] = (...a) => { const o = { k }; names.forEach((n, i) => { if (a[i] !== undefined && typeof a[i] !== 'object') o[n] = a[i]; }); const l = a[a.length - 1]; if (l && typeof l === 'object') Object.assign(o, l); return o; }; };
  mk('cy', ['y', 'n']);        // flat yield per city
  mk('cp', ['y', 'n']);        // percent yield per city
  mk('by', ['b', 'y', 'n']);   // yield on a building
  mk('dy', ['d', 'y', 'n']);   // yield on a district
  mk('da', ['d', 'n']);        // percent on district adjacency
  mk('ty', ['m', 'y', 'n']);   // yield on matching worked tiles
  mk('tr', ['w', 'y', 'n']);   // trade route yield (w: dom, intl, any)
  mk('tc', ['n']);             // trade route capacity
  mk('pp', ['c', 'n']);        // percent production toward a kind of thing
  mk('cb', ['n']);             // combat strength
  mk('mv', ['n']);             // movement
  mk('am', ['n']);             // comfort per city
  mk('ho', ['n']);             // room per city
  mk('gp', ['g', 'n']);        // great person points per turn
  mk('gpp', ['g', 'n']);       // percent great person points
  mk('bc', ['cur', 'n']);      // percent purchase cost
  mk('mt', ['n']);             // unit upkeep change
  mk('xp', ['n']);             // percent experience
  mk('heal', ['n']);           // extra healing
  mk('lo', ['n']);             // loyalty per turn
  mk('ww', ['n']);             // percent war weariness
  mk('bch', ['n']);            // builder charges
  mk('gr', ['n']);             // percent growth
  mk('fav', ['n']);            // goodwill per turn
  mk('inf', ['n']);            // influence per turn (toward envoys)
  mk('tour', ['n']);           // percent tourism
  mk('boost', ['n']);          // extra percent from sparks
  mk('strat', ['n']);          // extra strategic per source per turn
  mk('bord', ['n']);           // percent border growth
  mk('slot', ['s', 'n']);      // law slots
  mk('flag', ['f']);           // named special rule
  mk('gold', ['n']);           // empire gold per turn
  mk('spy', ['n']);            // spy capacity
  mk('gw', ['w', 'y', 'n']);   // yield per great work
  mk('sprd', ['n']);           // percent religious pressure
  mk('rcs', ['n']);            // religious strength
  mk('es', ['n']);             // percent renown gains
  mk('upg', ['n']);            // percent upgrade cost
  mk('vis', ['n']);            // sight

  D.eras = ['Hearth', 'Road', 'Guild', 'Sail', 'Steam', 'Wire', 'Jet', 'Orbit'];

  // Every person eats three food a turn, so open meadow feeds one and a farm feeds more. Hills trade food for production.
  D.EAT = 3; D.hill = Y('-1f2p');
  D.terrain = yl(T('id name ys mv# def# col', `
grass|Meadow|3f|1|0|#8fb35a
plains|Steppe|2f1p|1|0|#c9b862
desert|Desert|1g|1|0|#e6cf93
tundra|Tundra|2f|1|0|#a9ab95
snow|Ice Field||1|0|#eef1f0
coast|Coast|2f1g|1|0|#7cc4cf
ocean|Deep Sea|2f|1|0|#3f8fae
lake|Lake|3f1g|1|0|#8fd0d6`));

  D.feature = yl(T('id name ys mv# def# clear chop note', `
forest|Forest|-1f2p|1|5|flint|34p|Slows movement, +5 defence
jungle|Rainforest|1f1s|1|4|smelt|16f14p|Slows movement, +4 defence
marsh|Marsh|2f|1|-4|canals|30f|Slows movement, -4 defence
flood|Floodplain|1f1p|0|-3|||Rich river soil. The river can flood
oasis|Oasis|4f2g|0|0|||Fresh water in the desert
reef|Reef|1f1c|0|2|||Shelter for a Harbour next door
ice|Sea Ice||9|0|||Impassable
vent|Hot Springs|2s|0|0|||Heat under the ground. A good place for a Deep Heat Plant`));

  // cls: b staple, l fine good, s material.  on: where it appears
  D.res = yl(T('id name cls ys imp tech on', `
barley|Barley|b|1f1g|farm||plains,flood,desertflood
rice|Rice|b|2f|farm||grass,marsh
beans|Beans|b|1f1p|farm||grass,flood
oxen|Oxen|b|2p|pasture||grass
goats|Goats|b|1f1g|pasture||hills
stone|Building Stone|b|2p|quarry||grass,hills
clay|Potter's Clay|b|1p1c|quarry||hills,deserthills,plains
elk|Elk|b|2f|camp||tundra,forest
figs|Figs|b|1f1c|plantation||jungle
herring|Herring|b|2f|boats||coast
crabs|Crabs|b|1f2g|boats||coast
almonds|Almonds|l|1f2g|plantation||grass,plains
vanilla|Vanilla|l|1c2g|plantation||jungle
coffee|Coffee|l|1c1s|plantation||grass,jungle
flax|Flax|l|1p2g|plantation||grass,plains
indigo|Indigo|l|2c|plantation||jungle,forest
opal|Opal|l|5g|mine||hills,junglehills
furs|Furs|l|1p2g|camp||tundra,forest
lavender|Lavender|l|1r2g|plantation||desert,plains
honey|Honey|l|2f1g|camp||plains,desert,jungle
jasper|Jasper|l|1c1p|quarry||grass,plains,tundra
alabaster|Alabaster|l|2c|quarry||grass,plains,hills
lapis|Lapis|l|1s1c|mine||plains,hills
pearls|Pearls|l|1r3g|boats||coast
salt|Salt|l|2f1g|mine||plains,desert,tundra
silk|Silk|l|1c3g|plantation||forest
tin|Tin|l|2p1g|mine||tundra,deserthills,hills
saffron|Saffron|l|1r1c|plantation||jungle,plains
hops|Hops|l|1f1p1g|plantation||flood,marsh
tea|Tea|l|2s|plantation||hills
amber|Amber|l|2r|mine||grass,jungle,forest
morels|Morels|l|2f1c|camp||jungle,forest,marsh
ambergris|Ambergris|l|4g|boats||coast
cider|Cider Apples|l|2f1c|plantation||grass,plains,forest
horses|Horses|s|2p|pasture|herding|grass,plains
iron|Iron|s|2p|mine|smelt|hills
sulphur|Sulphur|s|1p1s|mine|furnace|grass,plains,desert,tundra
coal|Coal|s|3p|mine|survey|hills,grass,plains
oil|Oil|s|4p|well|gauges|desert,tundra,snow,marsh,coast
titanium|Titanium|s|2s1p|mine|jets|desert,plains
lithium|Lithium|s|3p1s|mine|logic|desert,grass,plains,tundra,snow,hills`));

  // improvements
  D.imp = yl(T('id name ys tech pl note', `
farm|Farm|2f||2f|On flat meadow, steppe and floodplain
mine|Mine|2p|flint|2p|On hills or over ore
quarry|Quarry|1p1g|stone|1p|Over stone, clay, jasper or alabaster
pasture|Paddock|1f1p|herding|1p|Over herds
camp|Trapline|2g|snares|1g|Over game, furs, honey and morels
plantation|Orchard|1f1g|canals|2g|Over crops that sell
boats|Fishery|2f|reed|2f|On sea goods
well|Derrick|3p|spirit|3p|Over oil, on land or offshore
mill|Sawmill|2p|cranes|2p|In forest. +1 production beside a river
fort|Redoubt||angled||Holds units: +6 defence, and troops dig in at once
road|Road||trails||Traders lay roads too. Moving along one is cheaper
boardwalk|Boardwalk||c:weekend||Flat shore. 1 gold and 1 tourism for each water tile it touches, and 2 of each for a district
turbine|Wind Towers|1p1s|c:rivers|1p|On hills. Clean power for the city
solar|Sun Field|2p1g|weave|1p|On flat open land. Clean power for the city
cistern|Cistern|2f1r|||Kharsa only. Desert. +2 gold beside a Market or an oasis
spoil|Spoil Garden|2f|||Auldern only. Beside a mine or quarry. +1 food for each one beside it, and +1 culture beside two
lodge|Warden's Lodge|1f1c|||Merrowen only. In forest or rainforest. +1 food and science for every two woods tiles beside it
smokehouse|Smokehouse|3f1p|||Tarnhold only. Tundra or ice field. +2 gold for each sea good or game beside it
chinampa|Raft Garden|3f|||Tzarun only. Lake, coast or marsh beside land. +1 food for each district beside it`));
  D.impUp = { // improvement: [unlock, yields, special]
    farm: [['canals', '', 'water'], ['nitrogen', '2f'], ['gardens', '1f1p']],
    mine: [['furnace', '1p'], ['rail', '1p'], ['heat', '2p']],
    quarry: [['cranes', '1p'], ['grand', '1c1g'], ['polymers', '2p']],
    pasture: [['saddle', '1p'], ['nitrogen', '1f1g']],
    camp: [['high', '1f'], ['monopoly', '1g'], ['parks', '1c']],
    plantation: [['fairs', '1g'], ['nitrogen', '1f'], ['box', '1g']],
    boats: [['charts', '1g'], ['ironh', '1p'], ['box', '1f1g']],
    well: [['polymers', '2p']],
    mill: [['gauges', '1p'], ['rivers', '1c1s']],
    cistern: [['stone', '1f'], ['ledgers', '2g'], ['water', '1f1r']],
    spoil: [['canals', '1f'], ['cranes', '1p'], ['nitrogen', '1f1p']],
    lodge: [['scholars', '1c'], ['lenses', '1s'], ['parks', '2c']],
    smokehouse: [['charters', '1f'], ['rail', '1p1g'], ['weekend', '1c']],
    chinampa: [['charters', '1f'], ['ledgers', '2g'], ['vacc', '2f']]
  };

  // ---------- discoveries ----------
  // Eight to an era. The cost comes from how deep a discovery sits in the tree, so no two eras are priced by hand.
  // goal: a thing to do that gives a spark; test kind:arg:n is read by AJ.boostN
  D.tech = T('id name era# req* row# btext bcond log', `
reed|Reed Boats|0||0|Own three water tiles|own:water:3|Bundles of grass, tied tight. It floats. Nobody is more surprised than us.
clay|Fired Clay|0||2|Own two river tiles|own:river:2|A bowl that holds water. Then a jar that holds winter.
herding|Herding|0||4|Chart 70 tiles of land|chart::70|The goats decided to stay. We took the credit.
flint|Flint Working|0||6|Stand two units on hills|stand:hills:2|Hit it here, not there. Mind your thumb.
sky|Sky Watching|0|reed|1|Have 15 faith in store|stock:fai:15|Same lights every night, in the same order. That turns out to be useful.
tally|Tally Sticks|0|clay|3|Have 60 gold in store|stock:gold:60|One notch, one sheep. No arguing with a notch.
trails|Trail Marks|0|flint|7|Send a unit eight tiles from home|far::8|Two stones and a stick. It means: this way, and mind the bog.
snares|Snares and Bows|0|herding,flint|5|Own four forest or rainforest tiles|own:woods:4|Farther away is safer. The deer agree.
ribs|Ribbed Hulls|1|reed,sky|0|Chart 60 tiles of sea|sea::60|Build the bones first, then argue about the sail.
canals|Ditches and Canals|1|clay|2|Found a city on a river|cityat:river:1|Water goes where you cut the ditch.
coin|Weights and Coin|1|tally|3|Buy something with gold|c:bought:1|Lighter than a cow.
axle|Axle and Wheel|1|herding,trails|5|Own four road tiles|own:road:4|It was a table first. Then it got away from us.
smelt|Smelting|1|flint|6|Own six hill tiles|own:hills:6|Hotter. Hotter than that.
stars|Star Steering|1|sky,ribs|1|Chart a fifth of the world|pct::20|North holds still. Everything else is arithmetic.
saddle|Saddle and Bit|1|axle|4|Beat an enemy on open ground|c:openkill:1|The view is better from up here.
stone|Dressed Stone|1|smelt|7|Have a city run out of room|full::1|Every block is falling. That is what holds it up.
geometry|Geometry|2|canals,stars|1|Place a district worth +4|adj::4|The answer was the same twice, so we kept it.
pattern|Pattern Books|2|coin|3|Own three kinds of fine goods|lux::3|Make it once with care. After that, make it from the drawing.
high|High Saddles|2|saddle|4|Have a unit with two promotions|vet:2:1|A place to put your feet changes the argument.
furnace|Blast Furnace|2|smelt|6|Have 25 iron in store|stock:iron:25|It eats a forest a week and never says thank you.
cranes|Cranes and Pulleys|2|stone|7|Have four buildings in one city|blds::4|One man, six wheels, one very large rock.
halls|Lecture Halls|2|geometry,pattern|2|Make 15 science a turn|ynat:sci:15|A room full of people who disagree on purpose.
trigger|Trigger Locks|2|furnace,pattern|5|Beat an enemy from high ground|c:hillkill:1|A small wheel holds back a big spring.
timber|Siege Timber|2|cranes|7|Lose a unit in battle|c:lost:1|Take the forest to the wall, then take the wall.
charts|Sea Charts|3|halls,stars|0|Have two coastal cities of size 6|port:6:2|The blank parts of the chart are the best parts.
type|Set Type|3|halls|2|Hold three masterworks|works::3|Now everyone can be wrong at the same time.
ledgers|Double Ledgers|3|halls,pattern|3|Have 300 gold in store|stock:gold:300|Everything written twice. The second time is where you find it.
powder|Black Powder|3|trigger|6|Have troops in four cities|garr::4|Loud, foul, and here to stay.
docks|Dry Docks|3|charts|0|Own three kinds of ship|shipk::3|Let the sea out. Fix the ship. Let the sea back in.
lenses|Ground Lenses|3|type|2|Make 25 science in one city|ycity:sci:25|There are things in the water. They have legs.
decks|Gun Decks|3|charts,powder|4|Win a battle at sea|c:seakill:1|Twenty on this side. Twenty on that side. Hold on to something.
angled|Angled Walls|3|powder,timber|7|Have walls in three cities|bld:walls1:3|A wall that points back at you.
boilers|Boilers|4|docks,ledgers|3|Make 30 production in one city|ycity:prod:30|Boil water. Stand back.
water|Clean Water|4|lenses|2|Have three cities out of room|full::3|The most useful tunnel in the city is the one nobody visits.
survey|Land Survey|4|lenses,decks|5|Own 60 tiles of land|land::60|We walked all of it with a chain. The chain got longer in summer.
rifled|Rifled Barrels|4|angled|7|Hold six promotions in all|promos::6|Put a twist in it.
ironh|Iron Hulls|4|boilers,decks|0|Have 20 coal in store|stock:coal:20|It should not float. We checked twice.
gas|Town Gas|4|water,boilers|1|Have eight buildings in one city|blds::8|The lamps came on and nobody went to bed.
shares|Share Companies|4|boilers|3|Make 50 gold a turn|ynat:gold:50|A thousand owners, none of them holding a shovel.
rail|Railways|4|boilers,survey|5|Own 20 road tiles|own:road:20|The hill was in the way, so now there is a hole in it.
dynamo|Dynamos|5|gas|1|Make 90 science a turn|ynat:sci:90|Spin a magnet. Do not touch the ends.
nitrogen|Fixed Nitrogen|5|gas,shares|2|Reach 60 people in all|people::60|Bread out of the air. It is as strange as it sounds.
gauges|Standard Gauges|5|shares,rail|4|Have three cities making 25 production|ycn:prod25:3|Every bolt fits every hole. Finally.
alloy|Alloy Steel|5|rail,rifled|6|Improve four sources of materials|strat::4|Iron, a little of this, and a lot of nerve.
wires|Long Wires|5|dynamo,ironh|0|Trade with three nations at once|rnat::3|A voice with no one under it.
vacc|Vaccines|5|nitrogen|2|Nurse a badly hurt unit back to full health|c:nursed:1|One small scratch, and then nothing happens. That is the point.
spirit|Motor Spirit|5|gauges,alloy|5|Own an improved source of oil|impres:oil:1|Small explosions, one after another, going somewhere.
flight|Powered Flight|5|gauges|3|Have three cities built on hills|cityat:hills:3|Twelve seconds. Then longer.
jets|Jet Turbines|6|flight,spirit|4|Have two Airfields|dist:airfield:2|Faster than its own noise.
polymers|Polymers|6|vacc,spirit|2|Own seven kinds of fine goods|lux::7|It will outlast all of us.
logic|Logic Machines|6|wires|1|Know 28 ideas|known:c:28|Very fast, very literal.
echo|Echo Ranging|6|wires,flight|0|Own five ships|ships::5|Shout into the dark. Count until it answers.
heat|Deep Heat|6|spirit,alloy|6|Have three cities on power|pow::3|We drilled until the drill came up warm.
boosters|Boosters|6|jets|4|Make 220 science a turn|ynat:sci:220|Point it up. That part matters.
rotor|Rotor Lift|6|jets,heat|5|Own 100 tiles of land|land::100|It beats the air until the air gives up.
box|Box Freight|6|polymers,logic|2|Run four routes between your own cities|rhome::4|One steel box. Every port rebuilt to fit it.
orbits|Stable Orbits|7|boosters,echo|3|Chart nine tenths of the world|pct::90|It is falling. It just keeps missing.
learn|Learning Machines|7|logic,box|1|Have three cities making 45 science|ycn:sci45:3|We showed it a million cats. It found the million and first.
weave|Carbon Weave|7|box,rotor|4|Have 40 titanium in store|stock:titanium:40|Lighter. Stronger. Oddly shiny.
tide|Tide Power|7|echo,heat|0|Own 30 water tiles|own:water:30|Twice a day, for ever, for nothing.
guided|Guided Flight|7|rotor,boosters|6|Keep six aircraft|air::6|It knows where it is. It has opinions about where you are.
ion|Ion Drive|7|orbits,weave|4|Hold two orbits at once|sats::2|A push as gentle as a sheet of paper. It never stops pushing.
gardens|Closed Gardens|7|orbits,learn|2|Own 14 forest or rainforest tiles|own:woods:14|Nothing in, nothing out, and the beans are doing fine.
farmap|Far Map|7|ion,gardens|3|Launch a probe|proj:probe1:1|There is another chart past the edge of this one.`);

  // ---------- ideas ----------
  // Six to an era. give: t a steward title, e1 or e2 envoys, s one more spy
  D.civic = T('id name era# req* row# give btext bcond log', `
fireside|Fireside Law|0||2||||We agreed on some things and carved them where it hurt to change them.
barter|Barter|0||4||Own a kind of fine goods|lux::1|They had salt. We had stories.
watch|Night Watch|0|fireside|0||Keep two units inside your land|home::2|Two sleep, one stays up.
spirits|House Spirits|0|fireside|3||Open a survey cache|c:cache:1|Something is out there. We left it some soup.
shared|Shared Labour|0|fireside,barter|2|t|Have two Work Gangs at once|unit:builder:2|Many people, one large rock.
songs|Songlines|0|barter|5|e1|Chart 120 tiles of land|chart::120|Sing it right and you cannot get lost.
rule|Who Rules|1|shared|2|t|Have three cities|cities::3|Who decides who decides?
bounds|Boundary Stones|1|watch,shared|0||Own 25 tiles of land|land::25|Bigger than a day's walk now, so we marked the corners.
feast|Feast Days|1|spirits,songs|5||Have a cheerful city|happy::1|Nobody works. Nobody rests either.
archives|Archives|1|rule,bounds|1|t|Know ten discoveries|known:t:10|Filed under F, for filing.
stage|Open Stage|1|rule,feast|3||Make 6 culture in one city|ycity:cul:6|They cried. We charged them for it.
creeds|Creeds|1|feast|5|e1|Have 80 faith in store|stock:fai:80|Good questions, long answers.
oath|Oath Bonds|2|bounds,archives|1|t|Have troops in three cities|garr::3|I hold your land. You hold my gate.
charters|Borough Rights|2|archives,stage|3|t|Have a city with three districts|dcity::3|A town with a seal does not take its hat off.
crowned|Crowned and Blessed|2|creeds|5||Have three cities of one faith|onefaith::3|The crown came from above. We checked with the crown.
swords|Hired Swords|2|oath|0||Win four battles|c:kills:4|Loyal until Thursday.
fairs|Great Fairs|2|charters,oath|2|e1|Own five kinds of fine goods|lux::5|Something for everyone, nothing at the marked price.
scholars|Wandering Scholars|2|charters,crowned|4|t|Have three people at work in districts|crew::3|Owns two books and one coat. Has read the coat.
voyages|Long Voyages|3|swords,fairs|1|t|Have a city on another landmass|farcity::1|Past the last buoy.
portraits|Portraits|3|fairs,scholars|3||Hold two kinds of masterwork|workk::2|People, it turns out, are interesting to look at.
dissent|Dissent|3|scholars|5||Have two faiths in one city|twofaith::1|A list of complaints, neatly numbered.
monopoly|Royal Monopolies|3|voyages|0|e1|Buy three tiles of land|c:land:3|Only one man may sell you salt. He is my cousin.
embassies|Resident Embassies|3|voyages,portraits|2|t,s|Lead two free cities|suz::2|Say the pleasant thing first.
coffee|Coffee Houses|3|portraits,dissent|4|t|Make a deal with another nation|c:deal:1|Dare to look it up. Then argue until closing.
timetables|Timetables|4|monopoly,embassies|1|t|Run three routes between your own cities|rhome::3|It leaves at nine. Not when you are ready. At nine.
flags|Flags and Anthems|4|embassies,coffee|3||Be at war for ten turns|warlong::10|A flag, a song, and a sore feeling.
parks|Public Parks|4|coffee|5||Own eight forest or rainforest tiles|own:woods:8|We drew a line and built nothing past it.
callup|Call-Up|4|timetables,flags|0|s|Have ten units in good health|fit::10|Every train goes one way.
strikes|Strikes|4|timetables,flags|2|t|Have an unhappy city|unhappy::1|They put the tools down. It got very quiet.
grand|Grand Stages|4|flags,parks|4|e2|Make 45 culture a turn|ynat:cul:45|Four hours. Someone sings while dying for two of them.
ballots|Ballots|5|strikes,grand|3|t|Have ten buildings in one city|blds::10|Count everyone.
headlines|Headlines|5|grand|5|t|Meet every living nation|metall::1|One story, a million kitchens.
iron|Iron Order|5|callup,strikes|0|s|Take a city by force|c:taken:1|One voice, very loud.
planned|Planned Work|5|ballots,iron|1||Have three cities making 40 production|ycn:prod40:3|Three plans for everyone else's life.
credit|Easy Credit|5|ballots|3|e1|Make 110 gold a turn|ynat:gold:110|A number went up and everyone clapped.
weekend|The Weekend|5|ballots,headlines|5||Have four cheerful cities|happy::4|Two days. It took a hundred years to get them.
tv|Televised Everything|6|weekend|5|e2|Own wonders from three eras|wera::3|Eleven people chase one ball. Sixty million opinions.
listening|Listening Posts|6|planned|0|s|Have a spy abroad|spyout::1|Nobody moved for forty years. Everybody listened.
exchange|Exchange Students|6|credit,weekend|3|t|Have two friends or allies|friends::2|We sent them a cellist. They sent us a drummer.
airlift|Airlift|6|listening|1||Have a city 16 tiles from your capital|reach::16|Anywhere by breakfast.
moonshot|Moonshot|6|listening,exchange|2||Know 44 discoveries|known:t:44|We chose to go because it was in the way.
rivers|Clean Rivers|6|exchange,tv|4|e1|Own ten river tiles|own:river:10|The fish came back before the forms were finished.
feeds|Endless Feeds|7|tv,rivers|5|e2|Draw visitors from two nations|visitors::2|Everyone is talking. Somebody is listening.
platforms|Platforms|7|airlift,moonshot|1|s|Run nine trade routes|routes::9|The country has quarterly targets.
commons|Orbital Commons|7|moonshot,rivers|3|t|Hold an orbit|sats::1|Nobody owns it. Please take your rubbish home.
open|Open Ballot|7|feeds,commons|5|t|Lead three free cities|suz::3|Vote on everything. Twice on Tuesdays.
model|The Model Decides|7|platforms,commons|2||Make 450 science a turn|ynat:sci:450|The chart decides. The chart is very good.
one|One Weather|7|commons|4|e2|Have three cities on clean power|clean::3|Measured it. It is warmer. We are doing something about it.`);

  // columns come from the longest path to each node, kept inside its era; the price comes from the column
  D.price = { t: x => 36 + 20 * x + 12.5 * x * x, c: x => 30 + 17 * x + 11 * x * x };
  for (const [S, pf] of [[D.tech, D.price.t], [D.civic, D.price.c]]) {
    let base = 0; const N = D.eras.length;
    for (let e = 0; e < N; e++) {
      const ids = Object.keys(S).filter(i => S[i].era === e); if (!ids.length) continue;
      const loc = {}; const ld = id => { if (loc[id] !== undefined) return loc[id]; let m = 0; for (const r of S[id].req) { if (!S[r]) throw new Error('bad req ' + id + ' ' + r); if (S[r].era === e) m = Math.max(m, ld(r) + 1); } return (loc[id] = m); };
      let mx = 0; ids.forEach(i => { mx = Math.max(mx, ld(i)); });
      ids.forEach(i => { S[i].col = base + loc[i]; }); base += mx + 1;
    }
    for (const id in S) { const n = S[id]; n.cost = Math.round(pf(n.col) / 5) * 5; if (n.bcond) { const p = n.bcond.split(':'); n.boost = { t: n.btext, k: p[0], a: p[1], n: +p[2] || 1 }; } n.leads = []; }
    for (const id in S) for (const r of S[id].req) S[r].leads.push(id);
  }
  // rules that open with a discovery or an idea, named by what they allow
  D.K = { embassy: 'barter', spy: 'embassies', orbit: 'orbits', boatWork: 'reed', embark: 'ribs', ocean: 'charts', fastSea: 'ironh', drain: 'canals', hillFarm: 'survey', redoubt: 'angled', borders: 'bounds', trade: 'barter', flank: 'watch', corps: 'flags', army: 'callup', press: 'type', ledger: 'ledgers', shares: 'shares', digs: 'survey', woods: 'parks', oldwalls: 'parks', outings: 'weekend', tv: 'tv', feeds: 'feeds', clean: 'one', market: 'monopoly', ally: 'embassies', offshore: 'polymers', lab: 'logic', big: 'powder' };
  AJ.kn = (p, k) => { const id = D.K[k]; return !!(p.techs[id] || p.civics[id]); };

  D.nwonder = yl(T('id name ys on note give', `
kettle|The Kettle|1f2s|land|A boiling blue spring. Tiles beside it gain science|2s
broadback|Old Broadback||land|A red table of rock. Tiles beside it gain culture and gold|1c1g
glasswater|Glasswater|3f1c|land|A lake you can see the bottom of. Tiles beside it gain food and faith|1f1r
thornspire|Thornspire||land|One needle of stone. Tiles beside it gain production and faith|1p1r
sleeper|The Sleeper||land|A volcano nobody has seen wake. Tiles beside it gain production and science|2p1s
saltmirror|Saltmirror|2g|land|Flat white salt to the horizon. Tiles beside it gain faith and gold|1r1g
bluehole|The Bluehole|2f2s|sea|A round shaft in the reef. Tiles beside it gain food and science|1f1s
organ|The Organ|2c|land|Stone pipes that hum in the wind. Tiles beside it gain culture|2c
cinder|Cinder Arch||land|A black arch over nothing. Tiles beside it gain gold and faith|1g1r
jackrest|Jackson's Rest|1f1c|land|A low hill shaped like a sleeping cat. Tiles beside it gain food, and their city gets 1 comfort|1f1c`));
  for (const k in D.nwonder) D.nwonder[k].give = Y(D.nwonder[k].give);
})(globalThis.AJ = globalThis.AJ || {});
