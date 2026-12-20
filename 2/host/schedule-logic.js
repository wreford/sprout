// Relationship vocabulary of the canonical Schedule engine. Preserve duplicate
// input so authors can flag bad logic rather than silently normalizing it away.
export const parseIds=v=>(Array.isArray(v)?v:String(v??'').split(',')).map(x=>String(x).trim()).filter(Boolean);
export const edges=a=>[...parseIds(a.after).map(id=>({id,type:'FS'})),...parseIds(a.with).map(id=>({id,type:'SS'}))];
