import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../tab.js',import.meta.url),'utf8');
const start=src.indexOf('let finder = null, finderBody'),end=src.indexOf('function pageActs(',start);
const code=src.slice(start,end);
class Element {
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.events={};this.attrs={};this.isConnected=true;this.open=false;this.hidden=false}
 append(...children){for(const c of children){c.parentNode=this;c.parentElement=this;this.children.push(c)}}
 appendChild(c){this.append(c);return c}
 after(c){const a=this.parentNode.children;a.splice(a.indexOf(this)+1,0,c);c.parentNode=this.parentNode;c.parentElement=this.parentElement}
 get firstElementChild(){return this.children[0]||null}
 addEventListener(k,fn){this.events[k]=fn}
 setAttribute(k,v){this.attrs[k]=v}
 getClientRects(){return this.hidden?[]:[{}]}
 focus(){doc.activeElement=this}
 showModal(){this.open=true;this.focus()}
 close(){this.open=false}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 querySelectorAll(sel){const matches=n=>sel==='input'?n.tagName==='INPUT':sel==='a[href]'?n.tagName==='A'&&n.attrs.href:sel.startsWith('.')?n.className===sel.slice(1):false;return this.children.flatMap(n=>[...(matches(n)?[n]:[]),...n.querySelectorAll(sel)])}
 remove(){const a=this.parentNode.children;a.splice(a.indexOf(this),1);this.parentNode=null}
}
const body=new Element('body');body.dataset={};
const opener=new Element('button');let sent=[],clicked=0;const doc={body,activeElement:opener,createElement:t=>new Element(t),querySelector:s=>s==='#find'?opener:null};
const context=vm.createContext({startupStopped:false,finderQuery:"",activeWorkspace:()=>"harbour-island",readVisibility:()=>null,visibleToolRows:()=>[{name:"home"}],send:()=>{},document:doc,worker:{postMessage:m=>sent.push(m)},patch:(old,v)=>{if(old)return old;const row=new Element('div'),input=new Element('input'),bad=new Element('a'),good=new Element('a');good.setAttribute('href','/x');good.click=()=>clicked++;row.append(input,bad,good);return row},pageActs:()=>{},URL,location:{href:'https://taskiap.com'},dispatchEvent:()=>{}});
vm.runInContext(code+'\nglobalThis.finderTest={switcher,found,dialog:()=>finder};',context);
const f=context.finderTest;f.switcher(true);const d=f.dialog();
assert.equal(d.tagName,'DIALOG');assert.equal(d.open,true);assert.equal(d.hidden,false);assert.equal(opener.attrs['aria-expanded'],'true');assert.equal(doc.activeElement.className,'finder-close');assert.equal(d.querySelector('.finder-wait').textContent,'Opening project search…');assert.equal(sent.length,1);
f.found({tag:'column'},'Stale result','different query');assert(d.querySelector('.finder-wait'));f.found({tag:'column'},'1 of 1 tools','');assert.equal(d.querySelector('.finder-result-info').children[0].textContent,'1 of 1 tools');const input=d.querySelector('input');assert.equal(doc.activeElement,input);assert(!d.querySelector('.finder-wait'));
d.events.keydown({key:'Enter',target:input,preventDefault(){}});assert.equal(clicked,1);
d.events.cancel({preventDefault(){}});assert.equal(d.open,false);assert.equal(d.hidden,true);assert.equal(doc.activeElement,opener);assert.equal(opener.attrs['aria-expanded'],'false');
f.switcher(true);assert.equal(doc.activeElement,input);d.querySelector('.finder-close').onclick();assert.equal(doc.activeElement,opener);assert.equal(d.hidden,true);console.log('Native Find lifecycle: visible loading and close; modal open, keyboard only real links, late-input focus, Escape and touch-close restore.');
