// Build one immutable seed payload per SQLite write. The history's current
// version and current record normally hold exactly the same JSON. Reuse the
// one serialization instead of allocating a second project-sized string set.
// Different historical object versions are still serialized independently.
export function seedPayload(rows,past){
 const current=new WeakMap();
 const put=rows.map(([k,id,r,pos])=>{const data=JSON.stringify(r);current.set(r,data);return [k,id,data,pos]});
 return {put,past:past(rows,r=>current.get(r)??JSON.stringify(r)),seed:true};
}
