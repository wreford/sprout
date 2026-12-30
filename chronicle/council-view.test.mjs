import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {ADDED_LEADERS,rulerInRoster} from './leaders.js';
import {councilRows,councilGridHtml} from './council-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),safe=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;'),cardArt=k=>'<i data-art="'+safe(k)+'"></i>';
function settled(version=2){
 const l=G.newLanding(824201,{id:'random',region:'nile',rivals:2,culture:true,rosterVersion:version}),map=G.campaignMap(l),r=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});
 assert.equal(r.error,'');return {s:r.state,map,roster:Object.entries(G.LEADERS).filter(([k])=>rulerInRoster(r.state,k)&&(!ADDED_LEADERS.includes(k)||[2,3,4].includes(r.state.scenario?.rosterVersion)||r.state.leaderId===k||r.state.rivals.some(v=>v.leaderId===k)))};
}
test('the compact council has exactly one portrait per real ruler and does not mutate the game while browsing',()=>{
 const {s,roster}=settled(),before=JSON.stringify(s),opts={G,state:s,roster,filter:'all',selection:null,safe,cardArt};
 let html=councilGridHtml(opts);assert.equal((html.match(/data-do="council-profile"/g)||[]).length,20);assert.doesNotMatch(html,/id="council-profile"|choose-patron/);
 const r=councilRows(opts),p=r.rows.find(x=>x.available&&ADDED_LEADERS.includes(x.key));assert(p);
 html=councilGridHtml({...opts,selection:p.key});
 assert.equal((html.match(/id="council-profile"/g)||[]).length,1);assert.match(html,new RegExp(p.key));assert(html.includes(safe(p.leader.ability)));assert(html.includes(safe(p.leader.unit.name)));assert.match(html,/data-mode="choose-patron"/);assert.equal(JSON.stringify(s),before);
});
test('filters and real patron choice remain exact; older rosters keep their original scope',()=>{
 const {s,map,roster}=settled(),opts={G,state:s,roster,filter:'available',safe,cardArt},available=councilRows(opts);assert(available.displayed.every(x=>x.available));const p=available.displayed[0];assert(p);
 const rivals=councilRows({...opts,filter:'rivals',selection:p.key});assert(rivals.displayed.every(x=>x.rival));
 const chosen=G.transition(E,s,map,{type:'choose-patron',key:p.key});assert.equal(chosen.error,'');
 const after={...opts,state:chosen.state};assert.equal(councilRows(after).displayed.length,0);assert.match(councilGridHtml(after),/No rulers match/);
 const html=councilGridHtml({...after,filter:'all',selection:p.key});assert.match(html,/disabled>On council/);
 const old=settled(1);assert.equal(councilRows({G,state:old.s,roster:old.roster,filter:'all'}).displayed.length,16);
});

test('version three council has the twenty-first ruler and real invitation, without altering earlier roster scopes',()=>{
 const {s,map,roster}=settled(3),opts={G,state:s,roster,filter:'all',selection:'amanirenas',safe,cardArt};
 const rows=councilRows(opts);assert.equal(rows.displayed.length,21);
 assert.equal(rows.selected?.key,'amanirenas');assert(rows.selected.available);
 const html=councilGridHtml(opts);assert.match(html,/Amanirenas/);assert.match(html,/Nubian archer/);assert.match(html,/Caravan crossroads/);
 assert.equal((html.match(/data-do="council-profile"/g)||[]).length,21);
 assert.equal(G.transition(E,s,map,{type:'choose-patron',key:'amanirenas'}).state.leaderId,'amanirenas');
 for(const version of [1,2]){const old=settled(version);assert(!old.roster.some(([k])=>k==='amanirenas'));assert(!G.patronAvailable(old.s,'amanirenas'))}
});

test('version four council adds Denmark without dropping the prior ruler',()=>{
 const {s,roster}=settled(4),opts={G,state:s,roster,filter:'all',selection:'harald',safe,cardArt};
 const rows=councilRows(opts),html=councilGridHtml(opts);assert.equal(rows.displayed.length,22);assert(rows.rows.some(x=>x.key==='amanirenas'));assert.equal(rows.selected?.key,'harald');assert.match(html,/Ports of the North/);assert.match(html,/Norse surveyor/);
});
