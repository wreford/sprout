import assert from 'node:assert/strict';
import {newRoom,newProposal,weeksFrom,roomProposals,tradesFor} from '../2/apps/iap-room-model.js';
const room=newRoom({code:'a9d3xy',project:'harbour-island',week:'2027-04-19',title:'Site offices'});
assert.equal(room.code,'A9D3XY');assert.equal(weeksFrom(room.week)[7],'2027-06-07');assert.throws(()=>weeksFrom('2027-02-30'));assert.throws(()=>weeksFrom('2027-04-20'));
const p=newProposal({room,id:'p1',proposer:' Crew lead ',trade:'electrician',date:'2027-04-26',days:'3',work:'Route power',constraint:'Locates done'});
assert.equal(p.status,'pending');assert.equal(p.project,'harbour-island');assert.equal(p.days,3);assert.equal(p.proposer,'Crew lead');assert.equal(p.activity,'');
for(const patch of [{date:'2027-04-27'},{days:0},{days:1.5},{work:''},{proposer:''},{trade:''}])assert.throws(()=>newProposal({room,id:'p1',proposer:'Crew lead',trade:'electrician',date:'2027-04-26',days:3,work:'Route power',...patch}));
assert.deepEqual(roomProposals([p,{...p,project:'other'},{...p,room:'OTHER1'}],room),[p]);assert.deepEqual(tradesFor([{project:room.project,crew:'civil'},{project:room.project,crew:'civil'},{project:'other',crew:'spark'}],room.project),['civil']);console.log('IAP room model passed');
