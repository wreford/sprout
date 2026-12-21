import {screenVisible} from '../host/workspace-visibility.js';
import {activeWorkspace,MINING} from '../host/project-workspace.js';
import {sourcePath,canonicalHref} from "../host/canonical-routes.js";
import {installBrandChrome,brandOf} from "../host/brands.js";
// Shared compact chrome for experiments and standalone workspaces. Framed legacy experiments use the actual host frame;
// independent full-viewport tools retain their own layout and use the same route
// vocabulary and local SQLite Find. No project writes, hidden routes, or fake search.
import {VIEWS,viewURL,currentContext,routeOf} from '../host/workspace-views.js';
import {WORK_NAV_KEYS,NAV_LABELS} from '../host/workspace-navigation.js';
import {destinationFor} from '../host/record-destination.js';
import {icon} from '../host/icons.js';

import {appLaunchURL} from '../host/app-launch.js';
const $=s=>document.querySelector(s),make=(tag,t,cls)=>{const x=document.createElement(tag);if(t!==undefined)x.textContent=t;if(cls)x.className=cls;return x};
const page=$('.page'),legacy=page?.querySelector(':scope > .top'),immersive=location.pathname.endsWith('/one-shift-one-plan.html');
const embedded=new URLSearchParams(location.search).has('embed')||window.parent!==window;
let didFrame=false;
if(!embedded&&legacy&&!document.body.classList.contains('framed')&&!$('.shell')&&!immersive){try{await import('../host/frame.js');didFrame=!!$('.mainwrap > .top')}catch{}}
if(!embedded&&!immersive)import('../host/menu.js').then(M=>M.attachPageMenu()).catch(()=>{});
const bar=$('.mainwrap > .top')||$('.triage-shell > .head')||$('.shape-shell > .shape-head')||$('.shell > .top')||$('main > .head')||$('main > .top')||$('main > header')||$('body > header.top,body > header.bar,body > header#top')||legacy;
if(bar&&!embedded){
 document.body.classList.add('lab-chrome-ready');bar.classList.add('lab-chrome-bar');if(!$('.mainwrap > .top'))bar.classList.add('lab-chrome-standalone');
 const menu=$('#menu')||make('button',undefined,'lab-nav-menu');if(!menu.isConnected){menu.type='button';menu.setAttribute('aria-label','Open tools');menu.title='Tools';menu.innerHTML=icon('menu');bar.prepend(menu)}
 if(!$('.mainwrap > .top'))installBrandChrome(bar,brandOf(currentContext().route)?currentContext().route:'lab',menu);
 let find=bar.querySelector('#find');if(!find){find=make('button','Find','lab-nav-find');find.type='button';find.title='Find an app, experiment or record (Ctrl K or ⌘ K)';find.setAttribute('aria-label','Find');menu.after(find)}
 if(activeWorkspace()!==MINING&&(didFrame||$('.mainwrap > .top'))){const lab=make('a','Lab','lab-nav-back');lab.href=canonicalHref('/2/lab/');find.after(lab)}
 // HAL's actual toolbar anchors to the native theme button or an explicit anchor.
 if(!$('.mainwrap > .top #theme,[data-hal-anchor]')){const anchor=make('span');anchor.hidden=true;anchor.setAttribute('data-hal-anchor','');bar.append(anchor)}
 // Existing mounted HAL may already sit at its explicit site anchor. Import is idempotent.
 await import('../host/hal-bar.js').catch(()=>{});
 const dialog=make('dialog',undefined,'lab-nav-dialog');dialog.setAttribute('aria-labelledby','lab-find-title');const head=make('header'),title=make('h2','Find');title.id='lab-find-title';const close=make('button','×','lab-nav-close');close.type='button';close.setAttribute('aria-label','Close');head.append(title,close);const input=make('input');input.type='search';input.placeholder='Apps, experiments, records…';input.setAttribute('aria-label','Search apps, experiments and records');input.autocomplete='off';const status=make('p','','lab-nav-status');status.setAttribute('role','status');const results=make('div',undefined,'lab-nav-results');dialog.append(head,input,status,results);document.body.append(dialog);
 let catalog=[],seq=0,source,mode='find',delay;
 const ctx=()=>currentContext(),normal=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
 function links(){const c=ctx();return WORK_NAV_KEYS.map(k=>{const href=screenVisible(k)&&appLaunchURL(k,c);return href&&{title:NAV_LABELS[k]||VIEWS[k].label,description:VIEWS[k].description,href,group:'Project tools'}}).filter(Boolean)}
 async function readCatalog(){if(activeWorkspace()===MINING)return links();if(catalog.length)return catalog;let experiments=[];try{const res=await fetch('/2/lab/');if(res.ok){const parsed=new DOMParser().parseFromString(await res.text(),'text/html');experiments=[...parsed.querySelectorAll('.lab>li>a:first-child')].map(a=>{const dest=new URL(a.getAttribute('href'),location.origin+'/2/lab/');if(dest.origin!==location.origin)return null;return {title:a.textContent.trim(),description:a.parentElement?.querySelector('p')?.textContent.trim()||'',href:canonicalHref(dest.pathname+dest.search+dest.hash),group:'Lab studies'}}).filter(Boolean)}}catch{}catalog=[...links(),...experiments];return catalog}
 function item(row){const a=make('a',undefined,'lab-nav-link');a.href=row.href;const title=make('b',row.title),small=make('small',row.description||row.group);a.append(title,small);return a}
 function showGroups(rows){results.replaceChildren();let last;for(const row of rows){if(row.group!==last){results.append(make('h3',row.group));last=row.group}results.append(item(row))}}
 function menuRows(){return links()}
 async function runSearch(){const my=++seq,q=input.value.trim(),words=normal(q).split(/\s+/).filter(Boolean);if(!words.length){showGroups(mode==='menu'?menuRows():links().slice(0,15));status.textContent='Selected portfolio';return}status.textContent='Searching local sources…';const all=await readCatalog();if(my!==seq||!dialog.open)return;const seen=new Set(),matches=all.filter(a=>words.every(w=>normal(a.title+' '+a.description+' '+a.href).includes(w))).filter(a=>!seen.has(a.href)&&(seen.add(a.href),true)).slice(0,20);showGroups(matches);status.textContent=matches.length+' matching tools; checking records…';if(q.length<2){status.textContent=matches.length+' matching tools';return}try{const S=await import('../host/store.js?boot=2'),rows=await S.search(q,{project:ctx().project||undefined,limit:15});if(my!==seq||!dialog.open)return;const entries=rows.map(r=>{const u=new URL(destinationFor(r.kind,r.id,ctx().project||activeWorkspace()),location.origin+'/2/apps/');return {title:r.title||r.id,description:r.kind+' · '+r.id,href:u.pathname+u.search+u.hash,group:'Project records'}});showGroups([...matches,...entries]);status.textContent=matches.length+' tools · '+entries.length+' records'}catch{if(my===seq)status.textContent=matches.length+' matching tools · record search unavailable'}}
 function open(which,from){source=from;mode=which;title.textContent=which==='menu'?'Tools':'Find';input.value='';input.hidden=which==='menu';status.hidden=which==='menu';dialog.classList.toggle('tree-mode',which==='menu');dialog.showModal();if(which==='menu'){import('../host/workspace-tree.js?rev=workflows').then(({mountTree})=>{const tree=mountTree(results,{onNavigate:()=>dialog.close()});tree.search.focus({preventScroll:true})}).catch(()=>showGroups(menuRows()))}else{runSearch();input.focus({preventScroll:true})}from.setAttribute('aria-expanded','true')}
 close.onclick=()=>dialog.close();dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close()}});dialog.addEventListener('close',()=>{seq++;source?.setAttribute('aria-expanded','false');source?.focus({preventScroll:true})});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});input.oninput=()=>{clearTimeout(delay);delay=setTimeout(runSearch,170)};input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();results.querySelector('a[href]')?.click()}else if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('a[href]')?.focus()}};results.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();const a=[...results.querySelectorAll('a[href]')],i=a.indexOf(document.activeElement);(a[i+(e.key==='ArrowDown'?1:-1)]||input).focus()});
 if(menu.classList.contains('lab-nav-menu')){menu.setAttribute('aria-expanded','false');menu.onclick=()=>open('menu',menu)}if(find.classList.contains('lab-nav-find')){find.setAttribute('aria-expanded','false');find.onclick=()=>open('find',find)}document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&find.classList.contains('lab-nav-find')&&(!immersive||!document.body.classList.contains('theater'))){e.preventDefault();dialog.open?dialog.close():open('find',find)}});
 // Keep the standalone player's fullscreen chrome untouched. HAL returns on exit.
 if(immersive){const gate=()=>{const hidden=document.body.classList.contains('theater');for(const x of document.querySelectorAll('.lab-nav-menu,.lab-nav-find,.hal-toolbar,taskiap-hal-bar'))x.hidden=hidden};gate();new MutationObserver(gate).observe(document.body,{attributes:true,attributeFilter:['class']})}
}
