import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as C from '../sprout/compile.js';
import {library} from '../sprout/rings.js';
import {fresh} from '../demo/demo.js';
import {modelRows,envelope,focusRows,projectedScene,siteHref,workLinks,heldWorkface} from './home-site-model.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8'), L=library(C,p=>read('../sprout/'+p)),up=L.up;
const view=C.scope(C.exec(C.load(read('../host/view.sp'),'view'),up).cell,up), made=C.exec(C.load(read('./made-up.sp'),'made-up'),up).cell;
const save=C.word('save',(k,c)=>C.effect({effect:'save',cell:c,kind:k})),later=C.word('later',c=>C.effect({effect:'later',cell:c}),{now:true});
const db=fresh(),records=db['model-elements'];const rec=C.word('records',kind=>C.fromJS(db[kind]||[]),{now:true});
const scope=C.scope(C.fields({'made-up':made,'literal-text':C.join.host(L.kind('literal-text'),C.fields({save,records:rec})),'literal-cell':C.join.host(L.kind('literal-cell'),C.fields({later}))}),view);
C.hooks.effect=()=>true;
const home=C.exec(C.load(read('./home.sp'),'home'),scope).cell, sc=C.scope(home,scope),tests=C.toJS(C.get(home,'tests',sc));console.log('Native tests',tests.length,tests.map((t,i)=>t===true?0:i+1).filter(Boolean));assert.ok(tests.every(Boolean));
const rows=modelRows(records);assert.equal(rows.length,23);const a=projectedScene(rows),p=projectedScene(rows,{plan:true}),rot=projectedScene(rows,{turn:1}),wide=projectedScene(rows,{all:true});
assert.equal(a.faces.filter(f=>f.beam).length,5);assert.ok(a.faces.length>100&&a.faces.length<250);assert.ok(p.faces.length<a.faces.length);assert.notDeepEqual(a.faces,rot.faces);assert.notDeepEqual(a.view,wide.view);assert.equal(rows.filter(r=>/^hi-tower-t[1-5]$/.test(r.id)).length,5);
assert.ok(envelope(focusRows(rows,false))[3]<envelope(focusRows(rows,true))[3]);assert.ok(siteHref('hi-tower-t2').includes('show=hi-tower-t2'));assert.deepEqual(modelRows([{id:'bad',model:'harbour-island',box:[0,-1,0,1,0,1]}]),[]);
const tower=rows.find(r=>r.id==='hi-tower-t2'), moved=rows.map(r=>r!==tower?r:{...r,shapes:r.shapes.map(b=>b.map((x,i)=>i<2?x+20:x)),box:r.box.map((x,i)=>i<2?x+20:x)});
assert.notDeepEqual(projectedScene(moved).faces.filter(f=>f.id===tower.id),a.faces.filter(f=>f.id===tower.id));
console.log('Real seeded',rows.length,'macros /',a.faces.length,'projected faces, rotation plan fit and exact source route.');
const nativeRows=C.toJS(C.call(C.get(home,'site-rows-for',sc),C.get(home,'start',sc),sc));
assert.equal(nativeRows.length,23,'native SITE tile extracts only real macro rows');
const bandRow=nativeRows.find(x=>x.id==='hi-tower-t1');const bandHeights=records.filter(x=>x.detailOf===bandRow.id&&x.ifc==='IfcSlab').map(x=>x.box[4]);assert.deepEqual(bandRow['display-bands'],bandHeights);
const bandScene=projectedScene(modelRows(nativeRows));assert.equal(bandScene.contextFaces.length,2);assert.ok(bandScene.contextFaces.every(x=>!x.id));assert.ok(bandScene.faces.filter(x=>x.id===bandRow.id).flatMap(x=>x.bands).length>=bandHeights.length);assert.ok(projectedScene(modelRows(nativeRows),{plan:true}).faces.every(x=>!x.bands.length));
const start=C.toJS(C.get(home,'start',sc));
const facts=C.toJS(C.call(C.get(home,'site-context-for',sc),C.fromJS({...start,'site-rows':nativeRows,activities:db.activities,path:{ready:true,has:true,holding:[{id:'test',holds:['activity-hi-t2-structure']}]}}),sc));
assert.equal(facts.length,23);const t2=facts.find(f=>f.element==='hi-tower-t2');
assert.equal(t2.component.id,'component-hi-tower-t2');assert.equal(t2.activity.id,'activity-hi-t2-structure');assert.equal(t2.activity.pct,55);assert.equal(t2.package.id,'installation-work-package-hi-towers-2.1.02');assert.equal(t2.holds,1);
assert.match(workLinks(t2).find(x=>x.name==='PACK').href,/show=installation-work-package-hi-towers-2.1.02/);
assert.equal(workLinks(facts.find(f=>f.element==='hi-harbour')).length,0);
assert.deepEqual(workLinks(t2).map(x=>x.screen),['path','pack']);
assert.equal(heldWorkface(rows,[{...t2,forecast:false}]),'');
assert.equal(heldWorkface(rows,[{...t2,activity:{...t2.activity,pct:100}}]),'');
assert.equal(heldWorkface(rows,[{...t2,element:'wrong-project'}]),'');
assert.equal(heldWorkface(rows,[t2]),'hi-tower-t2');
console.log('Native model context: exact component, activity, reported progress, package and canonical holds verified.');

class Node {
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this._text='';this.isConnected=true;this.hidden=false;}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text||this.children.map(n=>n.textContent).join('')}
 append(...nodes){this.children.push(...nodes)}replaceChildren(...nodes){this.children=[...nodes];this._text=''}
 get firstElementChild(){return this.children[0]}
 setAttribute(k,v){this.attrs[k]=v}
}
let watcher;globalThis.MutationObserver=class{constructor(fn){watcher=fn}observe(){}disconnect(){}};
globalThis.document={documentElement:new Node('document'),createElement:t=>new Node(t),createElementNS:(_,t)=>new Node(t)};
globalThis.Option=class extends Node{constructor(text,value){super('option');this.textContent=text;this.value=value}};
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};
const {mountHomeSite}=await import('../host/home-site.js');
const tile=new Node('div');tile._n={items:nativeRows,context:facts};mountHomeSite(tile);
const [header,stage,foot]=tile.children;assert.equal(stage.children[0].tagName,'svg');
assert.equal(foot.children[0].value,'hi-tower-t2','real hold initially focused');
const face=stage.children[0].children.find(f=>f.children[0].textContent==='Tower T2');assert.ok(face);face.onclick();assert.match(header.children[1].href,/show=hi-tower-t2/);
assert.equal(foot.children[0].value,'hi-tower-t2');
assert.match(tile.children[3].textContent,/55% reported/);
assert.match(tile.children[3].children[1].children.find(x=>x.textContent==='Schedule').href,/show=activity-hi-t2-structure/);

const controls=foot.children[1].children[1].children;
const original=stage.children[0].attrs.viewBox;controls[0].onclick();assert.notEqual(stage.children[0].attrs.viewBox,original);
controls[1].onclick();assert.equal(controls[1].textContent,'Fit island');
controls[2].onclick();assert.equal(stage.children[0].attrs['aria-label'],'Published project plan');
foot.children[0].value='hi-tower-t3';foot.children[0].onchange();assert.equal(foot.children[0].value,'hi-tower-t3');
tile._n={items:nativeRows,context:[{...t2,holds:2}]};mountHomeSite(tile);assert.equal(foot.children[0].value,'hi-tower-t3','later updates preserve user choice');
tile._n={items:[]};mountHomeSite(tile);assert.match(stage.children[0].textContent,/No published model/);assert.equal(foot.hidden,true);
mem.set('taskiap.screens.harbour-island','["home"]');mountHomeSite(tile);assert.match(tile.textContent,/SITE is hidden/);
tile.isConnected=false;watcher();assert.equal(tile._homeSite,undefined);
console.log('Mounted tile: selection, exact drilldown, rotate, fit, plan, empty and hidden views, teardown.');
