// Visual layer only: the economy and rules remain the single source of truth.
import {worldLawComboFor} from './world-laws.js';
import {PANTHEONS,normalizePantheonStrength} from './pantheons.js?v=92-culture';
const TYPES=['food','production','gold','science'];
const TERRAIN={grain:'grain deposit',forest:'forest tile',hill:'hill tile',ore:'ore deposit',desert:'desert tile',gems:'gem deposit',fish:'fish deposit',mountain:'mountain tile',tundra:'tundra tile'};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function pantheonArt(key){return Object.hasOwn(PANTHEONS,key)?'art/pantheon-'+key+'-v82.webp':null}
export function pantheonChoiceData(key,strength,bonus,law=null){
 if(!Object.hasOwn(PANTHEONS,key))return null;
 const p=PANTHEONS[key],yieldName=TYPES[p.yield],amount=p.amount*normalizePantheonStrength(strength),current=Number(bonus?.[p.yield])||0;
 const combo=worldLawComboFor(law,key);return {key,name:p.name,art:pantheonArt(key),description:p.description,...(combo?{comboName:combo.name,combo:combo.combo,comboShort:combo.short||combo.combo}:{}),yieldName,rule:'+'+amount+' '+yieldName+' per '+(p.match==='city'?'city':'owned '+TERRAIN[p.match]+' near a city'),current,total:current>0?'+'+current+' '+yieldName+' / turn':'No bonus yet'};
}
export function pantheonGroups(strength,preview,active=null,law=null){
 const all=Object.keys(PANTHEONS).map(key=>pantheonChoiceData(key,strength,preview(key),law));
 const combo=all.find(c=>c.key!==active&&c.combo)||null;return {active:all.find(c=>c.key===active)||null,combo,productive:all.filter(c=>c.key!==active&&c!==combo&&c.current>0),future:all.filter(c=>c.key!==active&&c!==combo&&c.current<=0)};
}
const picture=(c,cls='pantheon-thumb',lazy=true)=>'<img class="'+cls+'" src="'+c.art+'" alt="" width="440" height="440" decoding="async"'+(lazy?' loading="lazy"':'')+'>';
function pantheonCard(c,active=false){
 return '<button class="choice pantheon-card '+(active?'selected':'')+'" data-do="pantheon-review" data-key="'+c.key+'">'+picture(c)+'<span class="pantheon-copy"><b>'+esc(c.name)+'</b><small>'+esc(c.rule)+'</small>'+(c.combo?'<small><b>'+esc(c.comboName)+'</b> · '+esc(c.comboShort)+'</small>':'')+'<strong class="pantheon-yield '+esc(c.yieldName)+(c.current?'':' quiet')+'">'+esc(c.combo?'Base: '+c.total:c.total)+'</strong></span><span class="pantheon-arrow" aria-hidden="true">'+(active?'✓':'›')+'</span></button>';
}
export function pantheonMenuHtml(strength,preview,active,law=null){
 const g=pantheonGroups(strength,preview,active,law);
 const section=(title,rows)=>rows.length?'<h3 class="pantheon-group">'+title+'</h3>'+rows.map(c=>pantheonCard(c)).join(''):'';
 return '<h2>Founding tradition</h2><p class="pantheon-lead">'+normalizePantheonStrength(strength)+'× benefits · One tradition per timeline. Your worldview is separate.</p>'+
 (g.active?'<h3 class="pantheon-group">Your tradition</h3>'+pantheonCard(g.active,true):'')+
 (g.combo?'<h3 class="pantheon-group">This world’s combination</h3>'+pantheonCard(g.combo):'')+
 section(g.active?'Other traditions that could benefit here':'Benefits your empire now',g.productive)+
 section('Requires more territory',g.future);
}
export function pantheonReviewHtml(key,strength,bonus,active=null,law=null){
 const c=pantheonChoiceData(key,strength,bonus,law);if(!c)return null;
 return '<h2>'+esc(c.name)+'</h2>'+picture(c,'pantheon-hero',false)+'<div class="pantheon-review-benefit"><small>'+(c.combo?'Base tradition reward':active===key?'Current empire reward':'Potential empire reward')+'</small><strong class="pantheon-yield '+esc(c.yieldName)+(c.current?'':' quiet')+'">'+esc(c.total)+'</strong><p>'+esc(c.rule)+'</p></div>'+
 '<p>'+esc(c.description)+'</p>'+(c.combo?'<p><strong>'+esc(c.comboName)+'</strong> · '+esc(c.combo)+' The combo is additional and never multiplied.</p>':'')+
 (active?(active===key?'<p class="small-note">This is your established tradition.</p>':'<p class="small-note">You already have a founding tradition. This is a comparison only.</p>'):'<p class="small-note">One enduring choice per timeline. A different tradition requires returning to an earlier history.</p><button class="choice primary" data-do="pantheon-confirm" data-key="'+c.key+'">Establish tradition</button>')+
 '<button class="choice" data-do="pantheon-menu">Back to traditions</button>';
}
export function pantheonSummaryHtml(active,strength,bonus,law=null){
 const c=active?pantheonChoiceData(active,strength,bonus,law):null,art=c||{art:pantheonArt('harvest')};
 return '<h3>Founding tradition</h3><button class="choice pantheon-card society-choice" data-do="pantheon-menu">'+picture(art)+'<span class="pantheon-copy"><b>'+esc(c?.name||'Choose a pantheon')+'</b><small>'+esc(c?c.rule:normalizePantheonStrength(strength)+'× benefits · choose one lasting specialty')+'</small>'+(c?.combo?'<small><b>'+esc(c.comboName)+'</b> · '+esc(c.comboShort)+'</small>':'')+(c?'<strong class="pantheon-yield '+c.yieldName+(c.current?'':' quiet')+'">'+esc(c.combo?'Base: '+c.total:c.total)+'</strong>':'')+'</span><span class="pantheon-arrow" aria-hidden="true">›</span></button>';
}
