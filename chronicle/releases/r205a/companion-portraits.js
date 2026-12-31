// Keep portrait selection independent from saved companion stats and historical
// sprite indices. Older saves and all four earlier portraits remain intact.
const newIds=['sampo','vineta','redoubt'];
export function companionPortrait(id,legacyIndex){
 const current=['ravenna','twain-court'].indexOf(id);if(current>=0)return {file:'companions-v173.webp',index:current,cols:2,rows:1};
 const recent=['ladyland','lucian'].indexOf(id);
 if(recent>=0)return {file:'companions-v126.webp',index:recent,cols:2,rows:1};
 const i=newIds.indexOf(id);
 if(i>=0)return {file:'companions-v123.webp',index:i,cols:3,rows:1};
 return Number.isInteger(legacyIndex)&&legacyIndex>=0&&legacyIndex<4?{file:'companions-v64.webp',index:legacyIndex,cols:2,rows:2}:null;
}
export function portraitPosition(p){
 return {size:p.cols*100+'% '+p.rows*100+'%',position:(p.cols>1?(p.index%p.cols)*100/(p.cols-1):50)+'% '+(p.rows>1?Math.floor(p.index/p.cols)*100/(p.rows-1):50)+'%'};
}
export function companionPortraitStyle(id,index){
 const p=companionPortrait(id,index);if(!p)return '';
 const {size,position}=portraitPosition(p);
 return 'background-image:url(art/'+p.file+');background-size:'+size+';background-position:'+position;
}

// Larger encyclopedia detail only; keep established portrait heads in roster and scenes.
export function companionFigureCard(id){return id==='plateau'?'mara-card-v169.webp':id==='roc'?'idris-card-v169.webp':null}
