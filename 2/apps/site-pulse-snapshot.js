// Spatial observation viewer reads only what it draws. Changes to field
// records do not reload or rebuild the immutable project plan.
export const MAP_KINDS=['projects','portfolios','model-sites','model-elements'];
export const FIELD_KINDS=['field-reports','orgs','messages'];
export const PULSE_KINDS=[...MAP_KINDS,...FIELD_KINDS];
export async function readPulseKinds(store,kinds){
 const keys=kinds.filter(k=>PULSE_KINDS.includes(k)&&k!=='messages');if(!keys.length)return {};
 const rows=await store.query(`select kind,case when kind='model-elements' then json_object('id',id,'model',data->>'model','element',data->>'element','box',json_extract(data,'$.box')) else data end data from records where kind in (${keys.map(()=>'?').join(',')}) and (kind<>'model-elements' or coalesce(data->>'detailOf','')='') order by kind,pos`,keys);
 const out=Object.fromEntries(keys.map(k=>[k,[]]));for(const row of rows)(out[row.kind]||=[]).push(JSON.parse(row.data));return out;
}
// Queue keeps all kinds until the newest complete read is committed. A
// second SQLite event cannot erase the effects of a superseded first read.
export function pulseChanges(){let generation=0;const dirty=new Set(PULSE_KINDS);return {invalidate(kinds){const relevant=kinds.length?kinds.filter(k=>PULSE_KINDS.includes(k)):PULSE_KINDS;if(!relevant.length)return false;for(const k of relevant)dirty.add(k);generation++;return true},start(){return {generation:++generation,kinds:[...dirty]}},current(run){return run.generation===generation},commit(run){if(run.generation!==generation)return false;for(const k of run.kinds)dirty.delete(k);return true}}}
