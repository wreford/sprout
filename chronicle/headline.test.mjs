import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {DEFAULT_AUTO} from './automation.js';import {endTurn} from './turn-flow.js';import {turnHeadline} from './headline.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
function begin(size='compact'){let s=G.newLanding(824201,{id:'random',size,pace:'standard'});const map=G.campaignMap(s);s=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}).state;return {s:G.clone(s),map}}
const say=(s,...lines)=>{for(const text of lines)s.log=[{turn:s.turn,text},...s.log]};
const next=(s,change=()=>{})=>{const q=G.clone(s);q.turn++;change(q);return q};
test('a finished discovery is the headline even when rival news is logged after it, and both stay in history',()=>{
 const {s}=begin(),q=next(s,q=>{q.techs.push('sailing');say(q,'Seafaring discovered.','Egypt completed Great Pyramid.')}),h=turnHeadline(s,q);
 assert.deepEqual(h,{kind:'discovery',text:'Seafaring discovered · Scouts and envoys cross open water.'});assert.deepEqual(q.log.slice(0,2).map(l=>l.text),['Egypt completed Great Pyramid.','Seafaring discovered.']);
 assert.equal(turnHeadline(s,next(s,q=>q.techs.push('irrigation','pottery'))).text,'Irrigation and Pottery discovered.');
 for(const t of G.TECHS){const x=turnHeadline({...s,techs:[]},next({...s,techs:[]},q=>q.techs.push(t.id))).text;assert(x.startsWith(t.name+' discovered · '));assert(x.length<110)}
});
test('without a discovery the turn reads as before',()=>{
 const {s}=begin();assert.deepEqual(turnHeadline(s,next(s,q=>say(q,'Persia and Mali sign a pact.'))),{kind:'news',text:'Persia and Mali sign a pact.'});assert.deepEqual(turnHeadline(s,next(s)),{kind:'plain',text:'Turn '+(s.turn+1)+' begins.'});
 assert.equal(turnHeadline(s,next(s,q=>{q.rivals[0].techs=['sailing']})).kind,'plain','a rival’s discovery is not yours');
});
test('the end of the game, then danger, come before a discovery',()=>{
 const {s}=begin(),learn=q=>{q.techs.push('sailing');say(q,'Seafaring discovered.')};
 assert.equal(turnHeadline(s,next(s,q=>{learn(q);q.victory='Gateway victory';say(q,'Gateway victory · The chronicle ends.')})).text,'Gateway victory · The chronicle ends.');
 assert.equal(turnHeadline(s,next(s,q=>{learn(q);q.victory='Civic victory'})).kind,'end');
 assert.equal(turnHeadline(s,next(s,q=>{learn(q);q.rivals[1].war=true})).text,s.rivals[1].name+' declares war on you.');
 const c=s.cities[0],raid=q=>{q.rivals[0].war=true;q.rivals[0].units=[{id:9001,type:'warrior',tile:G.adjacent(c.tile)[0],mp:2,hp:100}]};s.rivals[0].war=true;s.rivals[0].units=[];
 assert.equal(turnHeadline(s,next(s,q=>{learn(q);raid(q)})).text,'Enemies near '+c.name+'.');const siege=next(s,raid);assert.equal(turnHeadline(siege,next(siege,learn)).kind,'discovery','a siege already known does not hide it');
 const two=next(s,q=>q.cities.push({...G.clone(c),id:777,name:'Haven',tile:0}));assert.equal(turnHeadline(two,next(two,q=>{learn(q);const [x]=q.cities.splice(1,1);q.rivals[0].cities.push(x)})).text,s.rivals[0].name+' captured Haven.');
 const scout=s.units.find(u=>u.type==='scout');s.cities=[];const held=next(s,q=>{q.units.find(u=>u.id===scout.id).held=true});assert.equal(turnHeadline(held,next(held,q=>{learn(q);raid(q)})).text,'Enemy near your waiting Scout.');
});
test('a real turn gives the same headline from the worker’s copy and from the page',()=>{
 const {s,map}=begin('large');s.research='sailing';s.science=500;const now=G.freeze(s),out=endTurn(E,now,map,{settings:DEFAULT_AUTO,overrides:{},skip:[]}),copy=structuredClone(out.state);
 assert(out.state.techs.includes('sailing'));assert.equal(turnHeadline(now,out.state).text,'Seafaring discovered · Scouts and envoys cross open water.');assert.deepEqual(turnHeadline(now,copy),turnHeadline(now,out.state));
});
