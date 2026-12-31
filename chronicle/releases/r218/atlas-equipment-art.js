// Visual-only Atlas outfit art. No gameplay bonuses, inventory writes or
// migrated-save assumptions: only actually equipped wearables select a look.
import {gearTreeWearables} from './gear-tree.js';
export const ATLAS_OUTFIT_ART=Object.freeze({
 62:Object.freeze({i:0,x:60.75,y:9,w:75.75,h:171.75,groundX:95.25,groundWidth:55.5,bodyHeight:170,file:'atlas-outfit-hat-v194.webp'}),
 63:Object.freeze({i:0,x:59.25,y:10.5,w:75.75,h:170.25,groundX:95.625,groundWidth:53.25,bodyHeight:170,file:'atlas-outfit-coat-v194.webp'}),
 64:Object.freeze({i:0,x:59.25,y:9,w:75.75,h:171.75,groundX:95.625,groundWidth:53.25,bodyHeight:170,file:'atlas-outfit-hat-coat-v194.webp'})
});
export function atlasOutfitIndex(unit,state){
 if(unit?.type!=='traveler'||unit.faction||state?.equipmentMode!==1)return null;
 const worn=state.gearTreeMode===1?gearTreeWearables(state):Array.isArray(state.backpack?.items)?state.backpack.items:[];
 const hat=worn.some(item=>item?.type==='wayfinder-hat'),coat=worn.some(item=>item?.type==='traveller-coat'||item?.type==='pilgrim-mantle');
 return hat&&coat?64:hat?62:coat?63:null;
}

// The paper doll uses the same genuinely worn look, at portrait resolution.
export function atlasOutfitPortrait(unit,state){
 const n=atlasOutfitIndex(unit,state);return n===62?'atlas-portrait-hat-v196.webp':n===63?'atlas-portrait-coat-v196.webp':n===64?'atlas-portrait-hat-coat-v196.webp':'atlas-jackson.webp';
}
