// Every block recipe compiles into a real Sprout function. No data is embedded in the source.
const spec=(label,text,number='',group='')=>({label,fields:['id',...text.split(' ').filter(Boolean),...number.split(' ').filter(Boolean)],numeric:number.split(' ').filter(Boolean),groups:group.split(' ').filter(Boolean)});
export const DATASETS={
 rfis:spec('RFIs','title discipline to due status court','days','status discipline court'),
 requirements:spec('Requirements','title source verify need have status owner','', 'status verify owner'),
 risks:spec('Risks','title owner cause effect response status trend','p i cost days','status trend owner'),
 activities:spec('Schedule activities','name wbs start finish crew owner critical','pct size float','crew owner critical'),
 wbs:spec('Work breakdown','name type discipline owner status','', 'type discipline status owner'),
 actions:spec('Action log','title owner due status','', 'status owner'),
 'field-reports':spec('PULSE observations','title type at level location','', 'type level'),
 permits:spec('Permits','title status applied issued expires','', 'status'),
 commitments:spec('Commitments','title kind vendor status wbs awarded','budget value invoiced','kind status'),
 inventory:spec('Materials inventory','title unit status need location','ordered received issued','status unit'),
 components:spec('Model components','name ifc part wbs activity end','cost carbon','ifc end'),
 assumptions:spec('Assumptions','title owner status made verify','', 'status owner'),
 decisions:spec('Decisions','title on by','', 'by'),
 punch:spec('Punch list','title location trade status','', 'trade status'),
 submittals:spec('Submittals','title from due status spec','', 'status spec'),
 'round-plans':spec('Recurring rounds','title category cadence owner active','', 'category cadence active'),
 deliverables:spec('Contract deliverables','title section owner due status code','', 'section status owner'),
 lessons:spec('Lessons learned','title category applied','', 'category')
};
const recipe=(dataset,group,metric='count',field='',filter='',op='eq',value='',display='bars')=>({dataset,group,metric,field,filter,op,value,display,limit:100});
export const EXAMPLES=[
 {name:'RFI workload',summary:'Count RFIs by status.',recipe:recipe('rfis','status')},
 {name:'Requirements review',summary:'Trace status breakdown.',recipe:recipe('requirements','status')},
 {name:'Crew schedule',summary:'Stored activities by crew; not attendance.',recipe:recipe('activities','crew')},
 {name:'Field observations',summary:'PULSE events by type.',recipe:recipe('field-reports','type')},
 {name:'Committed value',summary:'Sum stored commitment values by contract kind.',recipe:recipe('commitments','kind','sum','value')},
 {name:'Risk register',summary:'Open risk records by owner (not summed exposure).',recipe:recipe('risks','owner','count','','status','eq','Open')},
 {name:'Outstanding punch',summary:'Open deficiencies by trade.',recipe:recipe('punch','trade','count','','status','eq','Open')},
 {name:'Permit watch',summary:'Count permits by stored status; not authorization.',recipe:recipe('permits','status')}
];
export const str=s=>'"'+String(s??'').replaceAll('\\','\\\\').replaceAll('"','\\"').replaceAll('{','\\{').replaceAll('}','\\}').replaceAll('\n','\\n').replaceAll('\r',' ')+'"';
export const MAX_RECORDS=10000,MAX_CODE=20000,MAX_OUTPUT=100;
export function validRecipe(r){
 const d=DATASETS[r.dataset];if(!d)throw Error('Select an exposed dataset.');
 if(r.filter&&!d.fields.includes(r.filter)||r.group&&!d.groups.includes(r.group))throw Error('Invalid field for this dataset.');
 if(!['count','sum','average'].includes(r.metric)||r.metric!=='count'&&!d.numeric.includes(r.field))throw Error('Select a numeric field.');
 if(!['eq','neq','gt','lt'].includes(r.op)||!['bars','table'].includes(r.display))throw Error('Invalid operation or view.');
 if(r.filter&&d.numeric.includes(r.filter)&&!Number.isFinite(Number(r.value)))throw Error('Enter a number.');
 if(r.filter&&['gt','lt'].includes(r.op)&&!d.numeric.includes(r.filter))throw Error('Greater/less-than is for numbers only.');
 return {...r,limit:Math.min(MAX_OUTPUT,Math.max(1,Number(r.limit)||MAX_OUTPUT))};
}
const f=(v,k)=>`(${v} get ${str(k)})`;
export function program(raw){
 const r=validRecipe(raw),d=DATASETS[r.dataset],num=r.filter&&d.numeric.includes(r.filter),target=num?String(Number(r.value)):str(r.value),op={eq:'=',neq:'!=',gt:'>',lt:'<'}[r.op];
 const predicate=r.filter?`records keep [row | (row has ${str(r.filter)}) and (${f('row',r.filter)} ${op} ${target})]`:'records';
 const measure=r.metric==='count'?'matching':`matching keep [row | row has ${str(r.field)}]`;
 const sum=r.metric==='count'?'measured count':`measured total-of [row | ${f('row',r.field)}]`;
 const value=r.metric==='average'?'if (measured count = 0) [0, total / (measured count)]':'total';
 const grouped=r.group?`keys : ((measured each [row | if (row has ${str(r.group)}) [${f('row',r.group)}, "Not specified"]]) unique)
  groups : (keys each [key |
    members : (measured keep [row | (if (row has ${str(r.group)}) [${f('row',r.group)}, "Not specified"]) = key])
    amount : (${r.metric==='count'?'members count':`members total-of [row | ${f('row',r.field)}]`})
    [label : key, value : (${r.metric==='average'?'amount / (members count)':'amount'})]
  ])`:'groups : []';
 return `-- TaskIAP App Creator · ${d.label}
-- Input: project-scoped ${r.dataset} cells supplied by the read-only Lab.
-- Output: a view cell; preview does not save or modify project records.
app : [records |
  matching : (${predicate})
  measured : (${measure})
  total : (${sum})
  result : (${value})
  ${grouped}
  [title : ${str(d.label)}, unit : ${str(r.metric==='count'?'records':r.metric+' '+r.field)}, count : (matching count),
    measured-count : (measured count), metric : result, display : ${str(r.display)}, groups : groups,
    rows : (matching take ${r.limit})]
]
`;
}
export function projectRows(records,dataset){
 const d=DATASETS[dataset];if(!d)throw Error('Unknown dataset');
 return records.map(r=>Object.fromEntries(d.fields.filter(k=>d.numeric.includes(k)?typeof r[k]==='number'&&Number.isFinite(r[k]):['string','boolean','number'].includes(typeof r[k])).map(k=>[k,d.numeric.includes(k)?r[k]:String(r[k])])));
}
export function localCommand(r,text){
 const q=String(text).trim(),v=q.toLowerCase(),d=DATASETS[r.dataset],next={...r};
 if(v==='count'||v==='count records'){next.metric='count';next.field=''}
 else if(v==='show table'||v==='table'){next.display='table'}
 else if(v==='show bars'||v==='bars'||v==='chart'){next.display='bars'}
 else if(v==='clear filter'){next.filter='';next.value=''}
 else if(v==='no grouping'){next.group=''}
 else if(v.startsWith('group by ')){next.group=v.slice(9).trim();if(!d.groups.includes(next.group))throw Error('Available groups: '+d.groups.join(', '))}
 else if(/^(sum|average) /.test(v)){const [metric,field]=v.split(/\s+/);next.metric=metric;next.field=field}
 else if(/^filter [\w-]+ (=|!=|>|<) /.test(q)){const [,field,op,value]=q.match(/^filter ([\w-]+) (=|!=|>|<) (.*)$/);next.filter=field;next.op={'=':'eq','!=':'neq','>':'gt','<':'lt'}[op];next.value=value}
 else throw Error('Local commands: group by status, count, sum value, average pct, filter status = Open, clear filter, show table, no grouping.');
 return validRecipe(next);
}
export function promptFor({source,dataset,request}){
 return ['Please revise this TaskIAP Sprout 2.0 program. Return only Sprout code, with app : [records | ...] producing a cell with title, unit, count, measured-count, metric, display (bars/table), groups (list of [label,value] cells), rows (bounded list). No host effects, network, database or writes. Use only the supplied schema; do not invent project facts.','Schema: '+DATASETS[dataset].fields.join(', '),'Numeric fields: '+DATASETS[dataset].numeric.join(', '),'Request: '+request,'Existing program:',source].join('\n');
}
