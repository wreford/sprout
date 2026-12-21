import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sprout,reader,text} from '../lab/lab.js';
import {seedRows} from '../demo/demo.js';
const [{C,up},{fromRecord,FIELDS},vt]=await Promise.all([sprout(),reader(),text('2/host/view.sp')]);
const view=C.scope(C.exec(C.load(vt,'view'),up).cell,up);
const source=await text('2/apps/lessons-ahead.sp'),p=C.exec(C.load(source,'lessons-ahead'),view).cell,sc=C.scope(p,view);
const fn=k=>C.get(p,k,sc);
const reference=C.exec(C.load('old-words : [text | if (text = "") [[], text as-id split "-" keep [word | word split "" count > 3 and (word is-in common = false)]]]','reference'),sc).cell;
const old=C.get(reference,'old-words',sc), words=fn('words-of');
const db={};for(const [kind,,r] of seedRows(null))(db[kind]??=[]).push(r);
const corpus=['', '?!','Stair, landing and ramp','north-east pump; WHERE?','Équipement / 12-ABCD','\tspace\nlines',...db.lessons.flatMap(x=>[x.title,x.happened,x.learned])];
let start=performance.now(),expected=corpus.map(t=>C.toJS(C.call(old,t,sc))),refMs=performance.now()-start;
start=performance.now();const actual=corpus.map(t=>C.toJS(C.call(words,t,sc))),fastMs=performance.now()-start;
assert.deepEqual(actual,expected);
const rows=k=>C.list(db[k].map(r=>fromRecord(JSON.stringify(r),FIELDS[k])));
const build=C.exec(C.load('state-of : [as ls ps | start .. [activities := as, lessons := ls, view := [project : "harbour-island", projects : ps, portfolios : []]]]','build'),sc).cell;
const state=C.call(C.get(build,'state-of',sc),C.list([rows('activities'),rows('lessons'),rows('projects')]),sc);
start=performance.now();const res=C.toJS(C.call(fn('ahead'),state,sc));const turnMs=performance.now()-start;
assert.equal(res.length,10);
const drawn=C.toJS(C.call(fn('draw'),state,sc));assert.ok(drawn);
// Compare the whole matching result and order, not only tokenization. The
// original matcher keeps the activity term order and preserves lesson order.
const priorWords=t=>C.toJS(C.call(old,t,sc));
const lessonTerms=db.lessons.map(l=>({id:l.id,title:l.title,terms:priorWords(l.title+' '+l.happened+' '+l.learned)}));
for(const a of res){const terms=[...new Set([...priorWords(a.name),...priorWords(a.weather||'')])];const expectedMatches=lessonTerms.map(l=>({id:l.id,title:l.title,shared:terms.filter(w=>l.terms.includes(w))})).filter(l=>l.shared.length);assert.deepEqual(a.matches,expectedMatches)}

console.log({strings:corpus.length,refMs:Math.round(refMs),fastMs:Math.round(fastMs),turnMs:Math.round(turnMs),lessons:db.lessons.length});
