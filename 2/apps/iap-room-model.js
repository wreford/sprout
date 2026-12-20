// IAP room records describe proposed work, not activities. No network or account claims.
export const CODE = /^[A-Z2-9]{6}$/;
export const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const text = (v, max) => String(v ?? '').trim().replace(/\s+/g,' ').slice(0,max);
export const codeOf = v => String(v ?? '').trim().toUpperCase();
export function weeksFrom(day) {
  if (!DAY.test(day)) throw Error('Choose a valid wall Monday.');
  const d = new Date(day+'T00:00:00Z');
  if (!Number.isFinite(+d) || d.toISOString().slice(0,10)!==day || d.getUTCDay()!==1) throw Error('Choose the same Monday as the Schedule wall.');
  return Array.from({length:8},(_,i)=>new Date(+d+i*604800000).toISOString().slice(0,10));
}
export function newRoom({code, project, week, title}) {
  code=codeOf(code); if(!CODE.test(code) || !project) throw Error('Choose a project and room code.');
  weeksFrom(week);
  return {id:'iap-room-'+code, code, project, week, title:text(title,80)||'Pull planning', created:new Date().toISOString()};
}
export function newProposal({room,id,proposer,trade,date,days,work,constraint}) {
  proposer=text(proposer,80);trade=text(trade,80);work=text(work,180);constraint=text(constraint,180);days=Number(days);
  if(!room || !id || !proposer || !trade || !work) throw Error('Name, trade and work are required.');
  if(!weeksFrom(room.week).includes(date) || !Number.isInteger(days) || days<1 || days>365) throw Error('Choose a room week and 1–365 whole working days.');
  return {id,project:room.project,room:room.code,proposer,trade,date,days,text:work,constraint,status:'pending',activity:'','committed-by':'',created:new Date().toISOString()};
}
export function roomProposals(rows,room) {
  return (rows||[]).filter(r=>r.project===room.project&&r.room===room.code).sort((a,b)=>a.date.localeCompare(b.date)||a.created.localeCompare(b.created));
}
export function tradesFor(activities,project) {
  return [...new Set((activities||[]).filter(x=>x.project===project).map(x=>text(x.crew,80)).filter(Boolean))].sort();
}
