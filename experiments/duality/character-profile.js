const key='duality-character-v1';
export const people=Object.freeze({android:'Vesper',cyborg:'Lumi',vale:'Vale'});
export const identities=Object.keys(people);
export const identityIndex=id=>identities.indexOf(id);
export const defaultPair=['android','cyborg'];
export function validPair(a){return Array.isArray(a)&&a.length===2&&a[0]!==a[1]&&a.every(id=>identities.includes(id))}
export function chooseIdentity(pair,mix,id){
 if(!identities.includes(id))throw Error('Unknown character');
 if(pair.includes(id))return {pair:pair.slice(),identity:pair.indexOf(id)};
 const current=pair[mix<.5?0:1];
 return {pair:[current,id],identity:1}
}
export function readProfile(){
 let p={};try{p=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 const valid=(v,max,def)=>Number.isInteger(v)&&v>=0&&v<=max?v:def;
 const id=Number.isFinite(p.identity)?Math.max(0,Math.min(1,p.identity)):1;
 let top=valid(p.top,4,3),bottom=valid(p.bottom,4,3);
 if(top>=3||bottom>=3)top=bottom=Math.max(top,bottom);
 return {identity:id,pair:validPair(p.pair)?p.pair.slice():defaultPair.slice(),top,bottom,lighting:valid(p.lighting,2,0),mood:valid(p.mood,11,0)}
}
export function saveProfile(patch){const merged={...readProfile(),...patch};try{localStorage.setItem(key,JSON.stringify(merged))}catch{}return merged}
