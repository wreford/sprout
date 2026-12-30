import {geometryOf} from './world-geometry.js?v=92-culture';
import {packItems,GEAR,chronoGems} from './atlas-pack.js?v=106-pack';
// Optional alternate paths, not a second visit. The ordinary path retains its
// original cost. A legendary route exists only when a real usable tool is
// packed, and its explicit choice spends one gear and one extra relic charge.
const ROUTES=Object.freeze({
 selenite:Object.freeze({choice:1,key:'lunar-workshop',name:'The lunar workshop',gear:'forge',production:12,text:'Reconstruct a working model of the Selenites’ architecture.'}),
 atlantis:Object.freeze({choice:0,key:'drowned-library',name:'The drowned library',gear:'folio',science:12,text:'Save a second record before the water returns.'}),
 eloi:Object.freeze({choice:1,key:'garden-restoration',name:'The living gardens',gear:'seedvault',food:12,text:'Restore a forgotten garden and carry back its seeds.'})
});
export function legendaryOffer(s,world,index){
 const q=ROUTES[world?.id];if(s.legendaryRoutesVersion!==1||!q||q.choice!==index)return null;
 const hero=s.units.find(u=>u.type==='traveler'),partner=world.id==='eloi'&&hero?s.units.find(u=>u.companion==='eloi'&&u.mastered&&geometryOf(s).distance(u.tile,hero.tile)<=2):null;
 const item=partner?null:packItems(s).find(i=>i.type===q.gear&&i.charges>0);if(!item&&!partner)return null;
 return {key:q.key,name:q.name,item:item?.id??null,gear:item?GEAR[item.type].name:null,companion:partner?'Elian':null,science:q.science||0,production:q.production||0,food:q.food||0,gem:chronoGems(s)<4096?1:0,detail:q.text+(partner?' Mastered Elian is nearby and assists without spending gear.':' Uses 1 charge of '+GEAR[item.type].name+'.'),charge:1};
}
