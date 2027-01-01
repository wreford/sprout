/* Figures of Fate — The 6:17 Train. State/rules independent of rendering. */
(function(root){
'use strict'
const FIGURES={
 brann:{name:'Brann Flint',short:'Brann',pronouns:'he/him',move:3,hp:5,mp:1,luck:2,material:'Aged pewter',voice:'“My military experience is extensive. Most of it was in a display cabinet.”'},
 ada:{name:'Ada',short:'Ada',pronouns:'she/her',move:3,hp:3,mp:5,luck:3,material:'Crackled porcelain',voice:'“Someone wrote this. Surely someone can unwrite it.”'},
 moth:{name:'Moth',short:'Moth',pronouns:'she/her',move:5,hp:2,mp:2,luck:4,material:'Wire and stitched cloth',voice:'“I’m ninety percent sewing kit. I’ll be fine. Probably.”'},
 rook:{name:'Rook',short:'Rook',pronouns:'he/him',move:2,hp:4,mp:2,luck:2,material:'Carved hardwood',voice:'“I have been a horse for ninety years. I am still not over it.”'}
}
const ITEMS={
 'prop-041':{motionFamily:'slash',name:'Pewter Rapier',note:'Cuts a loose thread or stuck latch.'},
 'prop-044':{motionFamily:'cast',name:'Star Wand',note:'Reveals hidden handwriting (1 MP).'},
 'prop-092':{motionFamily:'brace',name:'Paper Feather',note:'Carry a scout over the plank safely (1 MP, Move ≥ 3).'},
 'prop-043':{motionFamily:'guard',name:'Pewter Buckler',note:'Brace the crossing (1 MP).'},
 'prop-089':{motionFamily:'mark',name:'Blue Chalk',note:'Take a rubbing without magic.'},
 'prop-034':{motionFamily:'listen',name:'Pocketwatch',note:'Listen for the missing beat in the signal.'},
 'prop-022':{motionFamily:'unlock',name:'Railway Key',note:'Open the maintenance crossing, no roll.'},
 'prop-027':{motionFamily:'inspect',name:'Magnifying Glass',note:'Read the minute trace on the sewing table.'},
 'prop-081':{motionFamily:'refuse',name:'Ace of No',note:'Refuse one harmful plank roll each expedition.'},
 'prop-085':{motionFamily:'reroll',name:'Red Wooden Die',note:'Roll the plank once more each expedition.'}
}
const DEFAULT={brann:'prop-041',ada:'prop-044',moth:'prop-092',rook:'prop-043'},START=Object.keys(ITEMS).filter(x=>!['prop-022','prop-027','prop-081','prop-085'].includes(x))
const unique=a=>[...new Set(a)];
let WALK=null,SEWING=false;
function configureSewing(on){SEWING=!!on}
function configureWalk(w){WALK=w||null;return WALK}
function rechargeMove(s,id){if(WALK&&FIGURES[id])s.moves[id]=FIGURES[id].move*WALK.move_unit_m}
function initWalk(s){s.positions={};s.moves={};if(WALK)for(const id of Object.keys(FIGURES)){s.positions[id]=[...WALK.start[id]];rechargeMove(s,id)}}
function segmentDistance(a,b,p){let dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy,t=n?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/n)):0;return Math.hypot(a[0]+t*dx-p[0],a[1]+t*dy-p[1])}
function movePreview(s,id,x,y){
 if(s.pendingFate)return {ok:false,reason:'Decide what to do about the plank roll first.'};
 if(!WALK||s.mode!=='playing'||!s.positions[id]||!Number.isFinite(x)||!Number.isFinite(y))return {ok:false,reason:'Select a figure first.'};
 const a=s.positions[id],b=[x,y],r=WALK.rect,d=Math.hypot(x-a[0],y-a[1]);
 if(x<r[0]||x>r[1]||y<r[2]||y>r[3])return {ok:false,reason:'Stay on the near bank. Use the plank to cross.'};
 if(d<.0015)return {ok:false,reason:'Already there.'};
 if(d>s.moves[id]+1e-8)return {ok:false,reason:'Too far this turn. Take an action to restore Move.'};
 const separation=2*WALK.base_radius+WALK.clearance;
 for(const [other,pos] of Object.entries(s.positions))if(other!==id&&s.actors[other]?.hp>0&&segmentDistance(a,b,pos)<separation-1e-8)return {ok:false,reason:'Another figure blocks the path.'};
 // Guard base is a physical obstacle, not a walkable combat tile.
 if(!s.guard?.resolved&&segmentDistance(a,b,s.guard.pos||WALK.guard_xy)<WALK.base_radius+WALK.guard_radius_m+WALK.clearance-1e-8)return {ok:false,reason:'The sentry blocks the path.'};
 return {ok:true,from:a.slice(),to:b,distance:d,remaining:s.moves[id]-d}
}
function move(s,id,x,y,manual=true){const p=movePreview(s,id,x,y);if(!p.ok)return p;s.positions[id]=p.to.slice();s.moves[id]=Math.max(0,p.remaining);if(manual&&s.onboarding?.active)s.onboarding.moved=true;return p}
function memory(raw){return {collection:unique([...START,...(Array.isArray(raw?.collection)?raw.collection.filter(x=>ITEMS[x]):[])]),wins:Math.max(0,Number(raw?.wins)||0),losses:Math.max(0,Number(raw?.losses)||0),attempts:Math.max(0,Number(raw?.attempts)||0),learnedHem:raw?.learnedHem===true,catWitnessed:raw?.catWitnessed===true,lampOn:raw?.lampOn!==false,cassetteKnown:raw?.cassetteKnown===true}}
function make(raw={}){return {mode:'title',memory:memory(raw),loadout:{...DEFAULT},selected:'brann',panel:'party',flags:{},actors:{},line:null,roll:null,log:[],steps:0,route:null,kindness:null,ending:null,guard:null,positions:{},moves:{},onboarding:{active:false,moved:false},reactions:{},reactionSerial:0,pendingFate:null,fateUsed:{},discoveries:[]}}
function setStarter(s,id,item){if(s.mode!=='title'||!FIGURES[id]||!s.memory.collection.includes(item))return false;let other=Object.keys(s.loadout).find(k=>k!==id&&s.loadout[k]===item);if(other){const old=s.loadout[id];s.loadout[other]=old}s.loadout[id]=item;return true}
function begin(s){s.mode='playing';s.memory.attempts++;s.onboarding={active:!!WALK&&s.memory.attempts===1,moved:false};s.selected='brann';s.actors=Object.fromEntries(Object.keys(FIGURES).map(id=>[id,{hp:FIGURES[id].hp,mp:FIGURES[id].mp,item:s.loadout[id]}]));initWalk(s);s.panel='combat';s.flags={};s.guard={hp:3,max:3,resolved:false,turns:0,pos:WALK?[...WALK.guard_xy]:null};s.roll=null;s.log=[];s.steps=0;s.route=null;s.kindness=null;s.ending=null;s.lastApproach=null;s.lastGuardMove=null;s.reactions={};s.reactionSerial=0;s.pendingFate=null;s.fateUsed={};s.discoveries=[];setLine(s,'Sentry','“Halt! Ticket, please.” Brann: “Excellent. Toy traffic enforcement.”');return true}
function setLine(s,speaker,text){s.line={speaker,text};return s.line}
function note(s,text){s.log.push(text);s.steps++}
function select(s,id){if(s.mode!=='playing'||s.pendingFate||!FIGURES[id])return false;s.selected=id;return true}
function actor(s){return s.actors[s.selected]}
function holder(s,item){return Object.keys(s.actors).find(id=>s.actors[id].item===item)}
function spend(s,id,n){if(!s.actors[id]||s.actors[id].mp<n)return false;s.actors[id].mp-=n;return true}
function itemUse(s,item,mp=0,minMove=0){let id=holder(s,item);return id&&s.actors[id].mp>=mp&&FIGURES[id].move>=minMove?id:null}
function fateHolder(s,item){const id=holder(s,item);return id&&s.actors[id].hp>0&&!s.fateUsed[item]?id:null}
function fateCharge(s,item){return ['prop-081','prop-085'].includes(item)?(s.fateUsed[item]?0:1):null}
function discover(s,item){if(s.memory.collection.includes(item))return false;s.memory.collection.push(item);s.discoveries.push(item);note(s,ITEMS[item].name+' kept permanently in the case.');return true}
function plankFailure(s,who){s.pendingFate=null;s.actors[who].hp=Math.max(0,s.actors[who].hp-2);note(s,FIGURES[who].short+' slipped: '+s.roll.value+' + '+s.roll.luck+' < 7.');const found=discover(s,'prop-085');if(!s.actors[who].hp)return loss(s,FIGURES[who].short+' has fallen under the plank.');setLine(s,FIGURES[who].short,'Ouch. Two hit points gone. '+(found?'A little red die rolled out of the plank. It is in our case for next time.':'We can try again, choose another scout, or use a tool.'));return true}
function plankPending(s,who){s.pendingFate={who,luck:s.roll.luck,first:s.roll.first??s.roll.value};s.roll.fateChoice=true;setLine(s,FIGURES[who].short,'The plank shifts. Two hit points are at stake. But we need not obey that roll.');return true}
function plankAfterRoll(s,who){if(s.roll.success){s.pendingFate=null;return cross(s,s.roll.rerolled?'Plank, second die accepted':'Plank, successful die',FIGURES[who].short)}if(fateHolder(s,'prop-081')||fateHolder(s,'prop-085'))return plankPending(s,who);return plankFailure(s,who)}

function reachFor(s,id='fight-strike'){
 const item=actor(s)?.item;if(id==='fight-prop'){if(item==='prop-044')return .070;if(item==='prop-092'||item==='prop-022')return .085;if(item==='prop-043')return .025}
 return item==='prop-041'?.031:item==='prop-044'?.028:item==='prop-043'?.025:.024
}
function approachPreview(s,id='fight-strike'){
 if(!WALK)return {ok:true,distance:0,reach:Infinity,approach:0,to:null};
 const who=s.selected,a=s.positions[who],g=s.guard.pos,reach=reachFor(s,id),distance=Math.hypot(a[0]-g[0],a[1]-g[1]);
 if(distance<=reach+1e-8)return {ok:true,distance,reach,approach:0,to:a.slice()};
 const angle=Math.atan2(a[1]-g[1],a[0]-g[0]),radius=reach-.0004;
 // Straight line approach is preferred; limited measured side alternatives avoid occupied bases.
 let best=null,near=null;
 for(const offset of [0,15,-15,30,-30,45,-45,60,-60]){
  const a2=angle+offset*Math.PI/180,b=[g[0]+Math.cos(a2)*radius,g[1]+Math.sin(a2)*radius],p=movePreview(s,who,b[0],b[1]);
  if(p.ok&&(!best||p.distance<best.distance))best=p;
  const needed=Math.hypot(a[0]-b[0],a[1]-b[1]);if(!near||needed<near)near=needed;
 }
 return best?{ok:true,distance,reach,approach:best.distance,to:best.to}:{ok:false,distance,reach,approach:near||distance-reach,to:null,reason:'Too far or blocked. Move closer, hold, or choose another figure.'}
}
function approach(s,id){const p=approachPreview(s,id);if(!p.ok)return false;if(p.approach>0){const r=move(s,s.selected,...p.to,false);if(!r.ok)return false;s.lastApproach={from:r.from,to:r.to,distance:r.distance}}else s.lastApproach=null;return true}
function guardAdvance(s,who,maxDistance=.025,reach=.027){
 if(!WALK)return {ok:true,moved:false};const a=s.guard.pos,b=s.positions[who],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<=reach+1e-8)return {ok:true,moved:false};
 const need=Math.min(maxDistance,Math.max(0,d-reach+.0005)),angle=Math.atan2(b[1]-a[1],b[0]-a[0]),r=WALK.rect,sep=WALK.guard_radius_m+WALK.base_radius+WALK.clearance;
 let best=null;
 for(const offset of [0,15,-15,30,-30,45,-45]){
  const t=angle+offset*Math.PI/180,c=[a[0]+Math.cos(t)*need,a[1]+Math.sin(t)*need];if(c[0]<r[0]||c[0]>r[1]||c[1]<r[2]||c[1]>r[3])continue;
  if(Object.entries(s.positions).some(([id,p])=>s.actors[id]?.hp>0&&segmentDistance(a,c,p)<sep-1e-8))continue;
  const dist=Math.hypot(c[0]-b[0],c[1]-b[1]);if(!best||dist<best.dist)best={c,dist};
 }
 if(!best)return {ok:false,moved:false};s.guard.pos=best.c;s.lastGuardMove={from:a.slice(),to:best.c.slice(),distance:Math.hypot(a[0]-best.c[0],a[1]-best.c[1])};return {ok:best.dist<=reach+1e-8,moved:true};
}
function combatPreview(s){if(!s.guard||s.guard.resolved||!actor(s))return null;const who=s.selected,a=actor(s),damage=a.item==='prop-041'?2:1,luckyFaces=Math.min(6,Math.max(0,FIGURES[who].luck));return {damage,luckyFaces,luckyPercent:Math.round(luckyFaces/6*100),counter:a.item==='prop-043'||damage>=s.guard.hp?0:1,guardHp:s.guard.hp,actorHp:a.hp,reach:approachPreview(s,'fight-strike'),propReach:approachPreview(s,'fight-prop')}}
function options(s){
 if(s.mode!=='playing')return [];
 const f=s.flags,p=s.panel,opts=[],opt=(id,label,detail='')=>opts.push({id,label,detail});
 if(s.pendingFate){const ace=fateHolder(s,'prop-081'),red=fateHolder(s,'prop-085');if(ace)opt('fate-refuse','Refuse with the Ace',FIGURES[ace].short+' · 1 use left · no HP lost');if(red)opt('fate-reroll','Try the red die',FIGURES[red].short+' · 1 use left · real new roll');opt('fate-accept','Accept the fall','−2 HP to '+FIGURES[s.pendingFate.who].short);return opts}

 switch(p){
 case 'combat':
  if(!s.guard.resolved){
   const preview=combatPreview(s);
   opt('fight-strike','Strike',preview.damage+' damage · '+preview.luckyPercent+'% chance of +1');if(WALK&&!preview.reach.ok)opt('fight-hold','Hold','Recover movement; sentry advances');
   const item=actor(s).item,n=actor(s).mp;
   if(item==='prop-041'&&n>=1)opt('fight-prop','Parry and feint','1 MP · 2 damage, no counter');
   else if(item==='prop-044'&&n>=1)opt('fight-prop','Dazzle the guard','1 MP · 2 damage, no counter');
   else if(item==='prop-043'&&n>=1)opt('fight-prop','Shield shove','1 MP · 1 damage, no counter');
   else if(item==='prop-092'&&n>=1&&FIGURES[s.selected].move>=3)opt('fight-prop','Feather distraction','1 MP · slip past the guard');
   else if(item==='prop-022')opt('fight-prop','Show railway key','The sentry lets you pass.');
   opt('fight-retreat','Retreat to the case','End this attempt.');
  }break;
 case 'intro' :opt('intro-next','Look at the signal');break;
 case 'party':if((f.signal||f.sewingClue)&&!f['talk-'+s.selected])opt('companion-talk','Talk to '+FIGURES[s.selected].short);break;
 case 'companion':break;
 case 'signal':
  if(!f.signal){opt('signal-read','Read the timetable');if(itemUse(s,'prop-034'))opt('signal-watch','Listen with the pocketwatch','A little secret. No risk.')}
  else {opt('signal-again','Listen to the bell');}
  break;
 case 'water':
  if(!f.water)opt('water-examine','Look closer at the surface');break;
 case 'imprint':
  if(!f.imprint){if(itemUse(s,'prop-044',1))opt('imprint-magic','Reveal the ink with the Star Wand','1 MP');if(itemUse(s,'prop-089'))opt('imprint-chalk','Take a chalk rubbing');opt('imprint-read','Read it in the water','No magic. Watch the reflection.')}break;
 case 'cross':
  if(!f.crossed){let key=itemUse(s,'prop-022');if(key)opt('cross-key','Unlock the maintenance gate','Railway Key · safe');
   if(itemUse(s,'prop-092',1,3))opt('cross-feather','Send a feather-borne scout','1 MP · safe');if(itemUse(s,'prop-043',1))opt('cross-brace','Brace the loose plank','1 MP · safe');
   if(itemUse(s,'prop-041')&&f.water)opt('cross-cut','Cut the loose snag with the rapier','Water clue · safe');
   opt('cross-roll','Risk the plank',s.selected+' · die + Luck ≥ 7'+(f.water?' (water clue +1)':''));}break;
 case 'key':
  if(!f.key)opt('key-discover','Pick up the Railway Key');
  else if(f.pickupPending){opt('key-equip','Give it to '+FIGURES[s.selected].short,'The old item returns to the case.');opt('key-store','Send it to the case','Keep this run’s loadout.')}break;
 case 'sewing-loop':if(!f.sewingClue){opt('sewing-lift','Lift the loose thread','Reveal the note beneath.');if(itemUse(s,'prop-092',1,3))opt('sewing-feather','Lift with the feather',itemUse(s,'prop-092',1,3)==='moth'?'1 MP · Moth can brace the thread.':'1 MP · no pressure on the spool.');if(itemUse(s,'prop-089'))opt('sewing-chalk','Rub the sewn seam with chalk','Leave a visible trace.');if(itemUse(s,'prop-027'))opt('sewing-magnify','Look through the lens','Read the minute stitching.');}break;
 case 'sewing-note':if(!f.sewingNote){opt('sewing-note-read','Read the handwritten note');}break;
 case 'sewing-spool':if(!f.spool){opt('sewing-spool-roll',f.featherGuard?'Turn the braced spool':'Try the loose spool',f.featherGuard?'Moth’s feather holds the thread. Safe.':'A springy thread. Risk 1 HP.');opt('sewing-spool-stop','Leave it alone','No need to risk the spool.');}break;
 case 'sewing-tin':if(!f.lens){opt('lens-discover','Take the tiny magnifying glass');}else if(f.lensPending){opt('lens-equip','Give it to '+FIGURES[s.selected].short,'Send the old object to the case.');opt('lens-store','Send it to the case','Keep this run’s loadout.');}break;
 case 'sewing-cloth':if(!f.seam){if(itemUse(s,'prop-027'))opt('sewing-seam-lens','Inspect the seam through the lens');if(itemUse(s,'prop-089'))opt('sewing-seam-chalk','Trace the seam with chalk');opt('sewing-seam-read','Follow the loose stitch','Learn the hidden hem passage.');}break;
 case 'sewing-ladder':if(!f.ladderSeen)opt('sewing-ladder-read','Inspect the handmade ladder');break;
 case 'sewing-bell':if(!f.bellTalk)opt('sewing-bell-talk',f.sewingNote||s.memory.learnedHem?'Ask Sister Bell about E.A.':'Greet Sister Bell');break;
 case 'sewing-memory':if(!f.sewingMemory)opt('sewing-moth-talk','Ask Moth about E.A.');break;
 case 'village': if(!f.village)opt('village-read','Read the window marks');break;
 case 'cassette':if(!f.cassetteRead)opt('cassette-read','Read the cassette label');break;
 case 'track':
  if(!f.heard){opt('track-wait','Wait for the footsteps');}break;
 case 'passenger':
  if(!f.name){opt('passenger-kind','“What would you like to be called?”');opt('passenger-question','“Why can’t you get off?”');}else if(!f.story){opt('passenger-story','Listen to their story');}
  break;
 case 'final':
  if(f.story){opt('final-refuse','Refuse to roll',f.imprint?'You know a conductor may refuse.':'Break the rule, even without a clue.');
   opt('final-roll','Roll as instructed','The timetable says one name must stay.')}
  break;
 }
 return opts
}
function tutorialTarget(s){
 if(s.mode!=='playing'||!s.onboarding?.active)return null;const f=s.flags;
 if(!s.guard?.resolved)return 'combat';if(!s.onboarding.moved)return 'move';if(!f.signal)return 'signal';if(!f.water)return 'water';if(!f.imprint)return 'imprint';if(!f.crossed)return 'cross';if(!f.key||f.pickupPending)return 'key';if(SEWING&&!f.sewingClue)return 'sewing-loop';if(!f.heard)return 'track';if(!f.story)return 'passenger';return 'final'
}
function available(s){
 if(s.mode!=='playing'||s.pendingFate)return [];
 const f=s.flags;if(!s.guard?.resolved)return [{id:'combat',label:'Hostile sentry',uv:[.80,.54],show:true}];if(s.panel==='intro')return [];
 let o=[{id:'signal',label:'Brass signal',uv:[.747,.337],show:!f.signal||!f.bell}];
 if(s.guard?.resolved){o.push({id:'water',label:'Still water',uv:[.60,.262],show:!f.water},{id:'imprint',label:'Scratched ticket',uv:[.73,.434],show:!f.imprint},{id:'cross',label:'Loose plank',uv:[.641,.203],show:!f.crossed})}
 if(f.crossed){o.push({id:'key',label:'Lost key',uv:[.87,.52],show:!f.key||f.pickupPending},{id:'village',label:'Village windows',uv:[.435,.087],show:!f.village});if(f.key&&!f.pickupPending)o.push({id:'track',label:'Railway beyond the river',uv:[.276,.103],show:!f.heard})}
 if(f.key&&!f.pickupPending&&!f.cassetteRead)o.push({id:'cassette',label:'Old cassette recorder',uv:[.4766,.1201],show:true});if(f.heard)o.push({id:'passenger',label:'The invisible passenger',uv:[.54,.13],show:!f.story})
 if(f.story)o.push({id:'final',label:'The rule on the signal',uv:[.747,.337],show:true});if(SEWING&&f.key&&!f.pickupPending){
  if(!f.sewingClue)o.push({id:'sewing-loop',label:'Loose thread on the sewing table',uv:[.19,.32],show:true});
  if(f.sewingClue){if(!f.ladderSeen)o.push({id:'sewing-ladder',label:'Matchstick ladder',uv:[.7803,.3462],show:true});if(!f.bellTalk)o.push({id:'sewing-bell',label:'Sister Bell',uv:[.40,.55],show:true});if(!f.sewingNote)o.push({id:'sewing-note',label:'Handwritten letter',uv:[.89,.42],show:true});if(!f.spool)o.push({id:'sewing-spool',label:'Tensioned spool',uv:[.07,.29],show:true});if(!f.lens||f.lensPending)o.push({id:'sewing-tin',label:'Open sewing tin',uv:[.17,.23],show:true});if(!f.seam)o.push({id:'sewing-cloth',label:'Stitched hem',uv:[.54,.38],show:true});if(f.sewingNote&&!f.sewingMemory)o.push({id:'sewing-memory',label:'Moth’s little memory',uv:[.54,.38],show:true})}}

 if(f.lensPending)return o.filter(x=>x.id==='sewing-tin');if(f.pickupPending)return o.filter(x=>x.id==='key');const next=tutorialTarget(s);return next?o.filter(x=>x.id===next||(next==='track'&&x.id.startsWith('sewing-'))):o
}
const OPEN_LINES={
 combat:['Sentry','The tin sentry blocks the railway path. No ticket, no passage.'],
 signal:['Rook','Six seventeen. Someone has glued two timetables together. I spent ninety years as a chess knight. This is the worst game of rules I have ever seen.'],
 water:['Moth','Look: ripples, but no feet. Great. A train full of me. Even ghosts have better transport than I do.'],
 imprint:['Ada','There is a ticket-shaped patch on the stone. Someone scrubbed its name away. The glaze remembers what people try to wipe off.'],
 cross:['Brann','The service plank is loose. One of us can scout and return. I would go first, but I’m pewter. I sink like an argument nobody won.'],
 key:['Moth','A railway key! Finally, a bit of metal nobody has tried to stitch into my trousers.'],
 'sewing-loop':['Moth','That looks like my other eye. Ada: “Did you have three eyes?” Moth: “I had plans.” The thread loops around a scrap of paper.'],
 'sewing-note':['Ada','A child’s letter. The pencil has faded, but the folds are still sharp.'],
 'sewing-spool':['Rook','That thread is under tension. I have seen prettier ways to lose an eye.'],
 'sewing-tin':['Moth','There is a little lens in the tin. I think someone used it to sew buttons without stitching their own fingers.'],
 'sewing-cloth':['Ada','The stitch runs beneath the table’s edge. There is a route where nobody drew one.'],
 'sewing-ladder':['Brann','A ladder made of matchsticks. Now that is a proper bit of engineering.'],
 'sewing-bell':['Sister Bell','Put those muddy bases on the cloth and I shall sew them to it. Now, what brings you to my table?'],
 'sewing-memory':['Moth','Do you know why I only have one button eye?'],
 village:['Rook','Every window has a little chalk line. Someone has counted the trains. Either that or these houses have the saddest wallpaper in England.'],
 cassette:['Ada','That is an actual full-size cassette recorder. Someone wrote on a little piece of paper taped to it.'],
 track:['Brann','There it is: the little engine. Its wheels aren’t moving, but we can hear a train arriving. I used to dread orders that came from nowhere. This feels worse.'],
 passenger:['Ada','Someone is here, where the light should fall. Ceramic feet, like mine. No shadow. Have you ever felt the room forgot you were in it?'],
 final:['Rook','The ticket has changed. ROLL ONE DIE. THE LOWEST NAME REMAINS ON BOARD. I have seen pieces sacrificed for a square before. I never liked that rule.']
}
function open(s,id){if(!available(s).some(o=>o.id===id))return false;s.panel=id;s.roll=null;if(id==='sewing-tin'&&s.memory.collection.includes('prop-027')&&!s.flags.lens){s.flags.lens=true;setLine(s,'Ada','The tin is open. Our little lens already belongs to us, wherever we choose to carry it.');return true}let a=OPEN_LINES[id];setLine(s,a[0],a[1]);return true}
function close(s){if(s.mode!=='playing'||s.pendingFate)return false;if(s.flags.pickupPending||s.flags.lensPending||!s.guard?.resolved)return false;s.panel='party';s.roll=null;s.line=null;return true}
function loss(s,reason){s.mode='lost';s.memory.losses++;s.ending=reason;setLine(s,'Moth','The little world goes dark. Moth mutters, ‘Right. Into the carpet again.’ But the case remembers.');return true}
function win(s){discover(s,'prop-081');s.mode='won';s.memory.wins++;s.flags.exitOpened=true;s.flags.escaped=true;note(s,'The timetable releases the basement stair latch. Everyone escapes.');s.ending=s.kindness==='kind'?'The passenger chooses the name Orla. The 6:17 leaves without her. Behind the station, the latch to the basement stairs clicks open. Together you escape into the upstairs light. Moth shuffles aside: “I’ve got room. Admittedly, not much.”':'The passenger steps off the invisible train. The timetable releases the basement stair latch. Nobody is left behind as you climb out together. Rook offers his place in the case: “I’m a horse. I can stand.”';setLine(s,'Ada','You are not a spare piece. We made our own rule. Come with us, Orla.');return true}
function cross(s,route,speaker){s.flags.crossed=true;s.route=route;note(s,'Crossing: '+route);s.panel='cross';setLine(s,speaker,'The scout reaches the far side and returns in one piece. Quite a novelty in this household. Something shines in the stonework: a lost key.');return true}
function clearGuard(s,by,reason,defeat=true){
 s.guard.resolved=true;if(defeat)s.guard.hp=0;s.flags.guardCleared=true;s.flags.guardRoute=reason;note(s,'Sentry: '+reason);
 setLine(s,by,defeat?'The sentry tumbles into the grass. Brann: “I resign from the traffic police.” The signal and plank are now reachable.':'The sentry turns away. You slip onto the railway path. No ticket, no bloodshed, no paperwork.');return true
}
function actInternal(s,id,rng=Math.random){
 if(!options(s).some(o=>o.id===id))return false;
 const f=s.flags;
 switch(id){
 case 'fight-strike':{
  if(!approach(s,id))return false;s.lastGuardMove=null;
  const who=s.selected,a=actor(s),base=a.item==='prop-041'?2:1,d=Math.max(1,Math.min(6,1+Math.floor(rng()*6))),lucky=d+FIGURES[who].luck>=7,damage=base+(lucky?1:0);s.guard.turns++;s.guard.hp=Math.max(0,s.guard.hp-damage);s.roll={value:d,luck:FIGURES[who].luck,success:lucky,rigged:false,combat:true,damage};
  note(s,FIGURES[who].short+' struck the sentry for '+damage+'.');
  if(s.guard.hp===0)return clearGuard(s,FIGURES[who].short,'Defeated the sentry');
  let counter=0;if(!lucky&&a.item!=='prop-043'){const reply=guardAdvance(s,who);counter=reply.ok?1:0;}a.hp=Math.max(0,a.hp-counter);s.roll.counter=counter;
  if(a.hp===0)return loss(s,FIGURES[who].short+' is knocked off the tabletop by the sentry.');
  setLine(s,FIGURES[who].short,'Hit for '+damage+'. '+(counter?'The sentry counters for '+counter+' HP.':'No counter.')+' '+s.guard.hp+' HP left.');return true
 }
 case 'fight-prop':{
  if(!approach(s,id))return false;s.lastGuardMove=null;
  const who=s.selected,a=actor(s),item=a.item;s.roll=null;s.guard.turns++;
  if(item==='prop-022')return clearGuard(s,FIGURES[who].short,'Showed the recovered railway key',false)
  if(!spend(s,who,1))return false;
  if(item==='prop-092')return clearGuard(s,FIGURES[who].short,'Distracted the sentry with a paper feather',false)
  const damage=item==='prop-043'?1:2;s.guard.hp=Math.max(0,s.guard.hp-damage);note(s,FIGURES[who].short+' used '+ITEMS[item].name+' for '+damage+' damage.');
  if(s.guard.hp===0)return clearGuard(s,FIGURES[who].short,'Defeated with a held tool');
  setLine(s,FIGURES[who].short,'The guard staggers. '+damage+' damage, no counter. '+s.guard.hp+' guard HP left.');return true
 }
 case 'fight-hold':{s.lastApproach=null;s.lastGuardMove=null;s.roll=null;s.guard.turns++;const a=guardAdvance(s,s.selected,.015,.027);setLine(s,'Sentry',a.moved?'The sentry closes in. Your movement is restored.':'The sentry cannot pass the other figures. Your movement is restored.');note(s,'Held position');return true}
 case 'fight-retreat':return loss(s,'You retreated before the sentry could catch you. Try a different object next time.');
 case 'companion-talk' :{
 let id=s.selected;f['talk-'+id]=true;s.panel='companion';if(f.sewingClue){const known=f.sewingNote||s.memory.learnedHem;f.companionKnown=!!known;f.companionId=id;const words={brann:known?'E.A. wrote that note when I still wore my original paint. I thought we were only soldiers. Apparently somebody thought we were worth keeping.':'Whoever sewed the red thread must have known how a little thing can hold a world together.',ada:known?'E.A. mended something here. The little stitching has survived longer than the person who made it. I hope she remembers us.':'The thread was laid with purpose. Somebody was trying to tell us something.',moth:known?'E.A. made a stitch that lasted. I like the thought that I am one of those stitches.':'I can hear the spool creak. It sounds like home.',rook:known?'E.A. remembered every name. I think I might have a name that was not originally “horse”.':'This table is the first place I have seen where a broken piece is not automatically discarded.'};note(s,'Spoke with '+FIGURES[id].short+' about sewing clues.');setLine(s,FIGURES[id].short,words[id]);return true}let lines={brann:'I used to be a knight in a cabinet. The boy played battles for hours. One day he asked why I always looked sad. He gave me a red cape so I could look brave. I have been trying to deserve it ever since.',ada:'There is a crack across my face. A girl dropped me, and her father repaired me instead of throwing me away. It is strange to be broken and know someone loved you for long enough to fix it.',moth:'The first thing anyone gave me was an old button. It was from a cardigan and it still smelled of soap. I used to wonder where the rest of the cardigan went. Perhaps every creature in this basement is somebody’s favourite thing, gone missing.',rook:'Rook means smoke in Dutch. My wooden jokes are a fire hazard. Anyway, nobody ever asked if I wanted to be a horse. I did. I just would have liked to be asked.'};note(s,'Spoke with '+FIGURES[id].short);setLine(s,FIGURES[id].short,lines[id]);return true
 }
 case 'intro-next':s.panel='party';s.line=null;note(s,'The 6:17 Train');return true
 case 'signal-read':f.signal=true;note(s,'The signal lists a passenger who never arrives.');setLine(s,'Rook','Every 6:17, a passenger is listed. No name, no arrival, no place to get off. Somebody made a rule and forgot the person caught in it. Look at the water, and that old ticket mark.');return true
 case 'signal-watch':f.signal=true;f.beat=true;note(s,'Pocketwatch: the bell rings a beat too late.');setLine(s,'Ada','The bell is a beat late. My watch hasn’t worked since 1987, so this is its finest hour. The signal is waiting for permission, not time. Read the scratched stone.');return true
 case 'signal-again':f.bell=true;setLine(s,'Brann','The bell says ‘ready’ and then waits. Isn’t it funny? A thing made to tell other things what to do is frightened of being wrong itself.');return true
 case 'water-examine':f.water=true;note(s,'The plank has a loose thread under it.');setLine(s,'Moth','A red thread is tugging the plank. I have professional qualifications in this area; half my leg is exactly that thread. Brace it, cut it, or go above it. Now we know where it slips.');return true
 case 'imprint-magic':spend(s,itemUse(s,'prop-044',1),1);return imprint(s,'Ada')
 case 'imprint-chalk':return imprint(s,'Brann')
 case 'imprint-read':return imprint(s,'Rook')
 case 'cross-key':return cross(s,'Maintenance gate','Rook')
 case 'cross-feather':spend(s,itemUse(s,'prop-092',1,3),1);return cross(s,'Feather scout','Moth')
 case 'cross-brace':spend(s,itemUse(s,'prop-043',1),1);return cross(s,'Braced plank','Brann')
 case 'cross-cut':return cross(s,'Loose snag cut','Brann')
 case 'cross-roll':{
  let who=s.selected,d=Math.max(1,Math.min(6,1+Math.floor(rng()*6))),luck=FIGURES[who].luck+(f.water?1:0),ok=d+luck>=7;s.roll={value:d,luck,success:ok,rigged:false};
  return plankAfterRoll(s,who)
 }
 case 'fate-refuse':{const p=s.pendingFate,id=fateHolder(s,'prop-081');if(!p||!id)return false;s.fateUsed['prop-081']=true;s.pendingFate=null;s.roll.refused=true;s.roll.fateChoice=false;note(s,FIGURES[id].short+' refused the harmful plank roll.');cross(s,'Plank, Ace of No',FIGURES[id].short);setLine(s,FIGURES[id].short,'No. Not this time. The plank holds, and nobody loses a single hit point. The little Ace has done its job.');return true}
 case 'fate-reroll':{const p=s.pendingFate,id=fateHolder(s,'prop-085');if(!p||!id)return false;s.fateUsed['prop-085']=true;const d=Math.max(1,Math.min(6,1+Math.floor(rng()*6)));s.roll={value:d,luck:p.luck,success:d+p.luck>=7,rigged:false,rerolled:true,first:p.first};note(s,FIGURES[id].short+' used the red die for a genuine second roll: '+d+'.');return plankAfterRoll(s,p.who)}
 case 'fate-accept':{const p=s.pendingFate;if(!p)return false;s.roll.fateChoice=false;return plankFailure(s,p.who)}
 case 'key-discover':f.key=true;f.pickupPending=!s.memory.collection.includes('prop-022');if(f.pickupPending){s.memory.collection.push('prop-022');note(s,'Railway Key added permanently to the case.');setLine(s,'Moth',s.onboarding?.active?'One object each. Give the key to a figure or send it straight to the case. If we end up in the carpet, it will still be waiting for us.':'Look at that tiny key. It belongs to us now. If we end up in the carpet again, it will still be waiting in the case. I consider that an excellent pension plan.')}else {note(s,'Key already in the case.');setLine(s,'Moth','Our key! I knew this whole grinding thing would pay off eventually. The secret maintenance route is ours.')}return true
 case 'key-equip':{if(!f.pickupPending)return false;for(const a of Object.values(s.actors))if(a.item==='prop-022')a.item=null;actor(s).item='prop-022';f.pickupPending=false;note(s,'Carrying Railway Key.');setLine(s,FIGURES[s.selected].short,'One hand, one object. I cannot improve on having a hand, so the rest goes in the case.');return true}
 case 'key-store':f.pickupPending=false;note(s,'Key stored in the case.');setLine(s,'Ada','The key is waiting for our next attempt.');return true
 case 'sewing-lift':return sewingClue(s,'ordinary','Moth','Somebody made me because they needed a friend. This note says the train’s rule was written by a child. Perhaps it can be unwritten.');
 case 'sewing-feather':{const h=itemUse(s,'prop-092',1,3);spend(s,h,1);f.featherGuard=h==='moth';}return sewingClue(s,'feather','Moth','The paper feather lifts the loop without tugging the spool. This child knew there was another way to play.');
 case 'sewing-chalk':f.chalkTrace=true;return sewingClue(s,'chalk','Brann','Blue chalk caught in the weave. It says the rule can be unwritten. I am terrible at sewing, but excellent at vandalising a napkin.');
 case 'sewing-magnify':f.magnified=true;return sewingClue(s,'lens','Ada','The stitches are letters. Tiny enough for a ghost to write. The timetable’s rule can be unwritten.');
 case 'sewing-note-read':f.sewingNote=true;f.extraMystery=true;note(s,'Found the child’s note: KEEP THE RED THREAD, E.A. 1984.');setLine(s,'Ada','“KEEP THE RED THREAD. E.A. 1984.” Moth: “I remember those initials. But I can’t remember where.”');return true;
 case 'sewing-spool-stop':f.spool=true;setLine(s,'Rook','Excellent. The only winning move is not to play with the gigantic elastic.');return true;
 case 'sewing-spool-roll':f.spool=true;if(f.featherGuard){f.spoolSafe=true;setLine(s,'Moth','I wedged the feather under the thread. The spool can turn without snapping. Finally, being made of sewing kit has a professional use.');return true}f.spoolSnapped=true;actor(s).hp=Math.max(0,actor(s).hp-1);note(s,'Tensioned spool snapped; −1 HP.');if(!actor(s).hp)return loss(s,'The springy thread knocked '+FIGURES[s.selected].short+' into the carpet.');setLine(s,'Rook','SNAP. One hit point gone. I did specifically mention the eye.');return true;
 case 'lens-discover':f.lens=true;f.lensPending=!s.memory.collection.includes('prop-027');if(f.lensPending){s.memory.collection.push('prop-027');note(s,'Magnifying Glass added permanently to case.');setLine(s,'Moth','A magnifying glass. Now I can investigate my huge number of tiny problems. Equip one figure or send it to the case.');}else setLine(s,'Ada','Our lens is already tucked safely in the case.');return true;
 case 'lens-equip':if(!f.lensPending)return false;actor(s).item='prop-027';f.lensPending=false;note(s,'One held lens equipped; old object returned to case.');setLine(s,FIGURES[s.selected].short,'One object each. The old one can wait in our case.');return true;
 case 'lens-store':f.lensPending=false;note(s,'Lens stored in case.');setLine(s,'Ada','The lens will be ready on the next expedition.');return true;
 case 'sewing-seam-lens':f.magnified=true;return learnHem(s,'lens');
 case 'sewing-seam-chalk':f.chalkTrace=true;return learnHem(s,'chalk');
 case 'sewing-seam-read':return learnHem(s,'ordinary');
 case 'sewing-ladder-read':f.ladderSeen=true;note(s,'Inspected a five-rung matchstick ladder, red cotton and dried glue.');setLine(s,'Moth','Five rungs, red thread, and enough glue to restrain a horse. Somebody built this for people our size. Rook: “Could we not make this about horses?”');return true;
 case 'sewing-bell-talk':f.bellTalk=true;f.bellKnew=!!(f.sewingNote||s.memory.learnedHem);note(s,'Spoke to Sister Bell.');setLine(s,'Sister Bell',f.bellKnew?'E.A. was a child, and very good at repairing things. She is the reason half of us still have legs. If you see her, do not tell her how many of my stitches have come undone.':'I keep the little people mended. I used to sew the sacks for the railway goods. Do not let that ridiculous timetable convince you it owns anybody.');return true;
 case 'sewing-moth-talk':f.sewingMemory=true;setLine(s,'Moth','I think E.A. made me when her grandmother stopped coming downstairs. We were both missing somebody. Whoever sewed me left their initials on the fabric. Ada: “We can look for them together.”');return true;
 case 'village-read':f.village=true;note(s,'The villagers keep count of every vanished train.');setLine(s,'Rook','One chalk notch per train. Five, ten, twenty... these houses remember every night the passenger could not leave. Someone kept count. Someone cared.');return true
 case 'cassette-read':f.cassetteRead=true;s.memory.cassetteKnown=true;note(s,'Tape label: SIDE B / AFTER THE BELL / E.A. 1984.');setLine(s,'Ada','SIDE B. AFTER THE BELL. E.A. 1984. The same initials as the sewing note. No recording plays, but somebody meant for us to find this.');return true;
 case 'track-wait':if(f.pickupPending)return false;f.heard=true;note(s,'The invisible passenger is still waiting.');setLine(s,'Brann',s.memory.cassetteKnown?'The label said after the bell. Wait… there. The little footsteps have stopped. The invisible passenger was waiting for somebody to listen.':'The footsteps stopped. Just a little groove on the platform. No base, no shadow. That does not mean there is nobody there.');return true
 case 'passenger-kind':f.name=true;s.kindness='kind';note(s,'Asked the passenger to choose a name.');setLine(s,'Passenger','A child made me from a broken doll. She called me Number Zero because she had already used the other numbers. I waited for another name. She grew up. I did not.');return true
 case 'passenger-question':f.name=true;s.kindness='question';note(s,'Asked why the passenger could not leave.');setLine(s,'Passenger','They called me Number Zero. A spare piece for a game that needed an extra passenger. The child grew up and the basement forgot her. But the timetable didn’t forget me.');return true
 case 'passenger-story':f.story=true;note(s,'The timetable demands a name remain on board.');setLine(s,'Passenger','Every night the die tells me to stay. I thought if I sat still and followed the rules, somebody would come back. I know I’m only a spare piece. But I’d like to be missed, just once.');return true
 case 'final-refuse':return win(s)
 case 'final-roll':s.roll={value:1,luck:0,success:false,rigged:true};note(s,'The timetable ignored the dice and chose a name.');return loss(s,'The rigged timetable claimed a passenger. A rule that terrible does not deserve another roll.');
 }
 return false
}
// Transient authored physical expressions are deterministic consequences of actual rules,
// not random poses, stats, or saved progression. No separate game action is required.
function react(s,hero,emotion,event){if(!FIGURES[hero]||!s.actors[hero]||s.actors[hero].hp===0)return;s.reactions[hero]={hero,emotion,event,serial:++s.reactionSerial}}
function reactToAction(s,id,who){
 if(id==='fight-strike'&&s.roll?.combat){if(who==='brann')react(s,'brann',s.roll.success||s.guard.resolved?'proud':'worried',s.roll.success||s.guard.resolved?'combat-success':'combat-risk');if(s.guard.resolved)react(s,'rook','pleased','guard-cleared')}
 else if(id==='fight-prop'&&s.guard.resolved){if(who==='brann')react(s,'brann','proud','combat-success');react(s,'rook','pleased','guard-cleared')}
 if(['signal-read','signal-watch'].includes(id))react(s,'ada','concern','timetable-clue');
 if(['imprint-read','imprint-magic','imprint-chalk','cassette-read'].includes(id))react(s,'ada','smile','fate-clue');
 if(['sewing-lift','sewing-feather','sewing-chalk','sewing-magnify','sewing-note-read','lens-discover'].includes(id))react(s,'moth','delighted','sewing-discovery');
 if(id==='sewing-spool-roll'){react(s,'moth',s.flags.spoolSnapped?'anxious':'delighted',s.flags.spoolSnapped?'spool-snap':'spool-safe');react(s,'rook',s.flags.spoolSnapped?'sheepish':'pleased','spool-joke')}
 if(id==='sewing-ladder-read')react(s,'rook','sheepish','ladder-joke');
 if(id==='final-refuse'){react(s,'brann','proud','party-escape');react(s,'ada','smile','party-escape');react(s,'moth','delighted','party-escape');react(s,'rook','pleased','party-escape')}
 if(id==='final-roll'){react(s,'brann','worried','party-rigged');react(s,'ada','concern','party-rigged');react(s,'moth','anxious','party-rigged');react(s,'rook','sheepish','party-rigged')}
}
function act(s,id,rng=Math.random){const who=s.selected,ok=actInternal(s,id,rng);if(ok){s.reactions={};reactToAction(s,id,who);if(s.mode==='playing')rechargeMove(s,who)}return ok}
function imprint(s,speaker){s.flags.imprint=true;note(s,'Ticket reverse: the conductor may refuse the roll.');setLine(s,speaker,'There! A tiny note on the reverse. “The conductor may refuse the roll.” Not a good roll. Not a reroll. Refuse.');return true}
function sewingClue(s,method,who,text){s.flags.sewingClue=true;s.flags.sewingMethod=method;note(s,'Sewing clue: '+method);setLine(s,who,text+' We can reach the station now.');return true}
function learnHem(s,method){s.flags.seam=true;s.flags.hemMethod=method;s.memory.learnedHem=true;note(s,'Learned the hem passage via '+method+'.');setLine(s,'Ada','The seams carry E.A. and the note says 6:17. A loose hem leads straight between tables. Remember it next time, without a roll.');return true}
function useHem(s){if(s.pendingFate||!s.memory.learnedHem||s.onboarding?.active||!s.guard?.resolved||!s.memory.collection.includes('prop-022')||s.flags.pickupPending||s.flags.lensPending)return false;s.flags.crossed=true;s.flags.key=true;s.flags.hemShortcut=true;s.route='Learned hem passage';note(s,'Took the remembered passage, no die.');setLine(s,'Ada','We remember the loose hem. No roll, no plank, no lost key required.');return true}
function toggleRoomLight(s){if(s.mode!=='playing'&&s.mode!=='won')return false;s.memory.lampOn=!s.memory.lampOn;return true}
function observeCat(s){if(s.mode!=='playing'||!s.onboarding?.active||s.flags.catSeen)return false;s.flags.catSeen=true;s.memory.catWitnessed=true;react(s,'moth','anxious','cat-sighting');return true}
function title(s){s.mode='title';s.panel='party';s.line=null;s.roll=null;s.reactions={};s.pendingFate=null;return true}
root.FOF={FIGURES,ITEMS,START,DEFAULT,make,setStarter,begin,configureWalk,configureSewing,tutorialTarget,movePreview,move,reachFor,approachPreview,combatPreview,options,available,select,open,close,act,useHem,observeCat,toggleRoomLight,fateCharge,fateHolder,title}
})(typeof window==='undefined'?globalThis:window)
