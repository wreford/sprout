// The canonical activity record's relationship fields. Signed lag is in workdays.
export const parseIds=v=>(Array.isArray(v)?v:String(v??'').split(',')).map(x=>String(x).trim()).filter(Boolean);
export const relationFields={FS:'after',SS:'with',FF:'finish-after',SF:'finish-with'};
export const edges=a=>Object.entries(relationFields).flatMap(([type,field])=>parseIds(a[field]).map(id=>({id,type,...(a.lag?.[id]?{lag:Number(a.lag[id])}:{})})));
export const relationshipOffset=(p,q,type,lag=0)=>({FS:p,SS:0,FF:Math.max(0,p-1)-Math.max(0,q-1),SF:-Math.max(0,q-1)})[type]+lag;
