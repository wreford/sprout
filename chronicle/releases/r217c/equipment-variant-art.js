// Original alternate wearable atlas. The exact item type selects its cell.
export const WEARABLE_VARIANT_ART='atlas-equipment-v196.webp';
const POS=Object.freeze({'archivist-hood':[0,0],'ironbound-boots':[50,0],'survey-gloves':[100,0],'pilgrim-mantle':[0,100],'wanderer-charm':[50,100]});
export function wearableVariantArt(type){
 const p=POS[type];return p?'<span class="pack-art wearable-art" style="--gear-x:'+p[0]+'%;--gear-y:'+p[1]+'%;background-image:url(art/'+WEARABLE_VARIANT_ART+')!important" aria-hidden="true"></span>':''
}
