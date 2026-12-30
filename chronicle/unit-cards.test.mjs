// The small unit, building and ruler pictures are cut from sheets of two columns.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {NEW_LEADERS,EXTRA_LEADERS,ADDED_LEADERS} from './leaders.js';import {ARM_KEYS,EXPANDED_ARM_KEYS} from './military.js';
import {EXPANDED_WORK_ART,expandedWorkPicture} from './era-looks.js';
const source=readFileSync(new URL('game.js',import.meta.url),'utf8'),line=start=>source.split('\n').find(l=>l.startsWith(start));
const {cardArt,cardGroups}=new Function('ARM_KEYS','EXPANDED_ARM_KEYS','NEW_LEADERS','EXTRA_LEADERS','ADDED_LEADERS','EXPANDED_WORK_ART','expandedWorkPicture',[line('const cardGroups='),line('const cardSources='),line('function cardArt('),'return {cardArt,cardGroups}'].join('\n'))(ARM_KEYS,EXPANDED_ARM_KEYS,NEW_LEADERS,EXTRA_LEADERS,ADDED_LEADERS,EXPANDED_WORK_ART,expandedWorkPicture);
test('every picture card shows one whole cell of its sheet, also when a group has an odd number of cards',()=>{
 let seen=0;
 for(const [group,keys] of Object.entries(cardGroups))for(const [i,key] of keys.entries()){
  const html=cardArt(key),rows=Number(/--rows:([\d.]+)%/.exec(html)?.[1])/100,y=Number(/--ay:([\d.]+)%/.exec(html)?.[1])/100;
  if(!/--rows/.test(html))continue;// A card with a picture of its own.
  assert(Number.isInteger(rows),group+' · '+key+': '+rows+' rows');
  assert(Math.abs(y*(rows-1)-Math.floor(i/2))<1e-6,group+' · '+key+': row '+y*(rows-1)+' for card '+i);seen++
 }
 assert(seen>40)
});

test('new unit atlas uses exact four-column, three-row positions',()=>{for(const [i,k] of EXPANDED_ARM_KEYS.entries()){const html=cardArt(k);assert.match(html,/arms-expansion-v133.webp/);assert(html.includes('background-position:'+100*(i%4)/3+'% '+50*Math.floor(i/4)+'%'))}});

test('each new civil work uses its own 4×3 painting cell',()=>{for(const [i,k] of EXPANDED_WORK_ART.entries()){const html=cardArt(k);assert.match(html,/works-expansion-v135.webp/);assert(html.includes(expandedWorkPicture(i)))}});
