// Diagnostic benchmark only. Full fictional seed and synthetic chat history; never reads user data.
// HISTORY=300 node 2/host/pulse-citation-audit.mjs
import {readFileSync} from 'node:fs';
import {sqlite} from '../lab/lab.js';
import {seedRows} from '../demo/demo.js';
import * as E from './store-worker.js';
const count=Number(process.env.HISTORY||300);
const sq=await sqlite(),rows=seedRows(null);globalThis.onmessage=null;let messages=[];globalThis.postMessage=m=>messages.push(m);
const W=await import('./worker.js');await W.prepare(async u=>readFileSync(new URL(u),'utf8'),new sq.oo1.DB(':memory:'));
const source=readFileSync(new URL('../apps/pulse.sp',import.meta.url),'utf8');
const list=rows.filter(([k])=>k==='messages');console.log('Seed records',rows.length,'messages',list.length);
const ids=rows.filter(([k])=>['rfis','requirements','issues','actions','permits','risks','commitments','packages','activities','inventory'].includes(k)).map(([k,id])=>id);
const msgs=Array.from({length:count},(_,i)=>{let id='message-test-'+String(i+1).padStart(5,'0'),a=ids[(i*31)%ids.length],b=ids[(i*71+7)%ids.length];return ['messages',id,{id,project:'harbour-island',thread:'organization-23',who:'Fixture',at:'2027-04-19 07:00',kind:'talk',text:'Follow up '+a,cites:[a,b],photo:'',place:'',shown:[],report:'',apply:'',replyTo:''},rows.length+i+1]});
E.write(W.store(),{put:[...rows,...msgs].map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),seed:true});
let t=performance.now();await W.opened('pulse',source,'2027-04-19','Priya Raman');console.log('open',Math.round(performance.now()-t));
t=performance.now();messages=[];const state=await W.sent({on:'show',id:'pulse-threads'});console.log('channels ms',Math.round(performance.now()-t),'state legacy',state?.legacy,'source records',state?.records?.length,'notes',messages.flatMap(x=>x.notes||[]).join('|').slice(0,600));
