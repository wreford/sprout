import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8'),html=read('2/lab/one-shift-one-plan.html');
const data=id=>JSON.parse(html.match(new RegExp('id="'+id+'">([\\s\\S]*?)</script>'))[1]);
const audio=data('audio-data'),ordered=data('cue-data'),frames=data('prototype-data');
assert.equal(Object.keys(audio).length,11);assert.equal(frames.length,9);
assert.deepEqual(ordered.map(x=>Number(x.chapter)),Array.from({length:11},(_,i)=>i+1));
for(const [i,chapter] of ordered.entries()){
 const key=String(i+1).padStart(2,'0'),a=audio[key];
 assert.deepEqual(chapter.cues,a.cues,'caption timeline '+key);
 assert.equal(chapter.duration,a.duration);
 assert(existsSync(new URL('2/lab/one-shift-audio/chapter-'+key+'.mp3',root)));
 for(const cue of a.cues){assert(cue.start>=0&&cue.end>cue.start&&cue.end<=a.duration);assert(!/\b(?:marshal(?:l)?|foreman|queuing|volume (?:up|down))\b/i.test(cue.text),cue.text)}
}
const duration=Object.values(audio).reduce((n,c)=>n+c.duration,0);
assert(Math.abs(duration-288.757)<.01);
assert(!/\.volume\s*=/.test(html),'baked score only; avoid runtime hardware volume announcements');
assert(html.includes('one-shift-theme.js'));assert(html.includes('one-shift-site3d.html'));
assert(frames[1].includes('East gate closed')&&frames[1].includes('traffic control person'));
assert(frames[5].includes('traffic control person'));
assert(existsSync(new URL('2/lab/one-shift-audio/score.mp3',root)));
console.log('11 chapter cue timelines, Ontario terms, signage, score, real model and theme references verified.');
