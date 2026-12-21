import {AS_OF,SECTIONS} from '../demo/harbour-island/deliverables.js';
export const STATES=['Accepted','Submitted','Blocked','In progress','Not started'];
export const slugs={'Accepted':'accepted','Submitted':'submitted','Blocked':'blocked','In progress':'progress','Not started':'open'};
export const stateOf=r=>STATES.includes(r.status)?r.status:'Not started';
export function summarize(rows,asOf=AS_OF){
 const states=Object.fromEntries(STATES.map(s=>[s,0]));for(const r of rows)states[stateOf(r)]++;
 return {total:rows.length,accepted:states.Accepted,outstanding:rows.length-states.Accepted,percent:rows.length?Math.round(states.Accepted*100/rows.length):0,late:rows.filter(r=>stateOf(r)!=='Accepted'&&r.due&&r.due<asOf).length,states};
}
export function groupRows(rows){
 const areas=new Map();for(const r of rows){const g=areas.get(r.section)||[];g.push(r);areas.set(r.section,g)}
 return [...areas].sort(([a],[b])=>(SECTIONS.indexOf(a)+1||99)-(SECTIONS.indexOf(b)+1||99)).map(([section,records])=>({section,records:[...records].sort((a,b)=>a.code.localeCompare(b.code,undefined,{numeric:true})),...summarize(records)}));
}
export function filtered(rows,{state='',query='',area='',late=false,asOf=AS_OF}={}){
 const q=query.trim().toLocaleLowerCase();
 return rows.filter(r=>(!state||stateOf(r)===state)&&(!area||r.section===area)&&(!late||stateOf(r)!=='Accepted'&&r.due&&r.due<asOf)&&(!q||[r.code,r.title,r.owner,r.section,r.reviewNote,r.reviewReference,r.obligation,r.activity].some(v=>String(v||'').toLocaleLowerCase().includes(q))));
}
export function reviewChange(record,{status,reviewedBy,reviewReference,reviewNote,confirm=false,sourceStatus=''},now=new Date().toISOString()){
 if(!STATES.includes(status))throw Error('Choose a valid deliverable status.');
 const name=String(reviewedBy||'').trim().slice(0,80),ref=String(reviewReference||'').trim().slice(0,180),note=String(reviewNote||'').trim().slice(0,500);
 if(!name)throw Error('Enter the person recording this update.');
 if(!note)throw Error('Enter the review note or reason for the change.');
 if(status==='Accepted'&&(!ref||!confirm))throw Error('Acceptance requires a review reference and explicit acknowledgement.');
 if(status==='Accepted'&&sourceStatus==='Not met')throw Error('The linked obligation is marked Not met. Resolve its review before recording acceptance.');
 return {...record,status,reviewedBy:name,reviewReference:ref,reviewNote:note,updated:now,illustrative:false};
}
export function missingExamples(examples,have,history){
 const ever=new Set([...have,...history]);return examples.filter(([,id])=>!ever.has(id));
}
export const SOURCE_ROUTES={commitments:'commitments',wbs:'wbs',activities:'schedule',requirements:'requirements',rfis:'rfi',submittals:'submittals'};
export const sourceHref=ref=>SOURCE_ROUTES[ref.kind]?'../apps/'+SOURCE_ROUTES[ref.kind]+'.html?show='+encodeURIComponent(ref.id):'../apps/atlas.html#rec='+encodeURIComponent(ref.kind)+'/'+encodeURIComponent(ref.id);
