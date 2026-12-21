import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as model from './flowsheet-model.js';
const html=readFileSync(new URL('./flowsheet.html',import.meta.url),'utf8'),js=readFileSync(new URL('./flowsheet.js',import.meta.url),'utf8').replace(/^import .*;\n/,'');
class Node{
 constructor(tag='div',text,cls){this.tag=tag;this.textContent=text||'';this.className=cls||'';this.attrs={};this.dataset={};this.children=[];this.handlers={};this.value='';this.hidden=false;this.classList={toggle(){},add(){},remove(){}}}
 append(...xs){this.children.push(...xs)} replaceChildren(...xs){this.children=xs}setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){this.handlers[k]=fn}reset(){}getBBox(){return {x:10,y:20,width:100,height:80}}scrollIntoView(){}showModal(){this.open=true}
 fire(k,v={}){this.handlers[k]?.({preventDefault(){},stopPropagation(){},currentTarget:this,...v})}
}
const ids=new Map([...html.matchAll(/id="([^"]+)"/g)].map(([,i])=>[i,new Node()])),targets=model.targets.map(([id])=>{const n=new Node('g');n.dataset.id=id;return n});
assert.equal(ids.size,[...html.matchAll(/id="([^"]+)"/g)].length,'unique HTML ids');
const document={querySelector(s){if(s==='.register'||s==='.drawing')return new Node();if(s.startsWith('.target[data-id='))return targets.find(n=>s.includes(n.dataset.id));const n=ids.get(s.slice(1));assert.ok(n,'Missing '+s);return n},querySelectorAll:s=>s==='.target'?targets:[],createElement:t=>new Node(t),createElementNS:(_,t)=>new Node(t)};
const m=new Map(),localStorage={get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)},listeners={};
let seed=0;
const run=new Function(...Object.keys({...model,document,localStorage,crypto:null,FormData:null,addEventListener:null,confirm:null}),js+'\nreturn {selectTarget,openReview,render};');
const app=run(...Object.values({...model,document,localStorage,crypto:{randomUUID:()=>String(++seed)},FormData:class{constructor(form){return Object.entries(form.values||{})}},addEventListener:(k,fn)=>listeners[k]=fn,confirm:()=>true}));
const g=ids.get('new-mark'),desc=ids.get('selection-desc'),pins=ids.get('pins'),diag=ids.get('review-dialog'),review=ids.get('review-form');
targets[4].fire('click');assert.match(desc.textContent,/Supply/);assert.equal(ids.get('focus-item').disabled,false);ids.get('focus-item').fire('click');assert.notEqual(ids.get('drawing-svg').attrs.viewBox,'0 0 750 400');
g.values={target:'node-01',kind:'Drawing observation',source:'Sheet A',owner:'Local reviewer',due:'2027-04-20',note:'First note'};g.fire('submit');assert.equal(model.readJournal(localStorage).events.length,1);assert.match(pins.children[0].attrs['aria-label'],/1 local markup/);pins.children[0].fire('click');assert.equal(diag.open,true);assert.equal(ids.get('review-meta').children[1].textContent,'First note');
review.values={action:'request',actor:'Reviewer',note:'Please review'};review.fire('submit');assert.equal(model.project(model.readJournal(localStorage).events)[0].status,'Review requested locally');
review.values={action:'note',actor:'Reviewer 2',note:'Additional note'};review.fire('submit');assert.equal(model.project(model.readJournal(localStorage).events)[0].status,'Review requested locally');assert.match(ids.get('review-message').textContent,/Saved/);
g.values={...g.values,note:'Second note'};g.fire('submit');assert.equal(model.project(model.readJournal(localStorage).events).length,2);diag.open=false;pins.children[0].fire('click');assert.equal(ids.get('target-filter').hidden,false);assert.match(ids.get('target-filter-label').textContent,/Supply/);ids.get('clear-filter').fire('click');assert.equal(ids.get('target-filter').hidden,true);
g.values={...g.values,due:'2027-02-30'};g.fire('submit');assert.match(ids.get('message').textContent,/valid due date/);assert.equal(model.project(model.readJournal(localStorage).events).length,2);
console.log('Flowsheet actual entry DOM: select → focus → create → marker → review → note, grouped target filter, and invalid write feedback pass.');
