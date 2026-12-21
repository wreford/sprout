import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {indexXray,reveal} from './site-xray-model.js';
import {connectionActions,recordRoute,orderedConnections,relationType} from './site-connections.js';
const r=(id,kind,obj={})=>({id,kind,...obj});
const target={id:'tower',type:'element',project:'harbour-island',model:'harbour-island',date:'2027-06-13'};
const base=[
 r('tower','model-elements',{model:'harbour-island',component:'c'}),
 r('c','components',{activity:'work',wbs:'account'}),
 r('work','activities',{wbs:'account',start:'2027-06-12'}),
 r('account','wbs',{parent:'pack',type:'WBS'}),
 r('pack','wbs',{type:'CWP'}),
 r('same-project-but-unlinked','risks'),
 r('risk','risks',{links:'work'}),
 r('requirement','requirements',{links:'c'}),
 r('report','field-reports',{title:'Field photo',photo:true}),
 r('r-other','field-reports',{photo:true}),
];
test('canonical deep links are driven by actual selected graph chains',()=>{
  const result=reveal(indexXray(base,target.model,[{element:'tower',report:'report'}]),target);
  const set=Object.fromEntries(connectionActions(result,target).map(q=>[q.label,q.href]));
  assert.match(set.Schedule,/schedule-studio\.html\?project=harbour-island&activity=work&date=2027-06-13$/);
  assert.match(set.PULSE,/site-pulse\.html\?project=harbour-island&report=report$/);
  assert.match(set.TRACE,/requirements\.html\?/);assert.match(set.TRACE,/show=requirement/);
  assert.match(set.Risks,/show=risk/);assert.match(set.PACK,/type=CWP&show=pack$/);
  assert.match(set.ROUNDS,/kind=field-reports&show=report/);
  assert.match(set.Xtrůd,/parametricIDE\/\?part=tower&kind=model-elements$/);
  assert.match(set.Inspect,/object=tower/);assert.match(set.CORE,/#rec=components\/c$/);
  assert.equal(Object.values(set).some(u=>u.includes('unlinked')||u.includes('r-other')),false);
});
test('folders that are not PACK records and non-Harbour part libraries never guessed',()=>{
  const result=reveal(indexXray(base.slice(0,4).map(x=>x.id==='tower'?{...x,model:'other'}:x),'other'),{...target,model:'other'});
  const set=connectionActions(result,{...target,model:'other',project:'other'});
  assert.deepEqual(set.map(x=>x.label),['Schedule','Inspect','CORE']);
  assert.doesNotMatch(recordRoute(base[2],'other','garbage'),/date=/);
});
test('direct and explicit context have independent truthful labels and rank',()=>{
  const ctx={record:r('b','risks',{status:'Open'}),reasons:['Via activity work ← links']};
  const primary={record:r('a','risks',{status:'Closed'}),reasons:['Component ← links']};
  assert.deepEqual(orderedConnections([ctx,primary]),[primary,ctx]);
  assert.equal(relationType(ctx),'Via activity');assert.equal(relationType(primary),'Direct link');
});
