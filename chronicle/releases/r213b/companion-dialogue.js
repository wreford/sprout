// Data only. What Atlas’s companions say, for pickLine in dialogue-lines.js.
// A group is [id, person, event, prerequisites, {name: text}, source]. A line’s id is the
// group’s id and its name, and never changes. The person is the world they came from. All the
// prerequisites must be so for any line of the group to show; they are the FACTS in
// dialogue-lines.js. The event is one of the game’s own words. Every line names the public-domain
// book or historical background behind it: the person’s own, unless the group gives another. The wording is always ours.
export const SOURCES=Object.freeze({
 eloi:{title:'The Time Machine',by:'H. G. Wells',year:1895,url:'https://www.gutenberg.org/ebooks/35'},
 plateau:{title:'The Lost World',by:'Arthur Conan Doyle',year:1912,url:'https://www.gutenberg.org/ebooks/139'},
 barsoom:{title:'A Princess of Mars',by:'Edgar Rice Burroughs',year:1912,url:'https://www.gutenberg.org/ebooks/62'},
 roc:{title:'The Arabian Nights',by:'Sindbad’s voyages',year:null,url:'https://www.gutenberg.org/ebooks/19860'},
 sampo:{title:'The Kalevala',by:'collected by Elias Lönnrot',year:1849,url:'https://www.gutenberg.org/ebooks/5186'},
 vineta:{title:'The Wonderful Adventures of Nils',by:'Selma Lagerlöf',year:1906,url:'https://www.gutenberg.org/ebooks/10935'},
 redoubt:{title:'The Night Land',by:'William Hope Hodgson',year:1912,url:'https://www.gutenberg.org/ebooks/10662'},
 ladyland:{title:'Sultana’s Dream',by:'Rokeya Sakhawat Hossain',year:1905,url:'https://digital.library.upenn.edu/women/sultana/dream/dream.html'},
 lucian:{title:'True History',by:'Lucian, translated by Francis Hickes',year:1902,url:'https://www.gutenberg.org/ebooks/45858'},
 ravenna:{title:'Historical inspiration',by:'Ravenna in Late Antiquity, Cambridge Encyclopaedia',year:null,url:'https://www.cambridge.org/core/books/abs/cambridge-encyclopaedia-of-late-antique-art-and-archaeology/ravenna/F10A0A702AE00A944D823AFF3081D413'},
 'twain-court':{title:'A Connecticut Yankee in King Arthur’s Court',by:'Mark Twain',year:1889,url:'https://www.gutenberg.org/ebooks/86'},
 gibbon:{title:'History of the Decline and Fall of the Roman Empire, volume 3',by:'Edward Gibbon',year:1781,url:'https://www.gutenberg.org/ebooks/892'},
 cassiodorus:{title:'The Letters of Cassiodorus',by:'translated by Thomas Hodgkin',year:1886,url:'https://www.gutenberg.org/ebooks/18590'},
 lyell:{title:'Principles of Geology',by:'Sir Charles Lyell',year:1830,url:'https://www.gutenberg.org/ebooks/33224'}
});
// The two Earths with a real date. The first part happened, the second is this game’s own.
export const HISTORY=Object.freeze({
 'roman-crossroads':{year:476,happened:'Odoacer removed Romulus Augustulus, a young man and the last emperor in the West, and sent him to a castle in Campania with a pension. The East kept its emperor. A generation later, letters written in Italy still ordered repairs to roads, sewers and aqueducts.',invented:'The council, its two choices and all that comes of them.',sources:['gibbon','cassiodorus']},
 'failed-summer':{year:1816,happened:'Tambora erupted in April 1815 and was heard more than 900 miles away. The next year brought cold and failed harvests to parts of Europe and North America.',invented:'The council, its two choices and all that comes of them.',sources:['lyell']}
});
const GROUPS=[
 // Elian, who mends
 ['elian-joins','eloi','eloi',['road:2'],{
  dark:'Is the dark here only dark, with nothing living underneath it?',
  hands:'You asked my name before you asked what I could do, so I came.',
  fruit:'Someone will have to show me where food comes from when it isn’t left out.',
  noise:'Your city makes so much noise, but all of it seems to be on purpose.',
  shoes:'I have never owned shoes, but I believe I could learn.'}],
 ['elian-mastery','eloi','companion',['own-mastery'],{
  callus:'Look how hard my hands have gone, in all the right places.',
  garden:'This garden has faults, but I know the reason for every single one.',
  teach:'Someone younger asked me how it is done, and I knew.',
  rest:'I used to be tired of nothing, but now I am tired of something.'}],
 ['elian-for-mara','eloi','companion',['mastery-of:plateau'],{
  follow:'Mara says there is always another hill, as though that were good news.'}],
 ['elian-for-sera','eloi','companion',['mastery-of:barsoom'],{
  level:'Sera let me hold the level today, on condition that I didn’t breathe.'}],
 ['elian-for-idris','eloi','companion',['mastery-of:roc'],{
  sleep:'I sleep on the side of the house where Idris keeps watch.'}],
 ['elian-foundation','eloi','foundation',['cities:1'],{
  door:'I helped to hang a door, and it closes, and I have closed it many times.',
  fence:'At home we had no fences, though it never crossed our minds to ask why.'}],
 ['elian-expansion','eloi','expansion',['cities-from:2'],{
  seeds:'May I send them seeds, and a drawing of which end goes down?',
  far:'I did not know you could love a place and still build another one.'}],
 ['elian-gate','eloi','gate',['gates-from:2'],{
  hum:'It hums like the wells did at home, so forgive me if I stand back here.',
  brave:'I will come as close as the third step, which is closer than last time.'}],
 ['elian-research','eloi','research',['discoveries-from:3'],{
  why:'We stopped asking why a very long time ago, so I am making up for it.',
  lose:'Please write down how you did it, in case your children become like us.'}],
 ['elian-writing','eloi','writing',['learned:writing'],{
  halls:'We had great halls of these at home without knowing they were for reading.'}],
 ['elian-pottery','eloi','research',['learned:pottery'],{
  wobble:'Mine leans, but so would you if somebody had made you out of a riverbank.'}],
 ['elian-irrigation','eloi','research',['learned:irrigation'],{
  follow:'You only have to teach a stream once, which is quicker than teaching me.'}],
 ['elian-machinery','eloi','research',['learned:machinery'],{
  under:'Will you promise me that the people who tend the machines may come upstairs?',
  listen:'I like machines I can see the inside of.'}],
 ['elian-steam','eloi','research',['learned:steam'],{
  below:'The men who mind the boilers all have names, because I went down to ask.'}],
 ['elian-electricity','eloi','electricity',['learned:electricity'],{
  night:'You have made something that the dark is afraid of.'}],
 ['elian-medicine','eloi','research',['learned:medicine'],{
  sick:'In my garden people simply stopped coming, so nobody ever sat up with them.'}],
 ['elian-sanitation','eloi','research',['learned:sanitation'],{
  down:'When I went down there with a lamp it was only pipes, so I laughed.'}],
 ['elian-war','eloi','war',['at-war'],{
  word:'Tell me again what a war is for, but do not make it sound clever.',
  fear:'My people learned to be afraid instead of learning to help each other.',
  hide:'I am frightened, so please give me something useful to carry.'}],
 ['elian-peace','eloi','peace',['truce','no-war'],{
  sit:'Can we sit on the grass now without anyone counting us?',
  plant:'Then this would be a good week for planting beans.'}],
 ['elian-trade','eloi','trade',['treaty-any'],{
  gift:'When I gave them a small box, they asked what I wanted for it.'}],
 ['elian-trade-provision','eloi','trade',['treaty:provision'],{
  share:'They grow the bread while we make the jars, with nobody living underneath.'}],
 ['elian-gardens','eloi','wonder',['built:gardens'],{
  weed:'It looks like home, except that here I am allowed to pull the weeds.'}],
 ['elian-waterworks','eloi','wonder',['built:waterworks'],{
  drink:'I drank a whole cup of it while thinking about who had dug.'}],
 ['elian-foundry','eloi','wonder',['built:foundry'],{
  door:'The foundry has big windows and an open door, and that is why I went in.'}],
 ['elian-greatlibrary','eloi','wonder',['built:greatlibrary'],{
  dust:'Turn the pages often, because at home they fell to dust from being left alone.'}],
 ['elian-powergrid','eloi','wonder',['built:powergrid'],{
  lamp:'I left my little lamp burning anyway, since it has been a good friend.'}],
 ['elian-loss','eloi','loss',['city-lost'],{
  garden:'Somebody will be hungry there tonight, and I know just where the beans are.'}],
 ['elian-hurt','eloi','survival',['atlas-hurt'],{
  sit:'You carried me out of the dark, so you may lean on me now.',
  soup:'I made soup, and it is not good, but it is extremely hot.'}],
 ['elian-vow','eloi','vow',['vow-kept'],{
  mean:'You said it, then it happened, which I had never seen before.'}],
 ['elian-vow-soil','eloi','vow',['kept:soil'],{
  rows:'Those crooked rows by the stream are mine, as you can tell from here.'}],
 ['elian-vow-broken','eloi','vow',['vow-broken'],{
  try:'I drop things too, but I pick them up while everyone is looking.'}],
 ['elian-civic-education','eloi','civic',['civic:education'],{
  back:'I sat at the back with the six-year-olds, one of whom helped me.'}],
 ['elian-civic-commons','eloi','civic',['civic:commons'],{
  speak:'When someone asked for my opinion, I found that I had one ready.'}],
 ['elian-civic-apprentices','eloi','civic',['civic:apprentices'],{
  first:'My first apprentice arrives tomorrow, so I have swept the bench twice.'}],
 ['elian-with-mara','eloi','expansion',['with:plateau'],{
  walk:'Mara wants to see what is past the new town before I have seen the town.'}],
 ['elian-with-sera','eloi','research',['with:barsoom','discoveries-from:3'],{
  measure:'Sera measures everything twice, while I touch everything twice, but we both get there.'}],
 ['elian-with-idris','eloi','peace',['truce','with:roc'],{
  story:'Idris is teaching me a story with a very large bird in it.'}],
 ['elian-harvest','eloi','harvest',['harvest:begun'],{
  cold:'The fruit is not coming to us this year, so we must go to it.'}],
 ['elian-harvest-reserve','eloi','harvestReserve',['harvest:reserve'],{
  count:'First I counted the jars, then I counted the people, so I am worried.'}],
 ['elian-harvest-over','eloi','harvestEnd',['harvest:over'],{
  first:'The first strawberry was very small, but eleven of us shared it.'}],
 ['elian-legacy','eloi','legacy',['won'],{
  last:'Please leave your grandchildren something that still needs mending.'}],
 ['elian-railway','eloi','wonder',['built:railway'],{
  fast:'I was only a little afraid until I put my head out of the window.'}],
 ['elian-press','eloi','wonder',['built:press'],{
  ink:'I am blue up to the elbows, and I have never been so happy.'}],

 // Mara, who walks ahead
 ['mara-joins','plateau','plateau',['road:2'],{
  lead:'You got me out, so I will get you wherever it is you’re going.',
  quiet:'Nothing out there is trying to eat us, which is making me nervous.',
  boots:'I left that valley with one good boot and no complaints.',
  notes:'Half my notes are about the weather, and the other half are about running.',
  rule:'My one rule is that whoever hears it first does not stop to describe it.'}],
 ['mara-mastery','plateau','companion',['own-mastery'],{
  edge:'I ran out of paper before I ran out of country, as it should be.',
  feet:'You do not learn a hill by looking at it, you learn it in the knees.',
  lost:'I have been lost in better places than most people will ever visit.',
  young:'Look behind you now and then, since that is the view you will need going back.'}],
 ['mara-for-elian','plateau','companion',['mastery-of:eloi'],{
  fix:'Elian has mended my tent pole, my kettle, even my temper.'}],
 ['mara-for-sera','plateau','companion',['mastery-of:barsoom'],{
  river:'Sera knows where a river will be, whereas I only know where it is.'}],
 ['mara-for-idris','plateau','companion',['mastery-of:roc'],{
  rear:'I will take any path you like while Idris is at the back.'}],
 ['mara-town','plateau','expansion',['cities-from:2'],{
  site:'Good drainage, a clear view, only one way up, so I approve of your town.',
  camp:'It’s a fine camp, though I suppose now I have to call it a street.'}],
 ['mara-expansion','plateau','expansion',['cities-from:2'],{
  trail:'By spring there will be a proper trail there, which I will probably avoid.',
  name:'I walked that ground before it had a name, when it was good company.'}],
 ['mara-gate','plateau','gate',['gates:1'],{
  trail:'No tracks lead in, none lead out, so I would leave that door alone.'}],
 ['mara-gate-second','plateau','gate',['gates-from:2'],{
  bearing:'My compass spins once near these, like a dog lying down.',
  line:'When I draw lines between the gates, the lines look better than they should.'}],
 ['mara-research','plateau','research',['discoveries-from:3'],{
  use:'It’s very clever, but will it work in the rain?'}],
 ['mara-navigation','plateau','research',['learned:navigation'],{
  water:'So now you can be lost with instruments, which I look forward to.'}],
 ['mara-astronomy','plateau','astronomy',['learned:astronomy'],{
  fixed:'The stars are the only landmark nobody has ever moved on me.'}],
 ['mara-sailing','plateau','research',['learned:sailing'],{
  shore:'I trust a boat for as long as I can still see trees.'}],
 ['mara-writing','plateau','writing',['learned:writing'],{
  label:'Good, now I can label the swamp before anyone else finds it the hard way.'}],
 ['mara-iron','plateau','research',['learned:iron'],{
  pegs:'Iron tent pegs first, please, before anybody mentions swords.'}],
 ['mara-steam','plateau','research',['learned:steam'],{
  pack:'If that engine can carry the tents, I have nothing against it.'}],
 ['mara-radio','plateau','research',['learned:radio'],{
  call:'You mean I could have been calling for help all that time?'}],
 ['mara-machinery','plateau','research',['learned:machinery'],{
  simple:'The more parts it has, the farther from home it will break.'}],
 ['mara-electricity','plateau','electricity',['learned:electricity'],{
  stars:'Keep one hill dark for me, because I still need the stars.'}],
 ['mara-war','plateau','war',['at-war'],{
  ground:'Whoever drew this plan has never carried anything up that ridge.',
  scout:'I can tell you where they are, though I would sooner be telling you about birds.',
  way:'Know your way out before you go in, which is all the strategy I have.'}],
 ['mara-war-declared','plateau','war',['they-declared'],{
  fires:'Nobody lights that many cooking fires for a picnic.'}],
 ['mara-peace','plateau','peace',['truce','no-war'],{
  road:'Then that road is open again, and I have had my eye on it.',
  sleep:'I took my boots off to sleep, so you may tell everyone it is official.'}],
 ['mara-trade','plateau','trade',['treaty-any'],{
  guide:'Their guides and I swapped the shortcuts we do not tell our employers about.'}],
 ['mara-route-road','plateau','trade',['route:domestic'],{
  goat:'That was my goat path until somebody put an inn on it.'}],
 ['mara-route-rail','plateau','trade',['route:rail'],{
  gradient:'They laid it along the line I walked, so I am choosing to be flattered.'}],
 ['mara-route-sea','plateau','trade',['route:sea'],{
  rail:'I stood at the rail and looked at the horizon, exactly as I was told to.'}],
 ['mara-railway','plateau','wonder',['built:railway'],{
  window:'Four days on foot went past the window while I was peeling an orange.'}],
 ['mara-observatory','plateau','wonder',['built:observatory'],{
  hill:'They built it on my favourite hill, so at least they have taste.'}],
 ['mara-pyramid','plateau','wonder',['built:pyramid'],{
  landmark:'Nobody has any excuse for being lost in this county again.'}],
 ['mara-greatlibrary','plateau','wonder',['built:greatlibrary'],{
  maps:'I found the map room, where I corrected two of them in pencil.'}],
 ['mara-canal','plateau','wonder',['built:canal'],{
  straight:'It is the only straight line I have ever enjoyed walking beside.'}],
 ['mara-aqueduct','plateau','wonder',['built:aqueduct'],{
  shade:'That is the best shade for a day’s walk in any direction.'}],
 ['mara-loss','plateau','loss',['city-lost'],{
  path:'I know a way in there that is not on their maps, when you are ready.'}],
 ['mara-loss-road','plateau','loss',['city-lost'],{
  walk:'I will go to meet them on the road, so that nobody arrives alone.'}],
 ['mara-hurt','plateau','survival',['atlas-hurt'],{
  stop:'You are bleeding on my map, so sit down.',
  slow:'The slowest walker sets the pace, which today means you.'}],
 ['mara-vow','plateau','vow',['vow-kept'],{
  word:'Someone who does what they said is worth two good ropes.'}],
 ['mara-vow-edge','plateau','vow',['kept:edge'],{
  blank:'I am sorry to see the blank parts go, even though I did it.'}],
 ['mara-vow-watch','plateau','vow',['kept:watch'],{
  fire:'Somebody always has to sit up with the fire, so thank you for asking me.'}],
 ['mara-vow-broken','plateau','vow',['vow-broken'],{
  turn:'Wrong turnings are free, provided you say so before the next one.'}],
 ['mara-with-elian','plateau','expansion',['cities-from:2','with:eloi'],{
  bench:'Elian wants benches in this town, whereas I want a signpost, so it gets both.'}],
 ['mara-with-sera','plateau','expansion',['with:barsoom'],{
  argue:'Sera and I agree on where the river bends, but not on whether it should.'}],
 ['mara-with-idris','plateau','gate',['gates-from:2','with:roc'],{
  first:'Idris goes through first, I go last, you try not to touch anything.'}],
 ['mara-civic-barter','plateau','civic',['civic:barter'],{
  trade:'I once swapped an enormous tooth for a dry blanket without a moment’s regret.'}],
 ['mara-civic-charters','plateau','civic',['civic:charters'],{
  gate:'They have made rules about when the town gate shuts, so I climbed over.'}],
 ['mara-civic-open','plateau','civic',['civic:open-knowledge'],{
  free:'Good, put the maps where people can reach them with wet hands.'}],
 ['mara-harvest','plateau','harvest',['harvest:begun'],{
  geese:'The geese have gone south again, which geese don’t do for fun.'}],
 ['mara-harvest-trade','plateau','harvestTrade',['harvest:trade'],{
  pass:'I can bring the mules over the high pass if we go today.'}],
 ['mara-harvest-over','plateau','harvestEnd',['harvest:over'],{
  thaw:'The snow has gone from the pass, where I distinctly heard a frog.'}],
 ['mara-legacy','plateau','legacy',['won'],{
  next:'It is a lovely country, but what’s behind it?'}],
 ['mara-command','plateau','command',['order:rally'],{
  shout:'That carried right across the valley, so I hope you meant it.'}],

 // Sera, who builds canals
 ['sera-joins','barsoom','barsoom',['road:2'],{
  moon:'You have only the one moon, yet you all manage to find your way home.',
  river:'You let that much water simply walk away from you?',
  seal:'I have brought my seal and my level, and the rest I can make.',
  green:'When I read about this much green, I assumed the writer was ill.',
  heavy:'Everything is heavier here than at home, including the soup.'}],
 ['sera-mastery','barsoom','companion',['own-mastery'],{
  line:'A good canal is a line that a thousand people have agreed to look after.',
  slope:'With one finger of slope in a mile, I could give you a city.',
  leak:'Anyone can be proud of the plan, but the skill goes into finding the leak.',
  home:'They would have named a season after this back home.'}],
 ['sera-for-elian','barsoom','companion',['mastery-of:eloi'],{
  hands:'Elian has never read a table of loads, yet the wall is straight.'}],
 ['sera-for-mara','barsoom','companion',['mastery-of:plateau'],{
  survey:'Mara’s survey is in paces, with some bad language, but it is accurate to a yard.'}],
 ['sera-for-idris','barsoom','companion',['mastery-of:roc'],{
  wall:'I have calculated what a wall can take, which is rather less than Idris.'}],
 ['sera-town','barsoom','expansion',['cities-from:2'],{
  drain:'Start with the drains, then everyone will think you were wise about everything else.',
  source:'Once I know where the water comes from, I know where the town ends.'}],
 ['sera-expansion','barsoom','expansion',['cities-from:2'],{
  share:'Two cities on one water is a friendship with a timetable.'}],
 ['sera-gate','barsoom','gate',['gates-from:2'],{
  joint:'I always find the joint in a stone, except in this one.',
  load:'Nothing is holding that arch up, so please come out from under it.'}],
 ['sera-research','barsoom','research',['discoveries-from:3'],{
  test:'It works once, which is an anecdote, so let us have it work on Thursday.'}],
 ['sera-irrigation','barsoom','research',['learned:irrigation'],{
  first:'That ditch is the first thing you people have done that my mother would respect.'}],
 ['sera-mathematics','barsoom','research',['learned:mathematics'],{
  same:'Two and two are the same here, which I find more reassuring than I can say.'}],
 ['sera-masonry','barsoom','research',['learned:masonry'],{
  mortar:'Never trust a mason who is not rude about the mortar.'}],
 ['sera-architecture','barsoom','research',['learned:architecture'],{
  roof:'It is a handsome roof, but where does the rain go?'}],
 ['sera-machinery','barsoom','research',['learned:machinery'],{
  pump:'Give me that wheel, two buckets, and an afternoon.'}],
 ['sera-sanitation','barsoom','research',['learned:sanitation'],{
  proud:'Now this is a civilization, whatever you do about the statues.'}],
 ['sera-steam','barsoom','research',['learned:steam'],{
  valve:'I have met your engine, and I have some thoughts about the valve.'}],
 ['sera-steel','barsoom','research',['learned:steel'],{
  span:'I have been designing one particular bridge since I was nine, waiting for this.'}],
 ['sera-electricity','barsoom','electricity',['learned:electricity'],{
  flow:'It flows, it leaks, it wants to go to ground, so I understand it perfectly.'}],
 ['sera-astronomy','barsoom','astronomy',['learned:astronomy'],{
  red:'That small red one is not my home, but I say good night to it.'}],
 ['sera-war','barsoom','war',['at-war'],{
  wells:'Guard the wells before the walls, because nobody has ever drunk a wall.',
  waste:'It takes ten years to dig a canal but only one angry man to empty it.',
  sums:'They want me to work out how things fall down, which I am doing badly.'}],
 ['sera-peace','barsoom','peace',['truce','no-war'],{
  repair:'Peace, then, for which I will need forty shovels.',
  quiet:'I can hear the water again, now that everyone has stopped shouting.'}],
 ['sera-trade','barsoom','trade',['treaty-any'],{
  weights:'We should agree on what a pound is before we agree on anything else.'}],
 ['sera-trade-knowledge','barsoom','trade',['treaty:knowledge'],{
  drawings:'Their engineers sent drawings, so I have sent back corrections with a cake.'}],
 ['sera-route-sea','barsoom','trade',['route:sea'],{
  sea:'I walked down to look at the ocean, where I had to hold on to something.'}],
 ['sera-route-road','barsoom','trade',['route:domestic'],{
  culvert:'The road is good because of the culverts, though nobody will write that down.'}],
 ['sera-waterworks','barsoom','wonder',['built:waterworks'],{
  hear:'Put your ear to the pipe, because that is the best music I know.',
  tap:'Somebody’s child left it running, so I am afraid I shouted.'}],
 ['sera-canal','barsoom','wonder',['built:canal'],{
  red:'At home the canals run through red dust, whereas this one has frogs.',
  level:'It’s level from end to end, which you may put on my tomb.'}],
 ['sera-aqueduct','barsoom','wonder',['built:aqueduct'],{
  carry:'It carries a river over a valley with nothing but a slope.'}],
 ['sera-gardens','barsoom','wonder',['built:gardens'],{
  roof:'You have built a garden over a roof, so I am here about the roof.'}],
 ['sera-pyramid','barsoom','wonder',['built:pyramid'],{
  square:'The base is square to within a thumb, so I have been grinning all day.'}],
 ['sera-railway','barsoom','wonder',['built:railway'],{
  bed:'Everyone looks at the engine, but do look at what it is standing on.'}],
 ['sera-powergrid','barsoom','wonder',['built:powergrid'],{
  wire:'As far as I can see, it is irrigation for lamps.'}],
 ['sera-foundry','barsoom','wonder',['built:foundry'],{
  gate:'They cast my first sluice gate this morning, though I only patted it once.'}],
 ['sera-loss','barsoom','loss',['city-lost'],{
  pumps:'I know every pump in that town by its sound, including the bad one.'}],
 ['sera-hurt','barsoom','survival',['atlas-hurt'],{
  load:'Everything has a load limit, which you have now found.',
  drink:'Drink all of this, because I will be looking in the cup.'}],
 ['sera-vow','barsoom','vow',['vow-kept'],{
  spec:'You did what was written down, on time, which nearly made me weep.'}],
 ['sera-vow-beams','barsoom','vow',['kept:beams'],{
  true:'Having checked the beams myself, I would sleep under any of them.'}],
 ['sera-vow-broken','barsoom','vow',['vow-broken'],{
  crack:'A crack is only useful if you look at it, so let us look at it.'}],
 ['sera-civic-guilds','barsoom','civic',['civic:guilds'],{
  join:'They asked for my masterpiece, so I took them out and showed them the drain.'}],
 ['sera-civic-service','barsoom','civic',['civic:service'],{
  maintain:'Finally there is somebody whose whole job is to go back and check.'}],
 ['sera-civic-education','barsoom','civic',['civic:education'],{
  chalk:'I taught them slope with a plank and a marble, and we lost the marble.'}],
 ['sera-with-elian','barsoom','expansion',['cities-from:2','with:eloi'],{
  fountain:'Elian has asked for a fountain, and I said no, and I am drawing it now.'}],
 ['sera-with-mara','barsoom','gate',['gates-from:2','with:plateau'],{
  instruments:'Mara’s compass agrees with my level that something is wrong here, which is a first.'}],
 ['sera-with-idris','barsoom','trade',['treaty-any','with:roc'],{
  ship:'Idris tells me how ships work, then I tell Idris why that is alarming.'}],
 ['sera-harvest','barsoom','harvest',['harvest:begun'],{
  frost:'I know how to manage too little water, but not when it all arrives as ice.'}],
 ['sera-harvest-reserve','barsoom','harvestReserve',['harvest:reserve'],{
  ration:'Measure it out like water, then nobody has to be brave about it.'}],
 ['sera-harvest-over','barsoom','harvestEnd',['harvest:over'],{
  melt:'Everything is melting at once, so if you need me I will be at the ditches.'}],
 ['sera-legacy','barsoom','legacy',['won'],{
  last:'Do not carve my name on it, just keep the silt out.'}],

 // Idris, who stands guard
 ['idris-joins','roc','roc',['road:2'],{
  bird:'If anyone asks, the bird was larger than that, while I was smaller.',
  counted:'I was the last of eleven on that beach, so let me be useful to you.',
  sand:'There is still sand in everything I own, which is a cup and a belt.',
  quiet:'I do not talk a great deal, but I am generally nearby.',
  feet:'Dry land keeps still, though I am sure I will grow used to it.'}],
 ['idris-mastery','roc','companion',['own-mastery'],{
  shield:'The shield goes where the fear is, not where the sword is.',
  name:'At sea they called me lucky, and here they call me when they are worried.',
  stand:'Strength is mostly a matter of not being somewhere else.',
  old:'My first captain would laugh at this, and then he would ask me to sit.'}],
 ['idris-for-elian','roc','companion',['mastery-of:eloi'],{
  planted:'Elian planted something by my post, so I am careful where I step.'}],
 ['idris-for-mara','roc','companion',['mastery-of:plateau'],{
  gone:'Mara says back by dark, but I have learned to ask which dark.'}],
 ['idris-for-sera','roc','companion',['mastery-of:barsoom'],{
  sea:'Sera has now seen the sea, and wants to know who is in charge of it.'}],
 ['idris-foundation','roc','foundation',['cities:1'],{
  door:'Let me have the room beside the door, if nobody else wants it.',
  fire:'We have a fire, a roof, and somebody to wake me, which is plenty.'}],
 ['idris-expansion','roc','expansion',['cities-from:2'],{
  road:'I will walk the first carts over myself, until they are bored of me.'}],
 ['idris-gate','roc','gate',['gates-from:2'],{
  tide:'I have seen tides come through a gap like that, so I will stand aside.',
  rope:'Tie this to your belt now, then argue with me about it when you are back.'}],
 ['idris-first-gate','roc','gate',['gates:1'],{
  door:'On my shore, a door in a cliff meant that somebody was already inside.'}],
 ['idris-research','roc','research',['discoveries-from:3'],{
  nod:'I did not follow all of that, but you were happy, so I listened.'}],
 ['idris-sailing','roc','research',['learned:sailing'],{
  sea:'The sea and I are not speaking, but I can teach you what it says.'}],
 ['idris-navigation','roc','research',['learned:navigation'],{
  star:'That star took me home six times, but the seventh was not its fault.'}],
 ['idris-bronze','roc','research',['learned:bronze'],{
  clasp:'This is a good bronze, and I had a clasp once that was worse.'}],
 ['idris-iron','roc','research',['learned:iron'],{
  heavy:'A heavier blade makes for shorter arguments, though I still prefer the arguments.'}],
 ['idris-gunpowder','roc','research',['learned:gunpowder'],{
  shield:'After seeing what that does, I put my shield away very gently.'}],
 ['idris-chivalry','roc','research',['learned:chivalry'],{
  oath:'They kneel when they swear it, but I have always found it easier standing.'}],
 ['idris-astronomy','roc','astronomy',['learned:astronomy'],{
  names:'We called that one the Lantern, so I am glad it has a proper name.'}],
 ['idris-radio','roc','research',['learned:radio'],{
  ship:'With one of those, a ship in trouble could ask somebody to come.'}],
 ['idris-electricity','roc','electricity',['learned:electricity'],{
  light:'Put the first of those lamps on the harbour wall.'}],
 ['idris-medicine','roc','research',['learned:medicine'],{
  stitch:'I have been sewn up with sail thread, so yes, I am in favour.'}],
 ['idris-war','roc','war',['at-war'],{
  eat:'Eat first, sharpen things second, leave the speeches for whoever is left.',
  young:'Put the youngest one next to me, and do not tell him why.',
  wall:'They will have to come past me, and I am not in a hurry.'}],
 ['idris-war-declared','roc','war',['they-declared'],{
  wind:'You could smell this one coming, like weather over warm water.'}],
 ['idris-peace','roc','peace',['truce'],{
  hands:'When I shook their guard’s hand, it was as cold as mine.',
  oil:'I have oiled the shield and hung it up where I can see it.'}],
 ['idris-trade','roc','trade',['treaty-any'],{
  merchant:'Never trust a merchant who does not ask about your family.'}],
 ['idris-route-sea','roc','trade',['route:sea'],{
  wave:'I watched the first ship out of sight, then a little longer.'}],
 ['idris-route-road','roc','trade',['route:domestic'],{
  escort:'The carts do not need me any more, which was the idea.'}],
 ['idris-archive','roc','wonder',['built:archive'],{
  crew:'I gave the archivist ten names, and spelled each one slowly.'}],
 ['idris-greatlibrary','roc','wonder',['built:greatlibrary'],{
  stories:'They have my island in a book here, but the bird is too small.'}],
 ['idris-pyramid','roc','wonder',['built:pyramid'],{
  guard:'It will still be here when everyone who guards it is a story.'}],
 ['idris-observatory','roc','wonder',['built:observatory'],{
  lens:'I looked for the Lantern first, as you would for a friend in a crowd.'}],
 ['idris-railway','roc','wonder',['built:railway'],{
  deck:'It rolls a little, like a deck, so I slept the whole way.'}],
 ['idris-gardens','roc','wonder',['built:gardens'],{
  walk:'I take the long way round at night, past the oranges.'}],
 ['idris-canal','roc','wonder',['built:canal'],{
  calm:'This is my kind of water, with an edge on both sides.'}],
 ['idris-loss','roc','loss',['city-lost'],{
  late:'I should have been there, and do not tell me otherwise yet.',
  gate:'Leave the lamp by our gate lit, because people walk toward a light.'}],
 ['idris-hurt','roc','survival',['atlas-hurt'],{
  behind:'Next time you are behind me, and that is not a question.',
  breathe:'Breathe slowly, look at my face, then tell me about your century.'}],
 ['idris-command-ward','roc','command',['order:ward'],{
  light:'All my life I stood in front of people, but nobody ever did it for me.'}],
 ['idris-command-rally','roc','command',['order:rally'],{
  voice:'If you say it like that again, they will follow you into the sea.'}],
 ['idris-vow','roc','vow',['vow-kept'],{
  word:'Where I come from, a kept word is a harbour.'}],
 ['idris-vow-watch','roc','vow',['kept:watch'],{
  dawn:'I like the last hour of the watch, when the bakers come out.'}],
 ['idris-vow-stones','roc','vow',['kept:stones'],{
  wait:'I waited by the stone without once counting the hours aloud.'}],
 ['idris-vow-broken','roc','vow',['vow-broken'],{
  shore:'You are not the first good captain to miss a harbour.'}],
 ['idris-civic-law','roc','civic',['civic:law'],{
  same:'One law for the captain as well as the cook is better than most ships manage.'}],
 ['idris-civic-maritime','roc','civic',['civic:maritime-law'],{
  rescue:'The law says a ship must stop for a swimmer, so I read that line twice.'}],
 ['idris-civic-oral','roc','civic',['civic:oral'],{
  tell:'I will tell mine if somebody else goes first, or if there is something to drink.'}],
 ['idris-with-elian','roc','expansion',['with:eloi'],{
  seeds:'Elian gave me seeds for the new town, with orders about where to stand.'}],
 ['idris-with-mara','roc','peace',['truce','with:plateau'],{
  walk:'Mara has gone to look at something, so I will put supper back on.'}],
 ['idris-with-sera','roc','expansion',['cities-from:2','with:barsoom'],{
  well:'Sera says the well comes first, so I have learned to start digging.'}],
 ['idris-harvest','roc','harvest',['harvest:begun'],{
  rations:'I have shared one biscuit between four people, so ask me about portions.'}],
 ['idris-harvest-trade','roc','harvestTrade',['harvest:trade'],{
  ships:'I will meet the grain ships, because a hungry quay needs somebody calm on it.'}],
 ['idris-harvest-over','roc','harvestEnd',['harvest:over'],{
  warm:'I sat on the harbour wall in my shirt until it got dark.'}],
 ['idris-legacy','roc','legacy',['won'],{
  stay:'I came ashore with one cup, one belt, no ship, and look at all this.'}],

 // Kaisa, who kept a mill behind nine locks
 ['kaisa-joins','sampo','sampo',['road:2'],{
  locks:'Nine locks on one door, yet not a soul in there had ever asked me.',
  flour:'There is flour in my ears, and I expect there always will be.',
  pay:'Feed me first, then show me what’s broken, and we shall see about wages.'}],
 ['kaisa-mastery','sampo','companion',['own-mastery'],{
  stone:'You dress a millstone by listening to it, which took me thirty years to hear.',
  enough:'Any fool can make a mill go, but mine knows when to stop.',
  own:'This one grinds for whoever is hungry, so I sleep perfectly well beside it.'}],
 ['kaisa-foundation','sampo','foundation',['cities:1'],{
  bread:'Smell that oven, because now it is a town and not a camp.'}],
 ['kaisa-expansion','sampo','expansion',['cities-from:2'],{
  stream:'Is there a stream with a drop in it, or have you sent them to starve?'}],
 ['kaisa-machinery','sampo','research',['learned:machinery'],{
  teeth:'Count the teeth on that wheel again, since one of them is lying.'}],
 ['kaisa-pottery','sampo','research',['learned:pottery'],{
  mice:'A jar with a tight lid has beaten more mice than any cat.'}],
 ['kaisa-currency','sampo','research',['learned:currency'],{
  bake:'I kept a mill that made coin, and you still can’t bake with it.'}],
 ['kaisa-war','sampo','war',['at-war'],{
  harvest:'Every man you send with a spear is a man who isn’t reaping.'}],
 ['kaisa-peace','sampo','peace',['truce','no-war'],{
  loaves:'Good, for I was baking army bread, and nobody has ever asked for more.'}],
 ['kaisa-trade','sampo','trade',['treaty-any'],{
  thumb:'Watch their thumbs on the scale, though I’m sure they are lovely people.'}],
 ['kaisa-gate','sampo','gate',['gates-from:2'],{
  hinge:'A door that never squeaks has somebody oiling it, so who is it?'}],
 ['kaisa-foundry','sampo','wonder',['built:foundry'],{
  smith:'The finest smith I knew broke his best work, so ask yours what he threw away.'}],
 ['kaisa-hurt','sampo','survival',['atlas-hurt'],{
  porridge:'Sit, eat this porridge, and tell me who I should be shouting at.'}],
 ['kaisa-vow-broken','sampo','vow',['vow-broken'],{
  batch:'You burned one batch, so scrape the pan and light the oven again.'}],
 ['kaisa-legacy','sampo','legacy',['won'],{
  crumbs:'A great age is one where the crumbs are left out for the birds.'}],

 // Marika, who had one hour of trade in a hundred years
 ['marika-joins','vineta','vineta',['road:2'],{
  shop:'You did not buy a single thing, yet you came home with the shopkeeper.',
  dry:'I keep touching the walls here, because they are all so wonderfully dry.',
  hour:'My shop kept shorter hours than yours, so please forgive the hurry.'}],
 ['marika-mastery','vineta','companion',['own-mastery'],{
  second:'Anybody can sell you something once, but the trade is in being welcome again.',
  ledger:'I have opened a ledger with a page for tomorrow, which I never needed before.',
  price:'I named a fair price without watching the tide, which felt very grand.'}],
 ['marika-foundation','vineta','foundation',['cities:1'],{
  stall:'I shall need a table, an awning, and nobody in a rush.'}],
 ['marika-expansion','vineta','expansion',['cities-from:2'],{
  prices:'Two towns means two prices for eggs, and that is where I come in.'}],
 ['marika-currency','vineta','research',['learned:currency'],{
  little:'Make plenty of the small ones, for the small ones save cities.'}],
 ['marika-sailing','vineta','research',['learned:sailing'],{
  bells:'If you hear bells under the water, wave, but do not stop for me.'}],
 ['marika-writing','vineta','writing',['learned:writing'],{
  receipt:'At last I can give a customer a receipt instead of a hopeful look.'}],
 ['marika-trade','vineta','trade',['treaty-any'],{
  silk:'They admired my silk, I admired their patience, and we shook hands on both.'}],
 ['marika-trade-commerce','vineta','trade',['treaty:commerce'],{
  door:'Put my name on the first crate, because their dockmaster owes me a smile.'}],
 ['marika-war','vineta','war',['at-war'],{
  customers:'You do realize that those are perfectly good customers over there?'}],
 ['marika-peace','vineta','peace',['truce','no-war'],{
  open:'I had the shutters open before the ink was dry, as any grocer would.'}],
 ['marika-mint','vineta','wonder',['built:mint'],{
  one:'They offered me the first coin struck, and I found I couldn’t spend it.'}],
 ['marika-loss','vineta','loss',['city-lost'],{
  below:'I know what it is to have a whole town out of reach.'}],
 ['marika-gate','vineta','gate',['gates-from:2'],{
  toll:'Somebody built all this and never charged a toll, which I call suspicious.'}],
 ['marika-hurt','vineta','survival',['atlas-hurt'],{
  bargain:'You are not for sale at that price, so kindly lie down.'}],
 ['marika-legacy','vineta','legacy',['won'],{
  stay:'I brought one bag for one hour ashore, and look how the years have gone.'}],

 // Hesper, who had never seen a morning
 ['hesper-joins','redoubt','redoubt',['road:2'],{
  morning:'So that is a morning, though nobody warned me it would be so loud.',
  blue:'How high up is the blue, and who is keeping an eye on it?',
  habit:'I mean to sleep when it gets dark, once I have stopped expecting company.'}],
 ['hesper-mastery','redoubt','companion',['own-mastery'],{
  empty:'Nothing happened tonight, and I was there for every minute of it.',
  log:'My log has a new column now, and it is for birds.',
  warm:'The sun came up over your wall as if I had asked it to.'}],
 ['hesper-foundation','redoubt','foundation',['cities:1'],{
  window:'Give me the highest window you have, facing whatever worries you most.'}],
 ['hesper-expansion','redoubt','expansion',['cities-from:2'],{
  lights:'Now there are two lights out there, so neither one is the last.'}],
 ['hesper-electricity','redoubt','electricity',['learned:electricity'],{
  lit:'I grew up under lamps like these, and I still came here for the sun.'}],
 ['hesper-astronomy','redoubt','astronomy',['learned:astronomy'],{
  first:'Nobody told me about the stars, since for us there were none left.'}],
 ['hesper-war','redoubt','war',['they-declared'],{
  seen:'I saw them at the third bell, nine torches, walking too quietly for traders.'}],
 ['hesper-war-any','redoubt','war',['at-war'],{
  awake:'Let the others sleep, because being awake is the part I am good at.'}],
 ['hesper-peace','redoubt','peace',['truce','no-war'],{
  entry:'I have written the word quiet, and for once I did not add a question.'}],
 ['hesper-trade','redoubt','trade',['treaty-any'],{
  strangers:'At home a knock from outside was never good news, but these brought figs.'}],
 ['hesper-gate','redoubt','gate',['gates-from:2'],{
  watch:'I timed it by my pulse, and that thing hums even when nobody is near.'}],
 ['hesper-observatory','redoubt','wonder',['built:observatory'],{
  lens:'Your astronomers look up for pleasure, which nobody ever did at home.'}],
 ['hesper-loss','redoubt','loss',['city-lost'],{
  count:'From here the bakery light is still burning, which means that somebody stayed.'}],
 ['hesper-hurt','redoubt','survival',['atlas-hurt'],{
  sit:'I have watched over sleeping people all my life, so close your eyes.'}],
 ['hesper-vow-watch','redoubt','vow',['kept:watch'],{
  page:'You kept a watch as we do, and the page is dull and beautiful.'}],
 ['hesper-legacy','redoubt','legacy',['won'],{
  unborn:'We kept our log for readers who might never come, and here you all are.'}],

 // The engineer and navigator are original characters with literary origins.
 ['nabila-joins','ladyland','ladyland',['road:2'],{
  hinge:'I brought one good hinge and a notebook of university experiments.',
  rain:'We collected rain above the roofs, but your wells will do.',
  kitchen:'Show me the kitchens first, because there is where invention begins.'}],
 ['nabila-mastery','ladyland','companion',['own-mastery'],{
  teach:'My apprentices now correct my calculations before the kettle has boiled.',
  sunlight:'Every workshop has found a useful way to borrow the sunlight.'}],
 ['nabila-found','ladyland','foundation',['cities:1'],{
  courtyard:'That empty courtyard would make an excellent school when the walls are up.'}],
 ['nabila-expand','ladyland','expansion',['cities-from:2'],{
  branch:'Another town means another place where a student can try something.'}],
 ['nabila-discover','ladyland','research',['discoveries-from:1'],{
  prove:'A fine theory deserves a small experiment before a large building.'}],
 ['nabila-war','ladyland','war',['at-war'],{
  cost:'An army consumes all the clever inventions that might have fed a village.'}],
 ['nabila-peace','ladyland','peace',['truce','no-war'],{
  repair:'Let us use the quiet days to mend whatever was damaged.'}],
 ['nabila-trade','ladyland','trade',['treaty-any'],{
  tools:'Exchange useful drawings with them, not merely the objects we manufacture.'}],
 ['nabila-gate','ladyland','gate',['gates-from:2'],{
  question:'Another doorway means another answer to a question nobody has asked yet.'}],
 ['nabila-wonder','ladyland','wonder',['built:observatory'],{
  glass:'A careful lens costs less than a hundred years of guessing.'}],
 ['nabila-loss','ladyland','loss',['city-lost'],{
  copies:'I kept copies of the drawings, and there are survivors who remember.'}],
 ['nabila-hurt','ladyland','survival',['atlas-hurt'],{
  rest:'Tomorrow can wait until you have eaten and slept somewhere warm.'}],
 ['nabila-won','ladyland','legacy',['won'],{
  lesson:'I hope our pupils will remember the questions more than the answers.'}],
 ['thales-joins','lucian','lucian',['road:2'],{
  ship:'Your doorway is quieter than the storm that carried our ship.',
  lies:'I promise an accurate chart, but cannot promise an accurate story.',
  captain:'The captain never believed me until the clouds appeared beneath us.'}],
 ['thales-mastery','lucian','companion',['own-mastery'],{
  blank:'I have finally learned that leaving the unknown blank takes courage.',
  reckon:'We measured this land with our feet, and not our imaginations.'}],
 ['thales-found','lucian','foundation',['cities:1'],{
  roof:'A roof that stays still under the stars is a remarkable luxury.'}],
 ['thales-expand','lucian','expansion',['cities-from:2'],{
  scroll:'The new settlement needs a fresh scroll and an honest scale.'}],
 ['thales-discover','lucian','research',['discoveries-from:1'],{
  correction:'Cross out the old answer and leave the correction where everyone can read.'}],
 ['thales-war','lucian','war',['at-war'],{
  kings:'Kings on the Moon found reasons for quarrels just like these.'}],
 ['thales-peace','lucian','peace',['truce','no-war'],{
  passage:'Peace is the best weather a traveller can reasonably hope for.'}],
 ['thales-trade','lucian','trade',['treaty-any'],{
  merchants:'Merchants know many roads that never appear on the royal charts.'}],
 ['thales-gate','lucian','gate',['gates-from:2'],{
  astonished:'I thought one impossible voyage would be quite sufficient for a lifetime.'}],
 ['thales-wonder','lucian','wonder',['built:observatory'],{
  distance:'Perhaps these instruments can tell us how far our stories have wandered.'}],
 ['thales-loss','lucian','loss',['city-lost'],{
  ink:'Mark the settlement in black ink, and remember who lived there.'}],
 ['thales-hurt','lucian','survival',['atlas-hurt'],{
  anchor:'Even the soundest ship sometimes needs a day riding at anchor.'}],
 ['thales-won','lucian','legacy',['won'],{
  verdict:'No embellishment is necessary this time, since what happened was quite enough.'}],

 // Original voices of the two new gate companions. The historical setting and
 // Twain's satire motivate their themes; no sentence comes from either source.
 ['lucius-joins','ravenna','ravenna',['road:2'],{
  ledger:'My ledger weighs less than the memories I have entered inside it.',
  harbor:'Let me keep the harbor accounts wherever your next road leads.',
  names:'New banners never make the names of ordinary children obsolete.'}],
 ['lucius-mastery','ravenna','companion',['own-mastery'],{
  seal:'A seal means little until somebody keeps the promise written beneath it.',
  agreements:'These agreements name ordinary families alongside the names of rulers.'}],
 ['lucius-found','ravenna','foundation',['cities:1'],{ink:'Set aside dry boards for storing the ink, grain tallies, and birth records.'}],
 ['lucius-expand','ravenna','expansion',['cities-from:2'],{copies:'Our newest town should keep a copy of its own accounts.'}],
 ['lucius-discover','ravenna','research',['discoveries-from:1'],{receipt:'An unfamiliar idea deserves its own page, even if the margin is narrow.'}],
 ['lucius-war','ravenna','war',['at-war'],{casks:'Before the captains argue, ask who is counting the remaining casks.'}],
 ['lucius-peace','ravenna','peace',['truce','no-war'],{dock:'The first quiet loading dock is a better monument than any crown.'}],
 ['lucius-trade','ravenna','trade',['treaty-any'],{tally:'Write the quantities in both languages so neither court feels cheated.'}],
 ['lucius-gate','ravenna','gate',['gates-from:2'],{pages:'Every gate makes me wish for another pair of ledger covers.'}],
 ['lucius-wonder','ravenna','wonder',['built:greatlibrary'],{catalogue:'Those shelves will outlast us if someone maintains an honest catalogue.'}],
 ['lucius-loss','ravenna','loss',['city-lost'],{missing:'We can record the missing families without pretending the losses were small.'}],
 ['lucius-hurt','ravenna','survival',['atlas-hurt'],{sleep:'Even the busiest harbor closes its accounts for a little sleep.'}],
 ['lucius-won','ravenna','legacy',['won'],{bell:'Ring the harbor bell for the hands that kept working throughout.'}],
 ['beatrice-joins','twain-court','twain-court',['road:2'],{
  bench:'A bench of my own sounds richer than a roomful of silk.',
  rule:'I brought the marked rule, but nobody came to tell me what to make.',
  question:'Your doorway seems useful, though I have questions about its maintenance.'}],
 ['beatrice-mastery','twain-court','companion',['own-mastery'],{
  pupils:'The apprentices now improve my patterns, which is exactly what I hoped.',
  craft:'I learned by making mistakes, and they need that freedom too.'}],
 ['beatrice-found','twain-court','foundation',['cities:1'],{shed:'Give the workshop an ordinary door, not a grand ceremonial entrance.'}],
 ['beatrice-expand','twain-court','expansion',['cities-from:2'],{patterns:'Send the new town patterns and let them devise their own tools.'}],
 ['beatrice-discover','twain-court','research',['discoveries-from:1'],{lesson:'Do not keep that clever method behind a schoolroom door.'}],
 ['beatrice-war','twain-court','war',['at-war'],{bread:'The ovens still need tending while the important people issue commands.'}],
 ['beatrice-peace','twain-court','peace',['truce','no-war'],{apron:'A clean apron and uninterrupted afternoon would be a fine celebration.'}],
 ['beatrice-trade','twain-court','trade',['treaty-any'],{makers:'Let their makers exchange patterns with ours, not just finished merchandise.'}],
 ['beatrice-gate','twain-court','gate',['gates-from:2'],{latch:'Someone built that incredible doorway and forgot to provide a simple latch.'}],
 ['beatrice-wonder','twain-court','wonder',['built:greatlibrary'],{diagrams:'Put practical diagrams on the shelves where the youngest workers can reach.'}],
 ['beatrice-loss','twain-court','loss',['city-lost'],{repair:'We should offer the displaced families tools, materials, and somewhere dry.'}],
 ['beatrice-hurt','twain-court','survival',['atlas-hurt'],{chair:'Sit down before your good plans are undone by sheer exhaustion.'}],
 ['beatrice-won','twain-court','legacy',['won'],{workers:'The victory belongs with the workers, not above them on a pedestal.'}],

 // Two turning points that really happened, 476 and 1816, as these people meet them
 ['elian-rome-town','eloi','foundation',['cities:1','earth:roman-crossroads'],{
  young:'Their last emperor was hardly grown, they say, and I like that he was let go.',
  who:'Everyone tells me who has left this place, so I asked who is still here.'},'gibbon'],
 ['elian-rome-crisis','eloi','research',['discoveries-from:1','rome:begun'],{
  make:'The carts have stopped, so I am learning which things we can make ourselves.'},'cassiodorus'],
 ['elian-rome-roads','eloi','rome',['rome:roads'],{
  gravel:'May I carry the gravel, since a road is only a very long welcome?'},'cassiodorus'],
 ['elian-rome-records','eloi','rome',['rome:records'],{
  lamp:'At home nobody wrote down who we were, and then there was nobody to ask.'},'cassiodorus'],
 ['elian-rome-after','eloi','trade',['treaty-any','rome:over','rome:roads'],{
  beans:'Somebody came the whole way along that road just to buy one of my jars.'},'cassiodorus'],
 ['elian-rome-found','eloi','research',['discoveries-from:3','rome:over','rome:records'],{
  name:'I found my own name in the record house, spelled wrong but perfectly safe.'},'cassiodorus'],
 ['mara-rome-road','plateau','expansion',['cities-from:2','earth:roman-crossroads'],{
  straight:'Whoever laid this road met a hill and simply refused to discuss it.'},'cassiodorus'],
 ['mara-rome-pension','plateau','foundation',['cities:1','earth:roman-crossroads'],{
  castle:'They retired the last emperor to a castle with a pension, and I got a medal.'},'gibbon'],
 ['mara-rome-crisis','plateau','expansion',['cities-from:2','rome:begun'],{
  inns:'The inns are shut all along that road, so pack for sleeping in ditches.'},'cassiodorus'],
 ['mara-rome-roads','plateau','rome',['rome:roads'],{
  miles:'Leave the old milestones standing, because walkers like to know how sorry to feel.'},'cassiodorus'],
 ['mara-rome-records','plateau','rome',['rome:records'],{
  survey:'Some poor soul paced out every field in there, so carry those boxes gently.'},'cassiodorus'],
 ['mara-rome-after','plateau','expansion',['cities-from:2','rome:over','rome:roads'],{
  mules:'A mule train passed me going the other way, which I took as applause.'},'cassiodorus'],
 ['sera-rome-drain','barsoom','foundation',['cities:1','earth:roman-crossroads'],{
  older:'That road was old before the empire was, and it still sheds the rain.'},'cassiodorus'],
 ['sera-rome-emperor','barsoom','expansion',['cities-from:2','earth:roman-crossroads'],{
  name:'Their last emperor had the first king’s name, which is a very neat join.'},'gibbon'],
 ['sera-rome-crisis','barsoom','research',['discoveries-from:1','rome:begun'],{
  weeds:'Shrubs in an aqueduct will finish an empire faster than any army could.'},'cassiodorus'],
 ['sera-rome-roads','barsoom','rome',['rome:roads'],{
  layers:'Stone, rubble, gravel, paving, in that order, and speeches when it rains.'},'cassiodorus'],
 ['sera-rome-records','barsoom','rome',['rome:records'],{
  drains:'Save the drawings of the drains, because the drains cannot explain themselves.'},'cassiodorus'],
 ['sera-rome-after','barsoom','research',['discoveries-from:3','rome:over','rome:records'],{
  drawer:'The answer was in a drawer that we rescued, filed under water, where I would look.'},'cassiodorus'],
 ['idris-rome-east','roc','foundation',['cities:1','earth:roman-crossroads'],{
  coast:'The east still has its emperor, they tell me, like a lamp on another coast.'},'gibbon'],
 ['idris-rome-town','roc','expansion',['cities-from:2','earth:roman-crossroads'],{
  throne:'An empire can end before lunch, but the watch still changes at dusk.'},'gibbon'],
 ['idris-rome-crisis','roc','trade',['treaty-any','rome:begun'],{
  guest:'Any merchant who gets through to us now is a guest before a merchant.'},'cassiodorus'],
 ['idris-rome-roads','roc','rome',['rome:roads'],{
  wagon:'Put me on the first wagon out, and let the driver sing if they like.'},'cassiodorus'],
 ['idris-rome-records','roc','rome',['rome:records'],{
  small:'Keep the small names safest, since the great ones are carved on everything already.'},'cassiodorus'],
 ['idris-rome-after','roc','peace',['truce','rome:over'],{
  gate:'Nobody asks who rules the west these days, only whether our gate is open.'},'gibbon'],
 ['elian-summer-sky','eloi','foundation',['cities:1','earth:failed-summer'],{
  colour:'The evenings are such beautiful colours that I keep forgetting to be cold.'},'lyell'],
 ['mara-summer-coat','plateau','expansion',['cities-from:2','earth:failed-summer'],{
  coats:'You say this is summer, so I have worn both my coats to it.'},'lyell'],
 ['sera-summer-sky','barsoom','research',['discoveries-from:1','earth:failed-summer'],{
  upstream:'One far mountain did this, you say, so even the weather has an upstream.'},'lyell'],
 ['idris-summer-sound','roc','foundation',['cities:1','earth:failed-summer'],{
  heard:'They heard that mountain nine hundred miles off, and I doubt that they slept.'},'lyell'],
];
export const COMPANION_LINES=Object.freeze(GROUPS.flatMap(([id,person,trigger,facts,lines,source])=>Object.entries(lines).map(([name,text])=>Object.freeze({id:id+'-'+name,speaker:'companion:'+person,trigger,facts:Object.freeze(facts),text,...(trigger===person?{world:person}:{}),source:SOURCES[source||person]}))));
