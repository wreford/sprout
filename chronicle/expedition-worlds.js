// More worlds beyond the gates. Data only: no rules and no imports.
// Original encounters written from public-domain books, never from later films or games.
// The first two choices cost one relic charge and leave Atlas an errand at home. The third
// costs two and brings a companion home, whose own journey is the goal.
//   family    which relic collection the artifact joins
//   legacy    what the capital gains every turn for good
//   price     gold it takes to choose this
//   boon      a gift at once, as in dimensions.js: food, production, heal or survey, and how much
//   errand    [what, how many, what it pays, how much]; the kinds are in expedition-errands.js
//   spare     the errand to leave instead, when the world no longer holds enough for the first
//   art       a world-specific painting
// A companion's `gift` is what they send home for each `each` of their own work, and `more`
// is what mastery adds to it. `art` borrows one of the four portraits until companion-<id>.
const borrow=file=>Object.freeze({file,index:0,cols:1,rows:1});
const sealWorlds=worlds=>Object.freeze(worlds.map(({companion,...w})=>Object.freeze({...w,note:Object.freeze(w.note),
 choices:Object.freeze(w.choices.map((q,i)=>Object.freeze({...q,...(q.errand?{errand:Object.freeze(q.errand)}:{}),...(q.spare?{spare:Object.freeze(q.spare)}:{}),...(i===2?{charge:2}:{})}))),
 companion:Object.freeze({...companion,stats:Object.freeze(companion.stats),bonus:Object.freeze(companion.bonus)})})));
// This five-world export is the historical default consumed by scenarios.js.
// Its length and contents must never change for unversioned API callers.
export const EXPEDITION_WORLDS=sealWorlds([
 {id:'sampo',name:'The Forge in the North',source:'The Kalevala · collected by Elias Lönnrot, 1849',url:'https://www.gutenberg.org/ebooks/5186',art:borrow('world-sampo-v122.webp'),
  text:'The smith broke four wonders for the harm in them. Now a mill is rising from the coals. One side grinds flour, one grinds coin.',
  note:{title:'What the smith threw back',note:'In the Kalevala the smith makes four wonders first and breaks every one, because each would have done harm. I have seen workshops proud of far worse. I will tell my builders the breaking was the skilled part.'},
  choices:[
   {name:'Take the flour side',detail:'The capital eats well. The coin stays behind.',science:0,gold:0,hp:0,artifact:'Never-empty flour sack',family:'guardian',legacy:'food',boon:'food',amount:14,errand:['farm',3,'food',18]},
   {name:'Take the coin side',detail:'It runs hot. The flour stays behind.',science:0,gold:14,hp:8,artifact:'Coin still warm from the mill',family:'artificer',legacy:'gold',errand:['build',2,'gold',18]},
   {name:'Open the nine locks',detail:'The mill is shut in a mountain. Its keeper wants to leave.',science:3,gold:0,hp:18,artifact:'Splinter of the bright lid',family:'artificer',recruit:'builder'}],
  companion:{name:'Kaisa',role:'Mill keeper',unit:'builder',art:1,stats:[0,0,0,0],gift:{gold:6},more:{gold:6},each:1,journey:'improve',goal:3,objective:'Improvements built',mastery:'The mill turns again',bonus:[0,0,0,0]}},
 {id:'vineta',name:'The City That Needs One Coin',source:'The Wonderful Adventures of Nils · Selma Lagerlöf, 1906',url:'https://www.gutenberg.org/ebooks/10935',art:borrow('world-vineta-v122.webp'),
  text:'This city gets one hour above the sea in every hundred years. Its merchants, close to tears, offer silk for one small coin.',
  note:{title:'One small coin',note:'In Lagerlöf’s story a boy finds the city with nothing in his pockets. One sale to a living person would have kept it above the sea. I have started carrying a coin in my left boot.'},
  choices:[
   {name:'Buy something, anything',detail:'One sale and the city stays above the sea.',science:0,gold:0,hp:0,price:15,artifact:'Bolt of Vineta silk',family:'wayfinder',legacy:'gold',errand:['sign',1,'gold',30],spare:['build',1,'gold',30]},
   {name:'Walk the streets instead',detail:'Keep your money and remember everything.',science:15,gold:0,hp:4,artifact:'Sketches of a drowned city',family:'scholar',errand:['shores',5,'gold',20]},
   {name:'Bring a merchant ashore',detail:'She steps off the quay just in time.',science:2,gold:6,hp:12,artifact:'Green copper penny',family:'guardian',recruit:'scout'}],
  companion:{name:'Marika',role:'Vineta merchant',unit:'scout',art:2,stats:[0,0,0,0],gift:{gold:20},more:{gold:20},each:1,journey:'trade',goal:2,objective:'Courts signed with',mastery:'The coin comes back',bonus:[0,0,0,0]}},
 {id:'redoubt',name:'The Last Lit Place',source:'The Night Land · William Hope Hodgson, 1912',url:'https://www.gutenberg.org/ebooks/10662',art:borrow('world-redoubt-v122.webp'),
  text:'The sun went out long ago. The last people live in one lit pyramid, watched from the dark. Far off, a voice calls for help.',
  note:{title:'The habit of keeping watch',note:'Hodgson’s watchers write down every movement outside the light, night after night, for people not yet born. Most entries say that nothing happened. I read them for an hour and found them the bravest thing in the building.'},
  choices:[
   {name:'Stand a watch',detail:'Learn how they live in the dark.',science:8,gold:0,hp:0,artifact:'Page of the night log',family:'guardian',legacy:'production',errand:['vigil',4,'charge',2]},
   {name:'Answer the voice',detail:'Follow it out of the light. It may not be a person.',science:14,gold:10,hp:16,artifact:'Word that only people can say',family:'wayfinder',errand:['roam',8,'science',18]},
   {name:'Relieve a night watcher',detail:'She has never seen a morning. She would like to.',science:4,gold:0,hp:14,artifact:'Watcher’s spyglass',family:'guardian',recruit:'archer'}],
  companion:{name:'Hesper',role:'Night watcher',unit:'archer',art:1,stats:[1,0,0,8],journey:'guard',goal:10,objective:'Turns on watch in a city',mastery:'She has seen the morning',bonus:[1,0,0,6]}},
 {id:'ladyland',name:'The Gardens of Captured Sunlight',source:'Sultana’s Dream · Rokeya Sakhawat Hossain, 1905',url:'https://digital.library.upenn.edu/women/sultana/dream/dream.html',art:borrow('world-ladyland-v126.webp'),
  text:'In Ladyland, university gardens collect sunlight and draw water from the clouds. Atlas is invited to choose a lesson.',
  note:{title:'Two universities',note:'Rokeya imagined women scholars building a world of captured sunlight and controlled rain in 1905. The gardens are a deliberate answer to conquest: what could a civilisation build if it spent its ingenuity on care instead?'},
  choices:[
   {name:'Study solar heat',detail:'Power the workshops.',science:0,gold:0,hp:0,artifact:'Sunlight collector diagram',family:'artificer',legacy:'production',boon:'production',amount:12,errand:['build',2,'science',24]},
   {name:'Harvest the clouds',detail:'Water for the dry season.',science:6,gold:0,hp:0,artifact:'Rain garden vessel',family:'guardian',legacy:'food',boon:'food',amount:24,errand:['farm',2,'science',18]},
   {name:'Invite Nabila',detail:'A solar engineer.',science:3,gold:0,hp:0,artifact:'University sun seal',family:'scholar',recruit:'builder'}],
  companion:{name:'Nabila',role:'Solar engineer',unit:'builder',art:2,stats:[0,0,2,0],gift:{science:4},more:{science:4},each:1,journey:'improve',goal:4,objective:'Improvements built',mastery:'Light in every workshop',bonus:[0,0,2,0]}},
 {id:'lucian',name:'The Moon of Impossible Stories',source:'True History · Lucian, Francis Hickes translation, 1902',url:'https://www.gutenberg.org/ebooks/45858',art:borrow('world-lucian-v126.webp'),
  text:'A whirlwind has carried an ancient ship to the Moon. Its navigator insists his tale is true, then laughs at Atlas’s notebook.',
  note:{title:'The honest liar',note:'Lucian admitted his voyage was invented before he embarked on it. The Moon kingdoms and the impossible voyage were satire, not astronomy. I think my mapmakers could learn from that sort of honesty.'},
  choices:[
   {name:'Measure the heavens',detail:'Test the navigator’s story.',science:15,gold:0,hp:0,artifact:'Navigator’s lunar astrolabe',family:'scholar',legacy:'science',errand:['heights',3,'science',18]},
   {name:'Sail through the storm',detail:'Map a new route.',science:3,gold:10,hp:10,artifact:'Whirlwind route chart',family:'wayfinder',boon:'survey',amount:4,errand:['roam',6,'charge',2]},
   {name:'Invite Thales',detail:'A gifted navigator.',science:4,gold:0,hp:8,artifact:'Ship’s bronze tally',family:'wayfinder',recruit:'scout'}],
  companion:{name:'Thales',role:'Impossible voyage navigator',unit:'scout',art:0,stats:[1,0,0,0],gift:{science:3},more:{science:3},each:5,journey:'reveal',goal:25,objective:'New hexes charted',mastery:'A chart of honest wonders',bonus:[0,0,0,2]}}
]);
// A separate opt-in batch. Never alter the default legacy export.
export const LATEST_EXPEDITION_WORLDS=sealWorlds([
 {id:'ravenna',name:'The City Between Crowns',source:'Historical inspiration · Ravenna, 476 CE',url:'https://www.cambridge.org/core/books/abs/cambridge-encyclopaedia-of-late-antique-art-and-archaeology/ravenna/F10A0A702AE00A944D823AFF3081D413',art:borrow('world-ravenna-v173.webp'),
  text:'A western emperor has lost his throne. In Ravenna the clerks keep writing, and the harbor still unloads its grain.',
  note:{title:'The ledgers survive the crown',note:'Ravenna remained important under successive governments. A date in a history book can mark a change of rule without marking the end of daily life. In this alternate city, the people keeping the harbor and records alive need a choice, not a prophecy.'},
  choices:[
   {name:'Save the civic rolls',detail:'Keep a city’s knowledge alive.',science:12,gold:0,hp:0,artifact:'Ravenna civic register',family:'scholar',legacy:'science',errand:['build',2,'science',18]},
   {name:'Secure the harbor grain',detail:'Keep grain moving.',science:0,gold:8,hp:6,artifact:'Bronze port tally',family:'guardian',legacy:'food',boon:'food',amount:18,errand:['shores',3,'gold',18]},
   {name:'Escort Lucius',detail:'A harbor registrar chooses a new shore.',science:4,gold:0,hp:8,artifact:'Registrar’s wax seal',family:'wayfinder',recruit:'scout'}],
  companion:{name:'Lucius',role:'Harbor registrar',unit:'scout',art:0,stats:[0,0,0,0],gift:{science:8},more:{science:8},each:1,journey:'trade',goal:2,objective:'Courts signed with',mastery:'A city without borders',bonus:[0,0,0,0]}},
 {id:'twain-court',name:'The Workshop Behind the Crown',source:'A Connecticut Yankee in King Arthur’s Court · Mark Twain, 1889',url:'https://www.gutenberg.org/ebooks/86',art:borrow('world-twain-court-v173.webp'),
  text:'At a court of legends, Atlas finds a workshop and a locked school. The apprentices want a future of their own.',
  note:{title:'Whose progress?',note:'Twain imagined a visitor to Arthur’s court who thought the past could be remade by his own expertise. His satire asks what happens when confidence outruns wisdom. Here, I can help people learn for themselves or leave practical tools in their hands.'},
  choices:[
   {name:'Open the apprentices’ school',detail:'Share the lessons, not the authority.',science:8,gold:0,hp:0,artifact:'Apprentice’s alphabet board',family:'scholar',legacy:'science',errand:['sign',1,'science',24],spare:['build',1,'science',24]},
   {name:'Leave a working pattern',detail:'Give the craftspeople a useful start.',science:0,gold:0,hp:8,artifact:'Pattern wheel of oak',family:'artificer',legacy:'production',boon:'production',amount:20,errand:['build',2,'gold',18]},
   {name:'Invite Beatrice',detail:'A craftswoman wants her own bench.',science:2,gold:0,hp:6,artifact:'Apprentice’s rule',family:'artificer',recruit:'builder'}],
  companion:{name:'Beatrice',role:'Workshop craftswoman',unit:'builder',art:1,stats:[0,0,0,0],gift:{cohesion:2},more:{cohesion:2},each:1,journey:'improve',goal:4,objective:'Improvements built',mastery:'Knowledge in many hands',bonus:[0,0,0,0]}}
]);
export const ALL_EXPEDITION_WORLDS=Object.freeze([...EXPEDITION_WORLDS,...LATEST_EXPEDITION_WORLDS]);
