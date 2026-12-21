import test from 'node:test';
import assert from 'node:assert/strict';
import {startupRecovery} from './startup-recovery.js';

class Element {
  constructor(tag,doc){this.tag=tag;this.ownerDocument=doc;this.children=[];this.dataset={};this.attrs={};this.style={};}
  append(...children){for(const c of children){if(typeof c==='object')c.parent=this;this.children.push(c)}}
  prepend(c){c.parent=this;this.children.unshift(c)}
  before(c){c.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this),0,c)}
  remove(){if(this.parent)this.parent.children.splice(this.parent.children.indexOf(this),1)}
  replaceChildren(){this.children=[]}
  setAttribute(k,v){this.attrs[k]=v}
  get all(){return this.children.filter(c=>typeof c==='object').flatMap(c=>[c,...c.all])}
  querySelectorAll(s){return this.all.filter(c=>s==='iframe'?c.tag==='iframe':s==='[aria-busy]'?c.attrs['aria-busy']!==undefined:c.className===s.slice(1))}
  querySelector(s){return s===':scope > .snap'?this.children.find(c=>c.className==='snap'):this.querySelectorAll(s)[0]}
}
function fixture({snapshot=true,workspace='harbour-island'}={}){
 const doc={createElement:t=>new Element(t,doc)},body=doc.createElement('body'),place=doc.createElement('main');
 body.append(place);body.dataset={idle:'1',working:'1',finding:'1'};
 const snap=doc.createElement('div'),note=doc.createElement('p'),frame=doc.createElement('iframe');
 snap.className='snap';note.className='snapnote';note.textContent='Loading your records…';snap.append(note,frame);
 const opening=doc.createElement('div');opening.className='opening';opening.setAttribute('aria-busy','true');
 place.append(snapshot?snap:opening);
 let stopped=0,reloaded=0;const timers=new Map();
 const ctl=startupRecovery({place,body,workspace,stop:()=>stopped++,reload:()=>reloaded++,schedule:(f,n)=>(timers.set(n,f),n),cancel:n=>timers.delete(n)});
 return {body,place,snap,note,frame,ctl,timers,get stopped(){return stopped},get reloaded(){return reloaded}};
}
test('SQLite IOERR opening a Harbour snapshot is terminal, not an indefinite spinner',()=>{
 const f=fixture();f.timers.get(20000)();
 assert.equal(f.body.children[0].attrs.role,'status');
 assert.equal(f.ctl.receive({failed:'SQLITE_IOERR: OPFS quota exceeded',failedPhase:'opening project storage',failedCode:10}),false);
 assert.equal(f.body.dataset.startup,'failed');
 assert.equal(f.body.dataset.idle,'');assert.equal(f.body.dataset.working,'');
 assert.equal(f.snap.inert,true);assert.equal(f.snap.querySelector('.snapnote'),undefined);assert.equal(f.snap.querySelectorAll('iframe').length,0);
 const notice=f.body.children[0];assert.equal(notice.attrs.role,'alert');
 assert.equal(notice.all.find(c=>c.tag==='a').href,'/2/recovery/');
 assert.match(f.place.children[0].textContent,/Built-in example only/);
 assert.equal(f.timers.size,0);assert.equal(f.stopped,1);
 assert.equal(f.ctl.receive({view:{tag:'column'}}),false);f.ctl.complete({view:{}});
 assert.equal(f.body.dataset.startup,'failed');assert.equal(f.stopped,1);
 notice.all.find(c=>c.tag==='button').onclick();assert.equal(f.reloaded,1);
});
test('fatal worker without snapshot or a different storage pool cannot show stale data or Harbour recovery link',()=>{
 const f=fixture({snapshot:false,workspace:'longlac-camp'});
 f.ctl.receive({failed:'SQLITE_IOERR',failedCode:10});
 assert.equal(f.place.children.length,0);assert.equal(f.body.children[0].all.some(c=>c.tag==='a'),false);
 assert.equal(f.place.attrs['aria-busy'],'false');
});
test('a partial startup view does not become ready, and timeout removes it',()=>{
 const f=fixture({snapshot:false});
 f.ctl.complete({view:{},busy:true});assert.equal(f.ctl.opening,true);
 f.timers.get(120000)();
 assert.equal(f.ctl.failed,true);assert.equal(f.place.children.length,0);
});
test('a complete first view ends timers and normal runtime messages continue',()=>{
 const f=fixture();f.ctl.complete({notes:['not yet']});assert.equal(f.ctl.opening,true);
 f.ctl.complete({view:{},busy:true});f.ctl.complete({view:{},busy:false});
 assert.equal(f.body.dataset.startup,'ready');assert.equal(f.timers.size,0);
 assert.equal(f.ctl.receive({broken:'later runtime issue'}),true);assert.equal(f.stopped,0);
});
