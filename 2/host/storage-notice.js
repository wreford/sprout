// Presentation only. A volatile store never silently becomes durable, and
// newer demonstration fixtures never imply the user's existing rows must reset.
export function storageNotice(data={},stale=false,seen=false){
 const memory=data.where==='memory';
 if(data.migrationWarning)return {kind:'warning',text:String(data.migrationWarning)+(memory?' Changes in this tab may be temporary.':''),title:String(data.migrationWarning)};
 if(memory)return {kind:'memory',text:'Temporary storage. Changes in this tab may be lost when it closes.',title:String(data.why||'')};
 if(stale&&!seen)return {kind:'update',text:'New example data is available. Your current records are unchanged. Start again in Tools only if you want to replace them.',title:''};
 return {kind:'none',text:'',title:''};
}
