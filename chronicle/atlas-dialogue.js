// Original, first-person dialogue for Atlas. Content authors: add lines keyed
// by real event or world; 8–16 words is ideal. No borrowed adaptation dialogue,
// no unearned achievements, no names in unexplored territory, no repeated
// turn filler. Variants select deterministically by seed and event, not time.
import {emotionArt} from './atlas-emotions.js';
import {DIMENSIONS} from './dimensions.js?v=96-journeys';
import {CLASSIC_ERRANDS} from './classic-errands.js';
import {MUSEUM_LINE} from './porcelain-museum.js';
// These lines stay in Atlas's optional journal. They only follow a real, paid
// deed; no extra scene, notification, turn requirement or borrowed quotation.
const CLASSIC_REFLECTIONS=Object.freeze({
 eloi:["The old machine taught us something useful. The new work belongs to them.","These seeds have taken root. Perhaps the gardens of Wells's world will survive here."],
 hollow:["Verne's hidden sea gave us another way to read the land beneath our feet.","The stones here have their own story, even without a cavern's impossible light."],
 atlantis:["The drawing has become a building. Someone here will improve what I brought back.","The bronze market taught me that a treasure matters only when put to use."],
 selenite:["A world without sunlight taught us to pay closer attention to our own.","The builders found a way to use the lesson without needing the Moon."],
 porcelain:["The museum's silence was a warning. We can still leave a record worth finding.","We brought home more than a fragment. The craft is alive in new hands."],
 farther:["I saw a dying horizon. This one is still full of things to learn.","The far shore is millions of years away, yet the little green shoots feel familiar."],
 blazing:["The garden beyond the ice was not a miracle. Someone learned how to keep it alive.","Cavendish imagined a different way to govern. We found something worth trying here."]
});
// These seven journeys have a quest even without the classic-quest option.
const EXPEDITION_REFLECTIONS=Object.freeze({
 sampo:["Flour from the impossible mill taught our farmers what abundance could mean.","The coin was never the real invention. It was knowing what to build."],
 vineta:["One coin saved a city. Our own bargain keeps a smaller promise alive.","I carry the drowned city's coastlines in a map that will not drown."],
 redoubt:["We kept the watch. Someone else will stand here when I am gone.","I followed the voice into the dark and returned with a lesson, not an answer."],
 ladyland:["Rokeya imagined sunlight doing our work. Our builders have begun a little of that.","The rain gardens are ours now. It feels good to borrow wisdom instead of power."],
 lucian:["I measured our own sky against the sailor's tale. Wonder survived the comparison.","A route learned from a story becomes useful only when you walk it."],
 ravenna:["Their ledgers survived a throne. Our cities have begun to keep something worth recording.","I counted new shores and remembered the hands bringing grain into Ravenna."],
 'twain-court':["A school matters when knowledge can travel without its teacher. Today it did.","The pattern is no longer mine. The craftspeople can make it better."]
});
const lines=Object.freeze({
 harvest:['The sky has forgotten summer. We must remember how to share.','The gate cannot ripen the wheat. Our choices matter now.'],
 harvestReserve:['The storehouse has never looked so much like a promise.'],
 harvestTrade:['The ships carry more than grain. They carry the courage to trust strangers.'],
 harvestEnd:['The sun is returning. I hope we remember who kept us alive.'],
 arrival:['The compass still points north. The gate points somewhere else.','I know the stars, but not the names people give them here.','The doorway went silent. That does not mean it is dead.'],
 foundation:['A roof, a hearth, a name. Perhaps I can begin again.','They asked where I came from. Today they ask where we are going.'],
 expansion:['The roads are getting longer. My idea of home is getting larger.','One city was an accident. Two are a choice.'],
 gate:['The stone remembers my touch. I wonder what else it remembers.','The door was waiting. I am beginning to wonder for whom.'],
 dimension:['A story I once read was waiting on the other side.','This place is not a memory. It is quite terribly real.'],
 research:['Knowing something and teaching it are very different things.','We have made tomorrow a little less mysterious.'],
 writing:['Ink survives the hand that holds the pen. I should write everything down.','They have begun to write their own history. It should not be mine alone.'],
 astronomy:['I knew what the stars were called. Here, they had different names.','If the heavens remember another world, the doorway might remember mine.'],
 electricity:['The first spark made the stone hum. I felt it in my bones.','For a moment I heard something I thought I had left behind.'],
 command:['I cannot lead them home, but I can stand beside them.','Courage is contagious. So is fear. I must be careful which I carry.'],
 opening:['Every small choice feels larger when I know how much history it might change.','I have only guesses about tomorrow. These people have to live in it.'],
 observatory:['The astronomers left a question in the stone. I wish I could ask them what they saw.','Someone asked the sky a question long before me. I want to know what they learned.'],
 archiveWry:['The script is a thousand years old. Its author still seems to have been in a hurry.','A thousand years from now, someone will complain about my handwriting too.'],
 resting:['For tonight, the road can wait. My bones have earned a quiet hour.','It is difficult to admit how tired I am. The gate will still be there tomorrow.'],
 peril:['I wanted to turn back. I took one more step anyway.','It is strange how small a doorway seems when one is halfway through it.'],
 recovery:['I have my breath back. It feels good to sit still and be alive.','For once, I am grateful simply to be here.'],
 survival:['A narrow escape. I should not mistake luck for immortality.','I have survived worse than this. That does not make me invincible.'],
 loss:['A city is not a mark on a map. It is a thousand ordinary lives.','I know what history calls a defeat. I know what it costs now.'],
 war:['I thought knowing history would let me avoid its mistakes. Not this time.','The hardest part of time travel is not repeating the worst of it.'],
 peace:['For once, the door that opened was not made of stone.','We have been given time. Let us make something worth keeping.'],
 court:['The best things exchanged at court never fit in a satchel.','Every new chart carries a little of the stranger who drew it.'],
 trade:['Roads, promises, and a little trust. The oldest inventions still work.'],
 wonder:['I remember ruins of things like this. Here, they are brand new.','Perhaps someone will find this stone long after we are gone.'],
 companion:['I cannot carry every person through the gate. That is the cruelest rule.','Their skill is not a gift from my century. They earned it themselves.'],
 vow:['Words are easy to bring through the gate. Keeping them is harder.'],
 civic:['A civilization is what its people agree matters. These choices will outlive me.'],
 echo:['An answer from a life I never lived. I wonder what she chose.'],
 legacy:['Every world changes me. Perhaps that is what the gate was for.','The book does not know what happens next. Neither do I.'],
 flatland:['I tried drawing a staircase. The third step went somewhere impossible.'],
 blazing:['The ice should frighten me. It is the warmth of the palace that does.'],
 borderland:['The house stood still while the stars moved around it like water.'],
 purple:['A lamp was still burning. I could not tell who had left it for me.'],
 eloi:['A perfect garden can hide a terrible machine. Wells was not entirely joking.'],
 hollow:['Verne wrote of a hidden sea. I wish he could have seen it.'],
 plateau:['Doyle was right about one thing. A map can never contain the whole world.'],
 wonderland:['Carroll would have laughed at my attempts to measure the doorway.'],
 barsoom:['The canals were the work of thousands, not the miracle of one traveller.'],
 atlantis:['The harbour walls will need more than pride to hold back the sea.'],
 laputa:['The scholars understand the sky. The carpenter understands the roof.'],
 selenite:['I wonder how a person born underground would imagine sunlight.'],
 roc:['The sailor’s impossible story suddenly seems almost restrained.'],
 emerald:['The people here know the difference between a trick and a promise.'],
 erewhon:['The silent workshops were not destroyed. Someone chose to close them.'],
 circe:['Every shore offers a reason to stop. Homer understood that much.'],
 sampo:["The smith's greatest skill was knowing what not to make.","Lönnrot's mill makes flour and coin. Which does a hungry city need?"],
 vineta:["Lagerlöf gave the city a price of one small coin. What a terrible bargain.","I found a city borrowing an hour from the sea. No clock could save it."],
 redoubt:["Hodgson imagined the last light. I found ordinary people still keeping watch.","They are not waiting for a hero. They are waiting for morning."],
 ladyland:["Rokeya imagined gardens powered by the sun, not an empire powered by fear.","The scholars here collect sunlight and rain. I wish more kings studied gardening."],
 lucian:["Lucian confessed he was making things up. I trust him more for that.","I met a sailor on the Moon. He asked me to check his figures."],
 ravenna:["The crown changed hands. The harbor did not stop work.","Rome fell in the books I read. Here, the clerks still have tomorrow's work."],
 'twain-court':["Twain knew a clever visitor could still be a fool. I should remember that.","A school behind a castle gate is worth more than the castle."]
})
export const ATLAS_DIALOGUE=lines
function hash(text){let h=2166136261;for(const c of String(text))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
export function voiceLine(seed,key,kind){const choices=lines[kind];return choices?.[hash(seed+':'+key)%choices.length]??null}
const alive=s=>(s.units||[]).some(u=>u.type==='traveler')
export function snapshotThoughts(s,G){
 if(!s||!alive(s))return []
 const q=[],add=(key,kind,title,art,turn=null)=>{const text=voiceLine(s.seed,key,kind);if(text)q.push({key,kind,title,art,text,turn})}
 if(s.harvestCrisis){add('harvest','harvest','The summer that failed','summer-failed-v99.webp',1);if(s.harvestCrisis.choice)add('harvest-choice',s.harvestCrisis.choice==='reserve'?'harvestReserve':'harvestTrade','A choice for the harvest','summer-failed-v99.webp',s.harvestCrisis.chosenTurn);if(s.turn>s.harvestCrisis.ends)add('harvest-end','harvestEnd','The returning summer','summer-failed-v99.webp',s.harvestCrisis.ends+1)}
 if(s.arrival)add('arrival','arrival','An unfamiliar sky','atlas-gate-v29.webp',1)
 if(s.cities?.length)add('foundation','foundation','A place to begin',emotionArt('relief'))
 if(s.cities?.length>=2)add('expansion','expansion','A larger home','atlas-domestic-commerce-v60.webp')
 if(s.attunedGates?.length)add('gate','gate','The stone remembers','atlas-gate-v29.webp')
 const cutoff=G.ERAS.findIndex(e=>e.id===s.scenario?.era),inherited=new Set((s.techs||[]).slice(0,s.openingTechBase??0))
 for(const tech of ['writing','astronomy','electricity']){
  const t=G.techById(tech)
  if(!s.landing&&!inherited.has(tech)&&s.techs?.includes(tech)&&cutoff<=G.ERAS.findIndex(e=>e.id===t?.era))add('tech:'+tech,tech,t.name,tech==='astronomy'?emotionArt('wonder'):'atlas-research-v29.webp')
 }
 for(const e of s.expeditions||[]){const w=G.DIMENSIONS.find(x=>x.id===e.world);if(!w)continue;const art=G.dimensionImage(w),picture=art?.cols===1?art.file:'atlas-gate-v29.webp';add('world:'+e.world,lines[e.world]?e.world:'dimension',w.name,picture,e.turn);
  if(e.world==='porcelain'&&Number.isInteger(e.museum?.turn))q.push({key:'museum:porcelain',kind:'dimension',title:'A museum for everyone',art:picture,text:MUSEUM_LINE,turn:e.museum.turn});
  const receipt=e.boon?.errand,classic=s.classicErrands===1&&Object.hasOwn(CLASSIC_ERRANDS,e.world)?CLASSIC_REFLECTIONS[e.world]?.[e.choice]:null;
  const copy=classic||(Object.hasOwn(EXPEDITION_REFLECTIONS,e.world)?EXPEDITION_REFLECTIONS[e.world]?.[e.choice]:null);
  if(copy&&Number.isInteger(receipt?.turn)&&receipt.turn<=s.turn&&receipt.done>=receipt.need)q.push({key:'errand:'+e.world,kind:'errand',title:'A lesson brought home · '+w.name,art:picture,text:copy,turn:receipt.turn});
 }
 // A mystery does not become a memory merely because the ruin was seen.
 const found=(s.fieldFinds||[]).filter(f=>f.kind==='observatory'&&Number.isInteger(f.resolved)&&f.resolved<=s.turn&&Number.isInteger(f.choice)&&f.choice>=0&&f.choice<=2).sort((a,b)=>a.resolved-b.resolved)[0];
 if(found)add('first-observatory','observatory','The silent observatory',emotionArt('wonder'),found.resolved);
 // Only the actual tablet-translation route earns this wry archive reflection.
 // The pictured cat is incidental art, not a claimed companion or a game event.
 const translated=(s.fieldFinds||[]).filter(f=>f.kind==='archive'&&f.choice===0&&Number.isInteger(f.resolved)&&f.resolved<=s.turn).sort((a,b)=>a.resolved-b.resolved)[0];
 if(translated)add('first-translated-archive','archiveWry','The handwriting of centuries',emotionArt('playful-stoic'),translated.resolved);
 for(const e of s.companionMoments||[])add('companion:'+e.companion,'companion',e.title||'A companion finds mastery','atlas-companion-mastery-v66.webp',e.turn)
 for(const e of s.chapters||[]){add('project:'+e.key,'wonder',e.city?e.city+' · '+e.key:'A great undertaking',e.key==='observatory'?emotionArt('wonder'):'atlas-wonder-v29.webp',e.turn)}
 const courtVisits=s.courtVisits||s.envoyVisits||[];if(courtVisits.length)add('court','court','A letter from another court','envoy-exchange-v105.webp',courtVisits[0].turn);
 if(s.domesticTrade||s.maritimeTrade)add('trade','trade','The roads between us','atlas-trade-v29.webp',s.domesticTrade?.turn??s.maritimeTrade?.turn)
 if(s.vows?.last)add('vow:'+s.vows.last.kind,'vow','A promise','atlas-vow-v72.webp',s.vows.last.turn)
 if(s.culture?.completed?.length)add('civic','civic','The values we choose','civic-governance-v89.webp')
 if(s.log?.some(l=>l.text.startsWith('Temporal echo:')))add('echo','echo','A life I never lived','atlas-gate-v29.webp')
 if(s.victory||s.campaign?.achieved)add('legacy','legacy','The shape of a life','atlas-legacy-v29.webp',s.campaign?.resultTurn??s.turn)
 return q
}
export function changeThoughts(before,after){
 if(!before||!alive(after))return []
 const q=[],add=(key,kind,title,art)=>q.push({key,kind,title,art,turn:after.turn,text:voiceLine(after.seed,key,kind)})
 if(before.cities?.some(c=>!after.cities?.some(n=>n.id===c.id)))add('first-loss','loss','The price of a city',emotionArt('fierce-tears'))
 if(after.rivals?.some((r,i)=>r.war&&!before.rivals?.[i]?.war))add('first-war','war','The past repeats','atlas-rally-v65.webp')
 if(after.rivals?.some((r,i)=>!r.war&&!r.defeated&&before.rivals?.[i]?.war))add('first-peace','peace','A quiet morning',emotionArt('relief'))
 const hero=after.units.find(u=>u.type==='traveler'),old=before.units?.find(u=>u.id===hero.id)
 // A risky returned expedition needs a genuine new receipt and an observable
 // wound. A safe expedition, mere route suggestion, or inherited record cannot
 // claim fear. Share the same first-danger key with a severe actual wound.
 const hardReturn=old&&old.hp-hero.hp>=8&&(after.expeditions||[]).some(r=>
  Number.isInteger(r.turn)&&r.turn>=before.turn&&r.turn<=after.turn&&Number.isInteger(r.choice)&&
  DIMENSIONS.find(w=>w.id===r.world)?.choices[r.choice]?.hp>0&&
  !(before.expeditions||[]).some(e=>e.world===r.world&&e.tile===r.tile&&e.turn===r.turn));
 if(hero.hp<=35&&old?.hp>35)add('first-danger','survival','A narrow escape',emotionArt('scared-resilient'));
 else if(hardReturn)add('first-danger','peril','A costly crossing',emotionArt('scared-resilient'));
 else if(after.turn>before.turn&&old?.hp<70&&hero.hp<70&&(old.held||old.standingFortify)&&(hero.held||hero.standingFortify))add('first-injured-rest','resting','A moment to rest',emotionArt('weariness'));
 if(old?.hp<=35&&hero.hp>=70)add('first-recovery','recovery','Time to breathe',emotionArt('relief'))
 return q
}
// The active branch alone; shared history may be truncated, so undated
// remembered facts are not falsely dated at the oldest retained snapshot.
export function journalThoughts(archive,G){
 const book=archive?.branches?.[archive.active],history=book?.history??[],seen=new Map()
 for(let i=0;i<history.length;i++){
  const s=history[i],prior=history[i-1]
  for(const entry of [...snapshotThoughts(s,G),...changeThoughts(prior,s)])if(!seen.has(entry.key))seen.set(entry.key,{...entry,turn:entry.turn??(i>0?s.turn:null)})
 }
 return [...seen.values()].reverse()
}
export function eventThought(event,s,seen=new Set(),lastTurn=-Infinity){
 if(!alive(s)||!event||event.turn-lastTurn<3)return null
 const kind=event.kind==='dimension'?(lines[event.world]?event.world:'dimension'):event.kind==='research'?(lines[event.tech]?event.tech:'research'):event.kind==='companion-mastery'?'companion':event.kind==='chapter'?'wonder':event.kind==='hero-command'?'command':event.kind==='city-state'?'trade':event.kind==='resource-accord'||event.kind?.includes('commerce')?'trade':event.kind==='opening-find'?'opening':event.kind
 const key=event.kind==='dimension'?'world:'+event.world:event.kind==='research'?'tech:'+event.tech:event.kind==='chapter'?'project:'+event.chapter:event.kind==='companion-mastery'?'companion:'+event.companion:kind
 if(seen.has(key)||!lines[kind])return null
 return {key,text:voiceLine(s.seed,key,kind)}
}
export function latestThought(s,G){return snapshotThoughts(s,G).at(-1)??null}
