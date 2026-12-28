import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {words,searchable,matches,mountDirectory} from '../../2/lab/lab-directory.js';
const root=new URL('../../',import.meta.url);
const source=readFileSync(new URL('2/lab/index.html',root),'utf8'),alias=readFileSync(new URL('app/lab/index.html',root),'utf8');
assert.deepEqual(words('Xtrůd — What-if 4D'),['xtrud','what','if','4d']);
assert.ok(matches(searchable('Xtrůd','parametric model'),'xtrud geometry')===false);
assert.ok(matches(searchable('Xtrůd','parametric geometry'),'xtrud geometry'));
for(const markup of [source,alias]){
 const entries=[...markup.matchAll(/<li(?: [^>]*)?><a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
 assert.equal(entries.length,53,'all audited studies plus excavation, IAP, thermal feasibility, the soil plume and the four games retained');
 assert.equal(entries.filter(x=>x[2]==='IAP Lab · Interactive planning').length,1);
 assert.equal(entries.filter(x=>x[2]==='Excavation &amp; grading').length,1);
 const assets=[...markup.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));
 for(const v of assets){if(v.startsWith('#')||v.startsWith('https://taskiap.com'))continue;const u=new URL(v,'https://taskiap.com/2/lab/index.html');assert.equal(u.origin,'https://taskiap.com');assert.ok(existsSync(fileURLToPath(new URL(u.pathname.substring(1),root))),v+' exists')}
 assert.ok(markup.includes('lab-directory.js'));assert.ok(markup.includes('id="lab-empty"'));assert.ok(markup.includes('role="search"'));
}
const links=m=>[...m.matchAll(/<li(?: [^>]*)?><a href="[^"]+"[^>]*>([^<]+)<\/a>/g)].map(x=>x[1]);
assert.deepEqual(links(source),links(alias));
// Tiny explicit element fixture: prove filtering, counts, query restoration,
// disclosure state and clear behavior without browser-specific rendering.
const el=(props={})=>({hidden:false,textContent:'',listeners:{},dataset:{},parentElement:null,addEventListener(k,f){this.listeners[k]=f},...props});
const top=el({tagName:'SECTION'}),models=el({tagName:'DETAILS',open:false}),older=el({tagName:'DETAILS',open:true}),nested=el({tagName:'DETAILS',open:false,parentElement:older});
const summaries=new Map([[models,el({textContent:'Models and simulations'})],[older,el({textContent:'Advanced and earlier studies'})],[nested,el({textContent:'Technical experiments'})]]);
for(const d of [models,older,nested]){d.matches=q=>q==='details.older';d.querySelector=()=>summaries.get(d);summaries.get(d).append=badge=>{d.badge=badge}}
const makeCard=(title,p,href,section,groups,search='')=>{const a=el({textContent:title,getAttribute:()=>href}),desc=el({textContent:p});return el({parentElement:groups.at(-1)||section,group:groups,section,dataset:{search},querySelector:q=>q==='p'?desc:a,closest:()=>section})};
const cards=[makeCard('Review','Open items','triage.html',top,[]),makeCard('Tower uncertainty','Test schedule','ghosts.html',top,[models],'Monte Carlo'),makeCard('HAL','Assistant concept','hal-showcase.html',top,[older,nested])];
for(const d of [models,older,nested])d.contains=c=>c.group.includes(d);
top.contains=c=>c.section===top;top.querySelector=()=>el({textContent:'Project workflows'});
const search=el({value:'',focus(){this.focused=true}}),count=el(),clear=el(),empty=el(),reset=el();
const id={'lab-search':search,'lab-count':count,'lab-clear':clear,'lab-empty':empty,'lab-reset':reset,'older-labs':older};
const doc={querySelectorAll:q=>q==='.lab-section'?[top]:q==='.lab>li'?cards:q==='.lab-section details.older'?[models,older,nested]:[],getElementById:k=>id[k],createElement:()=>el(),defaultView:el(),querySelector:()=>({closest:()=>nested})};
const loc={href:'https://taskiap.com/app/lab/?q=Monte+Carlo&date=2027-04-19',hash:''};
const hist={state:{},replaceState(s,t,u){loc.href=new URL(u,loc.href).href}};
mountDirectory(doc,loc,hist);
assert.equal(search.value,'Monte Carlo');assert.deepEqual(cards.map(c=>c.hidden),[true,false,true]);assert.equal(count.textContent,'1 of 3 studies');assert.equal(models.open,true);assert.equal(models.badge.textContent,'1 of 1');
search.value='nothing here';search.listeners.input();assert.equal(empty.hidden,false);assert.match(loc.href,/q=nothing\+here/);
clear.listeners.click();assert.equal(empty.hidden,true);assert.deepEqual(cards.map(c=>c.hidden),[false,false,false]);assert.equal(models.open,false);assert.equal(nested.open,false);assert.equal(older.open,true);assert.equal(search.focused,true);assert.equal(new URL(loc.href).searchParams.get('date'),'2027-04-19');
search.value='technical experiments';search.listeners.input();assert.deepEqual(cards.map(c=>c.hidden),[true,true,false]);assert.equal(nested.open,true);
console.log('Lab directory: actual source/alias assets and study list; search, category counts, empty/clear, URL restore, disclosure state passed');
