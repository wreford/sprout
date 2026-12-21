// A one-time, same-tab handoff. Project values are never put in a URL or sent
// to an external service. The IDE treats the snapshot as unsaved source and
// runs it under its existing isolated preview guard (including user edits).
const handoff = 'taskiap.ide.living-formula';
const file = new URL('../apps/wbs.sp', import.meta.url);
const LIMIT = 390000;
const quote = s => '"' + String(s).replace(/[\\"{}]/g,c=>'\\'+c).replace(/\r/g,'\\r').replace(/\n/g,'\\n') + '"';
const number = n => typeof n==='number' && Number.isFinite(n) ? n.toLocaleString('en-US',{useGrouping:false,maximumSignificantDigits:21}) : quote(typeof n==='string'?n:'');
function definition(source, name, end) {
  const start=source.indexOf('\n'+name+' :'), finish=source.indexOf('\n'+end,start+1);
  if(start<0||finish<0)throw new Error('Cannot locate deployed SCOPE formula.');
  return source.slice(start+1,finish).trimEnd();
}
export function formulaSource(wbs, inputs, { record='', value }) {
  if(!Number.isFinite(value) || !inputs.length || (record&&!inputs.some(r=>r.id===record)))throw new Error('No matching calculated value.');
  const selected = inputs.find(r=>r.id===record);
  const data=inputs.map(r=>`  [id : ${quote(r.id)}, parent : ${quote(r.parent||'')}, budget : ${number(r.budget)}, seq : ${number(r.seq)}]`).join(',\n');
  const logic=[definition(wbs,'seq-of','#path'),definition(wbs,'budget-indexed','is-detail :'),definition(wbs,'project-rollup','budget-summary-indexed :')].join('\n\n');
  const src=`#taskiap-local-snapshot : true
#notice : "SCOPE calculation snapshot. Nothing in this IDE preview writes to project records."
#try : "Change one input budget or the shared roll-up rule. Watch the selected amount, parent and project respond."
#source : "Deployed SCOPE · /2/apps/wbs.sp · amounts in CAD"
title : "WBS budget roll-up"
kind : "app"

sourced-amount : ${number(value)}
selected-id : ${quote(record)}
parent-id : ${quote(selected?.parent||'')}
-- Input rows captured from CORE. These are sandbox inputs, not replacements.
input-packages : [
${data}
]

-- Production Sprout definitions copied verbatim from SCOPE.
${logic}

-- Preview-only dependent values.
graph : index-of input-packages
selected-value : [id | r : (input-packages find [x | x id = id]), if (r = none) [0, budget-indexed [graph, r] else 0]]
project-total : project-rollup graph
shown : (if (selected-id = "") [project-total, selected-value selected-id])
start : []
update : [state event | state]
draw :
  state |
  column [
    heading "WBS budget roll-up · sandbox"
    para "CORE snapshot · CAD. Change source or an input budget, then return here to compare. No project data is changed."
    row [label "Amount selected in SCOPE", label (sourced-amount dollars)]
    row [label "Preview at selected level", label (shown dollars)]
    row [label "Difference from original", label ((shown - sourced-amount) dollars)]
    if (parent-id = "") [nothing, row [label "Parent package roll-up", label ((selected-value parent-id) dollars)]]
    row [label "Project WBS roll-up", label (project-total dollars)]
  ]
`;
  if(src.length>LIMIT)throw new Error('This snapshot exceeds the IDE working limit.');
  return src;
}
export async function openFormula(target, anchor) {
  if(target?.kind!=='wbs-rollup'||typeof target.project!=='string'||!target.project||typeof target.record!=='string')throw new Error('Unsupported formula.');
  const view=anchor?._n?.formula;
  if(!anchor?.isConnected||!view||['kind','project','record','value'].some(k=>view[k]!==target[k]))throw new Error('Selection changed.');
  const [{query},response]=await Promise.all([import('./store.js'),fetch(file)]);
  if(!response.ok)throw new Error('SCOPE source unavailable.');
  const [inputs,wbs]=await Promise.all([query(`select id, data->>'parent' parent, data->>'budget' budget, data->>'seq' seq
    from records where kind='wbs' and data->>'project'=? and coalesce(json_type(data,'$.planningDetail'),'null')<>'true'
    order by pos,id`,[target.project]),response.text()]);
  sessionStorage.setItem(handoff,JSON.stringify({name:'wbs-rollup-preview',text:formulaSource(wbs,inputs,target),at:Date.now()}));
  location.assign(new URL('../ide/#living-formula',import.meta.url).href);
}
export function takeFormula(){
  try{
    const raw=sessionStorage.getItem(handoff); sessionStorage.removeItem(handoff);
    const p=JSON.parse(raw);
    if(p?.name==='wbs-rollup-preview' && typeof p.text==='string'&&p.text.length<=LIMIT&&Date.now()-p.at<300000)return {name:p.name,text:p.text};
  }catch{}
  return null;
}
