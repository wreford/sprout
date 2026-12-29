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
//   art       a borrowed picture until the world has its own, world-<id>
// A companion's `gift` is what they send home for each `each` of their own work, and `more`
// is what mastery adds to it. `art` borrows one of the four portraits until companion-<id>.
const borrow=file=>Object.freeze({file,index:0,cols:1,rows:1});
export const EXPEDITION_WORLDS=Object.freeze([
 {id:'sampo',name:'The Forge in the North',source:'The Kalevala · collected by Elias Lönnrot, 1849',url:'https://www.gutenberg.org/ebooks/5186',art:borrow('atlas-forge-v41.webp'),
  text:'The smith broke four wonders for the harm in them. Now a mill is rising from the coals. One side grinds flour, one grinds coin.',
  note:{title:'What the smith threw back',note:'In the Kalevala the smith makes four wonders first and breaks every one, because each would have done harm. I have seen workshops proud of far worse. I will tell my builders the breaking was the skilled part.'},
  choices:[
   {name:'Take the flour side',detail:'The capital eats well. The coin stays behind.',science:0,gold:0,hp:0,artifact:'Never-empty flour sack',family:'guardian',legacy:'food',boon:'food',amount:14,errand:['farm',3,'food',18]},
   {name:'Take the coin side',detail:'It runs hot. The flour stays behind.',science:0,gold:14,hp:8,artifact:'Coin still warm from the mill',family:'artificer',legacy:'gold',errand:['build',2,'gold',18]},
   {name:'Open the nine locks',detail:'The mill is shut in a mountain. Its keeper wants to leave.',science:3,gold:0,hp:18,artifact:'Splinter of the bright lid',family:'artificer',recruit:'builder'}],
  companion:{name:'Kaisa',role:'Mill keeper',unit:'builder',art:1,stats:[0,0,0,0],gift:{gold:6},more:{gold:6},each:1,journey:'improve',goal:3,objective:'Improvements built',mastery:'The mill turns again',bonus:[0,0,0,0]}},
 {id:'vineta',name:'The City That Needs One Coin',source:'The Wonderful Adventures of Nils · Selma Lagerlöf, 1906',url:'https://www.gutenberg.org/ebooks/10935',art:borrow('atlas-maritime-v61.webp'),
  text:'This city gets one hour above the sea in every hundred years. Its merchants, close to tears, offer silk for one small coin.',
  note:{title:'One small coin',note:'In Lagerlöf’s story a boy finds the city with nothing in his pockets. One sale to a living person would have kept it above the sea. I have started carrying a coin in my left boot.'},
  choices:[
   {name:'Buy something, anything',detail:'One sale and the city stays above the sea.',science:0,gold:0,hp:0,price:15,artifact:'Bolt of Vineta silk',family:'wayfinder',legacy:'gold',errand:['sign',1,'gold',30],spare:['build',1,'gold',30]},
   {name:'Walk the streets instead',detail:'Keep your money and remember everything.',science:15,gold:0,hp:4,artifact:'Sketches of a drowned city',family:'scholar',errand:['shores',5,'gold',20]},
   {name:'Bring a merchant ashore',detail:'She steps off the quay just in time.',science:2,gold:6,hp:12,artifact:'Green copper penny',family:'guardian',recruit:'scout'}],
  companion:{name:'Marika',role:'Vineta merchant',unit:'scout',art:2,stats:[0,0,0,0],gift:{gold:20},more:{gold:20},each:1,journey:'trade',goal:2,objective:'Courts signed with',mastery:'The coin comes back',bonus:[0,0,0,0]}},
 {id:'redoubt',name:'The Last Lit Place',source:'The Night Land · William Hope Hodgson, 1912',url:'https://www.gutenberg.org/ebooks/10662',art:borrow('atlas-breakthrough-v72.webp'),
  text:'The sun went out long ago. The last people live in one lit pyramid, watched from the dark. Far off, a voice calls for help.',
  note:{title:'The habit of keeping watch',note:'Hodgson’s watchers write down every movement outside the light, night after night, for people not yet born. Most entries say that nothing happened. I read them for an hour and found them the bravest thing in the building.'},
  choices:[
   {name:'Stand a watch',detail:'Learn how they live in the dark.',science:8,gold:0,hp:0,artifact:'Page of the night log',family:'guardian',legacy:'production',errand:['vigil',4,'charge',2]},
   {name:'Answer the voice',detail:'Follow it out of the light. It may not be a person.',science:14,gold:10,hp:16,artifact:'Word that only people can say',family:'wayfinder',errand:['roam',8,'science',18]},
   {name:'Relieve a night watcher',detail:'She has never seen a morning. She would like to.',science:4,gold:0,hp:14,artifact:'Watcher’s spyglass',family:'guardian',recruit:'archer'}],
  companion:{name:'Hesper',role:'Night watcher',unit:'archer',art:1,stats:[1,0,0,8],journey:'guard',goal:10,objective:'Turns on watch in a city',mastery:'She has seen the morning',bonus:[1,0,0,6]}}
].map(({companion,...w})=>Object.freeze({...w,note:Object.freeze(w.note),
 choices:Object.freeze(w.choices.map((q,i)=>Object.freeze({...q,...(q.errand?{errand:Object.freeze(q.errand)}:{}),...(q.spare?{spare:Object.freeze(q.spare)}:{}),...(i===2?{charge:2}:{})}))),
 companion:Object.freeze({...companion,stats:Object.freeze(companion.stats),bonus:Object.freeze(companion.bonus)})})));
