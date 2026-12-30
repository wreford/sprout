import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {RELEASE_FOLIO} from './release-notes.js';
test('every current release card has real local art and concise factual copy',()=>{
 assert.match(RELEASE_FOLIO.version,/^\d+\.\d+$/);
 assert.ok(RELEASE_FOLIO.cards.length>=2);
 for(const card of RELEASE_FOLIO.cards){
  assert.ok(existsSync(new URL(card.art,import.meta.url)),card.art);
  assert.ok(card.title.length<40);
  assert.ok(card.detail.length<100);
 }
});
import {folioIndex,folioSwipe} from './release-notes.js';
test('three slides wrap without relying on pixel scroll offsets',()=>{
 assert.equal(folioIndex(-1,3),2);assert.equal(folioIndex(3,3),0);assert.equal(folioIndex(1,3),1);
});
test('horizontal swipes change one card, vertical drag and taps do not',()=>{
 assert.equal(folioSwipe(-70,8),1);assert.equal(folioSwipe(70,8),-1);
 assert.equal(folioSwipe(45,70),0);assert.equal(folioSwipe(10,0),0);
});
import {renderReleaseFolio} from './release-notes.js';
test('mounted folio preserves index when unrelated title art is refreshed and supports repeated navigation',()=>{
 const created=[],doc={createElement:tag=>{const node={tag,ownerDocument:doc,children:[],attrs:{},listeners:{},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.listeners[k]=fn},setPointerCapture(){}};created.push(node);return node}};
 const host=doc.createElement('section'),home=doc.createElement('section'),land=doc.createElement('div');home.append(land,host);
 const total=RELEASE_FOLIO.cards.length,folio=renderReleaseFolio(host),[heading,stage]=host.children,[prev,count,next]=heading.children[2].children;
 const active=()=>stage.children.filter(q=>!q.hidden);
 const imgs=()=>created.filter(q=>q.tag==='img'),articles=()=>created.filter(q=>q.tag==='article');
 assert.equal(active().length,1);assert.equal(stage.children.length,1);assert.equal(count.textContent,'1 / '+total);assert.equal(imgs().length,1);assert.equal(imgs()[0].src,RELEASE_FOLIO.cards[0].art);
 const first=active()[0];next.onclick();assert.equal(folio.current(),1);assert.equal(count.textContent,'2 / '+total);assert.equal(imgs().length,2);assert.equal(stage.children.length,1);const second=active()[0];
 prev.onclick();assert.equal(active()[0],first);next.onclick();assert.equal(active()[0],second);assert.equal(imgs().length,2);
 land.style={backgroundImage:'url(new-art.webp)'};
 assert.equal(folio.current(),1);assert.equal(active()[0],second);assert.equal(stage.children.length,1);
 for(let i=1;i<total;i++){next.onclick();assert.equal(stage.children.length,1)}assert.equal(folio.current(),0);assert.equal(active()[0],first);assert.equal(articles().length,total);
 prev.onclick();assert.equal(folio.current(),total-1);
 stage.listeners.pointerdown({isPrimary:true,button:0,clientX:110,clientY:25,pointerId:1});
 stage.listeners.pointerup({clientX:20,clientY:30,pointerId:1});assert.equal(folio.current(),0);
 stage.listeners.keydown({key:'ArrowLeft',preventDefault(){}});assert.equal(folio.current(),total-1);
 assert.equal(host.children[1],stage);assert.equal(stage.tabIndex,0);assert.equal(stage.attrs['aria-label'],'Latest game additions — swipe to browse');assert.equal(count.attrs['aria-live'],'polite');
});
