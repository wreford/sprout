const key='duality-character-v1';
export function readProfile(){
 let p={};try{p=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 const valid=(v,max,def)=>Number.isInteger(v)&&v>=0&&v<=max?v:def;
 const id=Number.isFinite(p.identity)?Math.max(0,Math.min(1,p.identity)):1;
 let top=valid(p.top,4,3),bottom=valid(p.bottom,4,3);
 if(top>=3||bottom>=3)top=bottom=Math.max(top,bottom);
 return {identity:id,top,bottom,lighting:valid(p.lighting,2,0),mood:valid(p.mood,11,0)}
}
export function saveProfile(patch){const merged={...readProfile(),...patch};try{localStorage.setItem(key,JSON.stringify(merged))}catch{}return merged}
