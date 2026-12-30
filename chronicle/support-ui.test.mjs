// The report and field journal menus, with just enough of a page to tap in.
import test from 'node:test';import assert from 'node:assert/strict';
globalThis.MutationObserver=class{observe(){}};
const heard=[],element=()=>({textContent:'',innerHTML:'',className:'',scrollTop:9,dataset:{},open:false,opened:0,showModal(){this.open=true;this.opened++},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){},removeAttribute(){},contains:()=>false,focus(){}});
class Element{constructor(action){this.dataset={support:action}}closest(q){return q==='[data-support]'?this:null}}
const page={dialog:element(),'dialog-content':element()};
Object.assign(globalThis,{Element,window:{addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},location:{search:'',pathname:'/chronicle/'},
 document:{hidden:false,getElementById:id=>page[id]||null,addEventListener:(kind,run)=>heard.push([kind,run]),querySelector:()=>null}});
page.dialog.ownerDocument=document;
await import('./support-ui.js');
const tap=action=>{for(const [kind,run] of heard)if(kind==='click')run({target:new Element(action)})};
test('Stories of the gateways opens from the Journal, where no dialog is open',()=>{
 page.dialog.className='codex-workspace';tap('journal');
 assert.equal(page.dialog.open,true);assert.equal(page.dialog.className,'','an earlier page leaves nothing behind');
 assert.match(page['dialog-content'].innerHTML,/field journal/);assert.equal(page['dialog-content'].scrollTop,0)
});
test('inside the open game menu the dialog stays as it is',()=>{
 page.dialog.opened=0;tap('report');assert.equal(page.dialog.opened,0);assert.match(page['dialog-content'].innerHTML,/Game report/)
});
