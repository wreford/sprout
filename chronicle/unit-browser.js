import {unityText} from './cohesion-view.js';
import {companionPortrait,portraitPosition,companionFigureCard} from './companion-portraits.js';
// A reference catalog, not a second roster or rules table. The live rules supply
// costs, unlocks, movement, combat and variants; the browser never commits orders.
import {UPGRADES,ARMS,EXPANDED_ARM_KEYS,armyKeys} from './military.js?v=92-culture'
import {signatureAtlas,rulerInRoster} from './leaders.js?v=96-journeys'
const base=['warrior','archer','cavalry','scout','builder','settler','traveler']
const role={warrior:'Melee',archer:'Ranged',cavalry:'Mounted',scout:'Civilian',builder:'Civilian',settler:'Civilian',traveler:'Hero','field-physician':'Support'}
const filters=[['all','All'],['army','Combat'],['civilian','Civilian'],['signature','Unique'],['companion','Companions'],['owned','Owned']]
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const unitArt=(row,large=false)=>{
 const companionCard=large&&companionFigureCard(row.companion);
 if(companionCard)return '<img class="codex-portrait" src="art/'+companionCard+'" alt="" loading="lazy" decoding="async">';
 if(row.type==='field-physician')return '<img class="codex-portrait" src="art/field-physician-card-v167.webp" alt="" loading="lazy" decoding="async">';
 if(row.variant){const a=signatureAtlas(row.variant);if(a)return a.standalone?'<img class="codex-portrait" src="art/'+a.file+'" alt="" loading="lazy" decoding="async">':atlas(a.file.replace(/\.webp$/,''),a.index,2,a.rows)}
 if(row.companion){const p=companionPortrait(row.companion,row.art);if(p){const {size,position}=portraitPosition(p);return '<span aria-hidden="true" class="codex-figure" style="background-image:url(art/'+p.file+');--size:'+size+';--position:'+position+'"></span>'}}
 if(base.includes(row.type))return '<img class="codex-portrait" src="art/codex-'+row.type+'-v86.webp" alt="" loading="lazy" decoding="async">'
 const extra=EXPANDED_ARM_KEYS.indexOf(row.type);if(extra>=0)return atlas('arms-expansion-v133',extra,4,3);
 return atlas('unit-roles-v77',8+Object.keys(ARMS).indexOf(row.type),4,4)
}
function atlas(file,i,cols,rows){return '<span aria-hidden="true" class="codex-figure" style="background-image:url(art/'+file+'.webp);--size:'+cols*100+'% '+rows*100+'%;--position:'+100*(i%cols)/(cols-1)+'% '+100*Math.floor(i/cols)/(rows-1)+'%"></span>'}
export function catalogEntries(G,engine,s){
 const rows=[]
 const add=(type,variant=null,companion=null)=>{
  const p=G.PROJECTS[type],v=variant?G.LEADERS[variant]:null,c=companion?G.COMPANIONS[companion]:null,prototype={type,...(variant?{variant}:{}),...(companion?{companion}:{})}
  const units=s.units.filter(u=>u.type===type&&(u.variant??null)===variant&&(u.companion??null)===companion)
  if(companion==='plateau'){const guide=units.filter(u=>u.trailblazer===1).sort((a,b)=>Number(!!b.mastered)-Number(!!a.mastered)||(b.journeyProgress||0)-(a.journeyProgress||0)||a.id-b.id)[0];if(guide)Object.assign(prototype,{trailblazer:1,mastered:!!guide.mastered,journeyProgress:guide.journeyProgress||0});else if(!units.length&&s.companionTravel===1)prototype.trailblazer=1}
  const replacement=!v&&!companion&&G.leader(s)?.unit.base===type?G.leader(s).unit.name:null
  const researched=!p.req||s.techs.includes(p.req),buildable=p.type==='unit'&&!companion&&(!v||s.leaderId===variant)&&!replacement&&researched
  const status=companion?(units.length?'Recruited':'Discover beyond a gate'):type==='traveler'?(units.length?'In your world':'Not present'):v&&s.leaderId!==variant?'Unique to '+v.civilization:researched?(replacement?'Replaced by '+replacement:'Unlocked'):'Requires '+(G.techById(p.req)?.name??p.req)
  const stats=G.combatStats(prototype,engine),movement=G.movement(prototype)
  const name=c?.name??v?.unit.name??p.name
  rows.push({id:companion?'companion-'+companion:variant?'signature-'+variant:type,type,variant,companion,art:c?.art,name,role:c?'Companion':v?'Unique':role[type]??(ARMS[type]?.role||'Combat'),description:c?c.role+' · '+G.companionPerk(prototype,engine):v?p.desc+' · '+v.unit.desc:p.desc,stats,movement,cost:p.type==='unit'&&!companion?G.projectCost(engine,s,type):null,req:p.req?G.techById(p.req)?.name??p.req:null,upgrade:UPGRADES[type]??null,upgradeName:UPGRADES[type]?G.PROJECTS[UPGRADES[type]].name:null,buildable,status,units,civilization:v?.civilization,mastery:c?G.companionJourney(prototype,engine):null})
 }
 for(const type of [...base,...armyKeys(s),...(s.fieldCare===1?['field-physician']:[])])add(type)
 for(const [id,v] of Object.entries(G.LEADERS))if(rulerInRoster(s,id))add(v.unit.base,id)
 for(const [id,c] of Object.entries(G.COMPANIONS))add(c.unit,null,id)
 return rows
}
export function filterCatalog(rows,filter='all',search=''){
 const query=search.trim().toLowerCase().split(/\s+/).filter(Boolean)
 return rows.filter(r=>(filter==='all'||filter==='owned'&&r.units.length||filter==='signature'&&r.variant||filter==='companion'&&r.companion||filter==='army'&&r.stats&&r.type!=='traveler'&&!r.variant&&!r.companion||filter==='civilian'&&!r.stats&&!r.variant&&!r.companion)&&query.every(q=>[r.name,r.role,r.description,r.req,r.civilization].join(' ').toLowerCase().includes(q)))
}
export function catalogGrid(rows,filter,search){
 const matches=filterCatalog(rows,filter,search)
 return '<div class="codex-grid">'+matches.map(r=>'<button class="codex-tile" data-do="codex-detail" data-key="'+esc(r.id)+'" aria-label="'+esc(r.name+' · '+r.status)+'">'+unitArt(r)+'<div class="codex-label"><small>'+esc(r.role)+(r.units.length?' · '+r.units.length+' owned':'')+'</small><strong>'+esc(r.name)+'</strong><span>'+esc(r.status)+'</span></div></button>').join('')+'</div>'+(matches.length?'':'<p class="codex-empty">No matching units.</p>')
}
export function catalogHtml(rows,filter='all',search=''){
 return '<header class="codex-top"><div class="codex-heading"><h2>Units of the ages</h2><span>'+rows.length+'</span></div><div class="codex-tools"><button data-do="unit-list">My units</button><button class="codex-close" data-do="codex-close" aria-label="Close encyclopedia">×</button></div></header><label class="codex-search"><input aria-label="Search units" id="codex-search" type="search" placeholder="Find a unit, ability or technology" value="'+esc(search)+'" autocomplete="off"></label><nav class="codex-filters" aria-label="Unit categories">'+filters.map(([id,name])=>'<button data-do="codex-filter" data-mode="'+id+'" aria-pressed="'+(id===filter)+'">'+name+'</button>').join('')+'</nav><div class="codex-scroll" id="codex-results">'+catalogGrid(rows,filter,search)+'</div>'
}
export function detailHtml(r,city=null){
 const stats=[['Movement',r.movement],...(r.stats?[['Attack',r.stats.attack],['Defense',r.stats.defense],['Range',r.stats.range]]:[])]
 return '<header class="codex-top"><button data-do="codex-back">‹ Browse</button><span>Unit encyclopedia</span><button class="codex-close" data-do="codex-close" aria-label="Close encyclopedia">×</button></header><div class="codex-scroll codex-detail-body"><div class="codex-hero">'+unitArt(r,true)+'<div class="codex-title"><small>'+esc(r.civilization??r.role)+'</small><h2>'+esc(r.name)+'</h2><span>'+esc(r.status)+'</span><p class="codex-desc">'+esc(unityText(r.description))+'</p><div class="codex-stats">'+stats.map(([label,value])=>'<div><b>'+value+'</b><small>'+label+'</small></div>').join('')+'</div></div></div><section class="codex-detail-actions"><dl class="codex-facts">'+(r.cost===null?'':'<div><dt>Production</dt><dd>'+r.cost+'</dd></div>')+(r.req?'<div><dt>Technology</dt><dd>'+esc(r.req)+'</dd></div>':'')+(r.upgradeName?'<div><dt>Upgrades to</dt><dd><button data-do="codex-detail" data-key="'+esc(r.upgrade)+'">'+esc(r.upgradeName)+' ›</button></dd></div>':'')+(r.mastery?'<div><dt>Mastery</dt><dd>'+esc(r.mastery.title)+' · '+esc(r.mastery.objective)+' ('+r.mastery.goal+')</dd></div>':'')+'</dl>'+(r.units.length?'<h3>Your '+esc(r.name)+'</h3>'+r.units.map(u=>'<button class="choice" data-do="unit-dialog" data-id="'+u.id+'"><span>'+esc(r.name)+'<small>'+u.mp+' movement left'+(r.stats?' · '+(u.hp??100)+' HP':'')+'</small></span><span>Locate ›</span></button>').join(''):'')+(city&&r.buildable?'<button class="codex-train" data-do="codex-city" data-id="'+city.id+'">Production in '+esc(city.name)+' ›</button>':'')+'<p class="small-note">Base game values, before veterancy, territory and situational bonuses.</p></section></div>'
}
