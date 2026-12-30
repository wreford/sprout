import test from 'node:test'
import assert from 'node:assert/strict'
import {modalControlKey,replaceModalContent,recoverModalFocus} from './modal-focus.js'
import {readFileSync} from 'node:fs'
const node=(tag,text='',data={},id='')=>({tagName:tag,textContent:text,dataset:data,id,isConnected:true,disabled:false,tabIndex:0,matches:()=>tag!=='H2',closest:()=>null,getClientRects:()=>[{}],focus(){doc.activeElement=this}})
const doc={body:{},documentElement:{},activeElement:null}
function fixture(){
 const attributes={},heading=node('H2','Units'),button=node('BUTTON','All',{do:'unit-filter',mode:'all'}),other=node('BUTTON','Ready',{do:'unit-filter',mode:'ready'});
 let items=[heading,button,other],opened=0
 const content={tabIndex:0,scrollTop:5,querySelectorAll:()=>items.filter(x=>x.tagName==='H2'),focus(){doc.activeElement=this},set innerHTML(html){items=html==='new'? [node('H2','Audio'),node('BUTTON','Mute',{do:'audio'})]:html==='no-heading'?[node('BUTTON','OK',{do:'ok'})]:[node('H2','Units'),node('BUTTON','All',{do:'unit-filter',mode:'all'}),node('BUTTON','Ready',{do:'unit-filter',mode:'ready'})];if(html==='disabled')items[1].disabled=true}}
 const dialog={open:false,ownerDocument:doc,contains:n=>items.includes(n),querySelectorAll:()=>items.filter(x=>x.tagName!=='H2'),setAttribute(k,v){attributes[k]=v},removeAttribute(k){delete attributes[k]},showModal(){this.open=true;opened++;doc.activeElement=items[1]}}
 return {dialog,content,heading,button,other,attributes,get items(){return items},get opened(){return opened}}
}
test('modal identifies its current heading instead of focusing an arbitrary destructive first action',()=>{
 const f=fixture();doc.activeElement=doc.body;replaceModalContent(f.dialog,f.content,'same')
 assert.equal(f.opened,1);assert.equal(f.attributes['aria-labelledby'],'active-dialog-title')
 assert.equal(doc.activeElement,f.items[0]);assert.equal(f.items[0].tabIndex,-1)
 replaceModalContent(f.dialog,f.content,'new');assert.equal(f.opened,1);assert.equal(doc.activeElement.textContent,'Audio')
 replaceModalContent(f.dialog,f.content,'no-heading');assert.equal(f.attributes['aria-label'],'Game details');assert.equal(f.attributes['aria-labelledby'],undefined);assert.equal(doc.activeElement,f.content)
})
test('same-screen replacements retain exact enabled controls, not just sibling action type',()=>{
 const f=fixture();f.dialog.open=true;doc.activeElement=f.button;
 replaceModalContent(f.dialog,f.content,'same');assert.equal(doc.activeElement.dataset.mode,'all')
 assert.notEqual(doc.activeElement,f.button);assert.notEqual(modalControlKey(f.button),modalControlKey(f.other))
 replaceModalContent(f.dialog,f.content,'disabled');assert.equal(doc.activeElement.textContent,'Units')
})
test('close recovers only lost focus; never steals a valid active control',()=>{
 const f=fixture(),home=node('BUTTON','Continue'),tab=node('BUTTON','Map'),other=node('BUTTON','Another control')
 home.getClientRects=()=>[];doc.querySelector=sel=>sel==='#home-play'?home:tab
 doc.activeElement=doc.body;recoverModalFocus(f.dialog);assert.equal(doc.activeElement,tab)
 doc.activeElement=other;recoverModalFocus(f.dialog);assert.equal(doc.activeElement,other)
 f.dialog.open=true;doc.activeElement=doc.body;recoverModalFocus(f.dialog);assert.equal(doc.activeElement,doc.body)
})
test('game and report menus share the focus lifecycle',()=>{
 const game=readFileSync(new URL('game.js',import.meta.url),'utf8'),support=readFileSync(new URL('support-ui.js',import.meta.url),'utf8');
 assert.match(game,/replaceModalContent\(dlg,\$\('dialog-content'\),html\)/);assert.match(game,/recoverModalFocus\(dlg\)/)
 assert.match(support,/replaceModalContent\(dialog,content,html\)/)
})
