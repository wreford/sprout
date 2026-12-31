// Presentation only. The caller supplies the actual expeditionChoice preview
// and the reducer receipt; no rule, reward roll or action is recreated here.
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const count=(n,one)=>n+' '+one+(n===1?'':'s');
const join=xs=>xs.filter(Boolean).join(' · ');
export function expeditionRoute(p,{hp,charges,max,legacy='',boon='',gear=null,alreadyAwakened=false}){
 const awaken=p.unlocks&&!alreadyAwakened,locked=hp<=p.hp?'Atlas needs more than '+p.hp+' HP':!p.affordable&&charges>=p.charge&&p.price?'Costs '+p.price+' gold':!p.affordable?'Requires '+count(p.charge,'charge')+' ('+charges+' available)':p.requiresCity?'Settle a city first':'';
 // Same preview fields the reducer already supplies: the injury must be
 // survivable before healing, and an earned resonance refunds one charge.
 const hpAfter=Math.min(100,hp-p.hp+p.heal),chargeAfter=Math.min(max,charges-p.charge+Number(awaken));
 const healthCost=p.hp?'−'+p.hp+' HP':'';
 return {title:p.name,detail:p.detail,artifact:p.artifact,locked,gear,awaken,
  cost:count(p.charge,'charge')+(p.affordable?' → '+chargeAfter+' left':'')+(p.price?' · '+p.price+' gold':''),
  healthRelevant:!!(p.hp||p.heal),legendaryCost:p.legendary?.item?'Spend 1 '+p.legendary.gear+' charge':p.legendary?.companion?p.legendary.companion+' assists':'',
  health:locked&&hp<=p.hp?'−'+p.hp+' HP':join([healthCost,hpAfter+' HP after']),
  rewards:join([p.science?'+'+p.science+' science':'',p.gold?'+'+p.gold+' gold':'',legacy?legacy+'/turn in capital':'',boon,p.legendary?.gem?'+1 Chrono gem':'']),
  family:awaken?'Awaken '+p.family.name+' · '+p.family.effect+' · +1 charge restored':p.family.name+' collection · '+count(p.family.count+1,'relic')};
}
export function expeditionGearText(gear){
 return gear?join([gear.rarity+' '+gear.name,gear.equipment?(gear.slot+' · '+gear.detail+(gear.replaces?' · replaces '+gear.replaces:'')):count(gear.size,'space'),gear.trait==='travelling-forge'?'+'+gear.power+' production in any owned city':gear.buildsLand?'Build one land improvement without a builder':'',gear.gemAward?'Chrono gem':'']):''
}
export function expeditionScreenHtml({art,world,hp,charges,max,routes,tile,packAvailable=false,equipment=false}){
 return '<section class="dimension-content expedition-page" aria-label="Gate expedition">'+art+
  '<header class="expedition-head"><small>BEYOND THE GATE</small><h2>'+escape(world.name)+'</h2></header>'+
  '<div class="expedition-status" aria-label="Atlas expedition status"><span><b>'+escape(hp)+'/100</b> HP</span><span><b>'+escape(charges)+'/'+escape(max)+'</b> charges</span><small>One path · uses all moves</small></div>'+
  (packAvailable?'<label class="expedition-pack-choice"><input type="checkbox" id="expedition-pack-now"><span>'+(equipment?'Equip recovered gear <small>Replaced item goes to Sanctuary</small>':'Pack gear if it fits <small>Otherwise saved for later</small>')+'</span></label>':'')+
  '<div class="expedition-paths">'+routes.map((r,i)=>'<button class="choice dimension-choice expedition-path'+(r.legendary?' legendary-path':'')+'" data-do="expedition-choose" data-id="'+escape(tile)+'" data-choice="'+(r.choice??i)+'" '+(r.legendary?'data-legendary="1" ':'')+(r.locked?'disabled':'')+'>'+
   '<span class="expedition-path-head"><strong>'+escape(r.title)+'</strong><small>'+escape(r.cost)+'</small></span>'+
   '<small class="expedition-artifact">Artifact: '+escape(r.artifact)+'</small>'+
   '<small class="expedition-rewards">'+escape(r.rewards||'Artifact reward')+(r.healthRelevant!==false?' · <span class="expedition-health">'+escape(r.health)+'</span>':'')+'</small>'+
   '<small class="expedition-gear">'+(r.gear?'Gear: '+escape(expeditionGearText(r.gear)):'')+'</small>'+
   (r.legendaryCost?'<small class="expedition-special-cost">'+escape(r.legendaryCost)+'</small>':'')+
   (r.awaken?'<small class="expedition-family awake">'+escape(r.family)+'</small>':'')+
   (r.locked?'<small class="expedition-locked">Locked: '+escape(r.locked)+'</small>':'')+'</button>').join('')+'</div>'+
  '<details class="expedition-lore"><summary>Route stories &amp; world notes</summary><dl class="expedition-stories">'+routes.map(r=>'<dt>'+escape(r.title)+'</dt><dd>'+escape(r.detail)+(r.awaken?'':' · '+escape(r.family))+'</dd>').join('')+'</dl><p>'+escape(world.text)+'</p><small class="expedition-source">Inspired by <a href="'+escape(world.url)+'" target="_blank" rel="noopener">'+escape(world.source)+'</a>.</small></details></section>'
}
// A successful return uses the actual recorded artifact, gear disposition
// after the reducer, and the actual remaining health/charge. No extra dialog.
export function expeditionReceiptText({record,gear=null,packed=false,available=false,stashed=false,family='',gemsGained=0,hp,charges}){
 if(!record)return '';
 const receipt=gear?gear.rarity+' '+gear.name+(packed?(gear.equipment?' equipped':' packed'):stashed?' stored':available?' saved for later':' recovered'):'';
 return join([(record.legendary?'Legendary · ':'')+'Recovered '+record.artifact,receipt,family?family+' awakened':'',gemsGained?'+'+count(gemsGained,'Chrono gem'):'',hp+' HP · '+count(charges,'charge')+' left'])
}

// Optional follow-up appears only in the journal after its catalogue is earned.
export function museumRecordHtml(q){
 if(!q)return '';
 if(q.published)return ''; // The earned Atlas journal entry is the permanent display.
 return '<section class="atlas-journal-entry museum-quest"><div style="width:100%"><h3>Open a public museum</h3><p class="small-note">Share the catalogue in a library. Keep the artifact.</p><button class="choice" data-do="publish-museum" '+(q.ready?'':'disabled')+'><span>Publish catalogue</span><small>'+escape(q.cost)+' gold → +'+escape(q.reward)+' culture</small></button>'+(q.reason?'<small class="small-note">'+escape(q.reason)+'</small>':'')+'</div></section>'
}
