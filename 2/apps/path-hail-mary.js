import * as Store from '../host/store.js';
import {KINDS,prepare,bestPlay,initial} from './path-hail-mary-engine.js';
import {dayOf,wdOf,validDate} from '../../engine/time.js';
import {TODAY} from '../demo/data.js';
const $=id=>document.getElementById(id),el=(tag,t,cls)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e};
const q=new URLSearchParams(location.search), wd=d=>wdOf(dayOf(d)), fmt=d=>validDate(d)?new Date(d+'T00:00:00Z').toLocaleDateString('en-CA',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}):'—', pct=n=>(n*100).toFixed(1)+'%';
const state={project:q.get('project')==='ALL'?'':q.get('project')||'',today:validDate(q.get('date'))?q.get('date'):TODAY,target:validDate(q.get('target'))?q.get('target'):'',db:null,epoch:0,worker:null,local:null,ready:null,result:null,selected:0,busy:false,stale:false};
$('today').value=state.today;
const ruleText='Not a promise of feasibility. Resource levelling, workface access, approvals, weather, correlated risks and acceleration costs are not modeled. Review the actual release and execution method.';
const notice=(s,err=false)=>{$('status').textContent=s;$('status').style.color=err?'var(--hm-red)':''};
function updateURL(){const u=new URL(location.href);for(const [k,v] of Object.entries({project:state.project,date:state.today,target:$('target').value}))if(v)u.searchParams.set(k,v);history.replaceState(null,'',u);$('path-back').href='path.html?show=fmc&project='+encodeURIComponent(state.project)}
function busy(v,text='Checking modeled logic…'){state.busy=v;$('progress').hidden=!v;$('progress-copy').textContent=text;$('run').disabled=v||!state.ready||state.stale;for(const k of ['project','today','target','moves','pull','compress'])$(k).disabled=v;}
function showReady(m){
 state.ready=m;state.result=null;state.selected=0;state.stale=false;$('target').value=state.target||m.target;state.target=$('target').value;updateURL();busy(false);
 notice(m.activities+' master activities · '+m.holds+' modeled hold inputs ('+m.undated+' undated) · '+m.risks+' risk inputs · Snapshot '+m.fingerprint+(Store.lasting?'':' · tab-local store'));
 $('plays').replaceChildren(el('p','Choose a stretch target and search. Only the modeled schedule is tested; all source data remains unchanged.'));
 $('counts').textContent='';$('detail').hidden=true;$('actions').hidden=true;$('replay').disabled=true;
 score(m.base,null,true);drawField(m.base,null,$('target').value,false);$('summary').textContent='Baseline odds above refer to the plan finish ('+fmt(m.target)+'). Search recalculates both odds for the selected target.';document.body.dataset.ready='1';
}
function score(base,play,initial=false){
 const card=(title,r,cls)=>{const c=el('div',undefined,'score '+cls);c.append(el('small',title),el('strong',pct(r.odds)),el('span',(initial?'By plan finish':'By stretch target')+' · '+r.hits+'/'+r.runs),el('span','P80 '+fmt(r.p80)),el('span','Model finish '+fmt(r.finish)));return c};
 $('scoreboard').replaceChildren(card('CURRENT PATH',base,''));
 if(play){$('scoreboard').append(card('SELECTED PLAY',play.summary,'best'))}
}
const ns='http://www.w3.org/2000/svg';
function sv(tag,attrs={},text){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n}
function drawField(base,play,target,animate=true){
 if(!validDate(target))return;
 const t=wd(target),a=base.p80wd-t,b=play?play.summary.p80wd-t:a;
 const lo=Math.min(-20,a-10,b-10),hi=Math.max(20,a+12,b+12),x=v=>36+(v-lo)/(hi-lo)*568;
 const s=sv('svg',{viewBox:'0 0 640 270',role:'img','aria-label':'Tactical schedule field. Target '+fmt(target)+', baseline P80 '+fmt(base.p80)+(play?', play P80 '+fmt(play.summary.p80):'')});
 s.append(sv('rect',{width:640,height:270,fill:'#153b35'}));
 for(let i=0;i<10;i++)s.append(sv('rect',{x:i*64,y:0,width:64,height:270,fill:i%2?'#193f39':'#1b493f',opacity:.82}));
 const tx=x(0);s.append(sv('rect',{x:35,y:35,width:Math.max(0,tx-35),height:190,fill:'#7ae2c4','fill-opacity':.10}));
 s.append(sv('rect',{x:35,y:35,width:568,height:190,fill:'none',stroke:'#c7e8dc','stroke-opacity':.35,'stroke-width':1.5}));
 const span=hi-lo,step=[5,10,20,30,50,100,200,500].find(z=>z>=span/7)||Math.ceil(span/7);
 for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step){const at=x(v);s.append(sv('line',{x1:at,y1:35,x2:at,y2:225,stroke:'#e1f7ed','stroke-opacity':v===0?0:.24,'stroke-dasharray':v===0?'none':'4 5'}));if(v!==0)s.append(sv('text',{x:at,y:245,'text-anchor':'middle',fill:'#c3ddd5','font-size':10},(v>0?'+':'')+v+'d'))}
 s.append(sv('line',{x1:tx,y1:31,x2:tx,y2:226,stroke:'#9cf9d8','stroke-width':3,'stroke-dasharray':'6 4'}),sv('path',{d:'M'+(tx-12)+' 35V17h24v18M'+tx+' 35V50',fill:'none',stroke:'#f3d28f','stroke-width':2.5}),sv('text',{x:Math.min(573,Math.max(67,tx)),y:17,'text-anchor':'middle',fill:'#effff7','font-size':11,'font-weight':800},'TARGET'),sv('text',{x:Math.min(580,Math.max(62,tx)),y:260,'text-anchor':'middle',fill:'#95e9cf','font-size':10},fmt(target)));
 const ax=x(a),bx=x(b),ay=152,by=95;
 s.append(sv('line',{x1:ax,y1:42,x2:ax,y2:226,stroke:'#f3c78e','stroke-width':1.5,'stroke-opacity':.7}),sv('circle',{cx:ax,cy:ay,r:9,fill:'#f3c78e',stroke:'#fff','stroke-width':1.5}),sv('text',{x:Math.max(85,Math.min(548,ax)),y:ay+25,'text-anchor':'middle',fill:'#f5dfb6','font-size':11,'font-weight':700},'CURRENT P80'));
 if(play){
  const path='M'+ax+' '+ay+'Q'+((ax+bx)/2)+' '+Math.min(64,by-10)+' '+bx+' '+by,motion=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;const route=sv('path',{d:path,stroke:'#9bf6dd','stroke-width':3.5,fill:'none','stroke-linecap':'round'});
  if(motion)route.classList.add('route-path');
  s.append(route,sv('line',{x1:bx,y1:42,x2:bx,y2:226,stroke:'#9bf6dd','stroke-opacity':.6,'stroke-dasharray':'3 5'}));
  const carrier=sv('g',motion?{}:{transform:'translate('+bx+' '+by+')'}),football=sv('g',{transform:'rotate(-27)'}),ball=sv('ellipse',{cx:0,cy:0,rx:14,ry:7,fill:'#cd9560',stroke:'#f7e1b6','stroke-width':1.4});football.append(ball,sv('path',{d:'M-7 0H7M-4 -3V3M0 -3V3M4 -3V3',stroke:'#fff3dc','stroke-width':1.3,fill:'none'}));
  carrier.append(football);if(motion)carrier.append(sv('animateMotion',{path,dur:'0.85s',fill:'freeze'}));s.append(carrier,sv('text',{x:Math.max(85,Math.min(548,bx)),y:by-21,'text-anchor':'middle',fill:'#a5ffe5','font-size':11,'font-weight':800},'PLAY P80'));
 }
 s.append(sv('text',{x:40,y:218,fill:'#b1d6cc','font-size':10},'Earlier ←'),sv('text',{x:598,y:218,'text-anchor':'end',fill:'#b1d6cc','font-size':10},'Later →'));
 $('field').replaceChildren(s);
 $('field-caption').textContent='Working days relative to target; '+(play?'the route connects two model P80 dates, not a predicted or guaranteed finish.':'current P80 shown; search plots a selected play.');
}
const edits=play=>play.ops.map(o=>o.type==='days'?{what:'days',act:o.act,n:o.n}:{what:'start',act:o.act,date:o.date});
function showPlay(i,animate=true){
 const r=state.result;if(!r?.plays.length)return;state.selected=i;const p=r.plays[i],v=p.summary;for(const b of $('plays').querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.play===i));
 score(r.base,p);drawField(r.base,p,r.target,animate);$('replay').disabled=false;
 const d=$('detail');d.hidden=false;d.replaceChildren(el('h3','Explicit changes · temporary fork'));
 for(const o of p.ops){const box=el('article',undefined,'edit'),a=el('a',o.title);a.href='schedule.html?show='+encodeURIComponent(o.act);box.append(a,el('b',o.type==='days'?o.before+' → '+o.n+' working days':fmt(o.before)+' → '+fmt(o.date)+' planned start'),el('p',o.why));d.append(box)}
 d.append(el('h3','Modeled checks'));
 const list=el('ul',undefined,'checks');for(const s of p.checks)list.append(el('li',s));d.append(list,el('p',ruleText));
 if(r.undated.length){d.append(el('p',r.undated.length+' undated hold(s) remain unassessed. Earlier directly held work was excluded from accepted plays.'))}
 const more=el('details'),sum=el('summary',p.moved.length+' forecast rows moved');more.append(sum);
 const ml=el('ul',undefined,'moved-list');for(const m of p.moved.slice(0,30)){const li=el('li'),a=el('a',m.title);a.href='schedule.html?show='+encodeURIComponent(m.id);li.append(a,document.createTextNode(' · '+fmt(m.finishBefore)+' → '+fmt(m.finishAfter)));ml.append(li)}more.append(ml);if(p.moved.length>30)more.append(el('p','First 30 changed activities.'));d.append(more);
 const u=new URL('path-multiverse.html',location.href);u.searchParams.set('project',r.project);u.searchParams.set('date',r.today);u.hash='play='+encodeURIComponent(JSON.stringify(edits(p)));$('multiverse').href=u.pathname+u.search+u.hash;$('actions').hidden=false;
 const gain=v.p80wd-r.base.p80wd,points=(v.odds-r.base.odds)*100;
 $('summary').replaceChildren(el('strong',(points>=0?'+':'')+points.toFixed(1)+' percentage points by target. '),document.createTextNode((gain<0?-gain+' working days earlier at P80':gain===0?'Same P80':gain+' working days later at P80')+'. '+ruleText));
}
function showResult(r){
 state.result=r;busy(false);document.body.dataset.result='1';$('counts').textContent=r.checked+' checks · '+r.simulated+' screenings';
 const p=$('plays');p.replaceChildren();if(!r.plays.length){p.append(el('p','No improvement in the accepted candidates at this target. Try a different target or search bound.'));score(r.base,null);drawField(r.base,null,r.target,false);$('detail').hidden=true;$('actions').hidden=true;$('replay').disabled=true;$('summary').textContent='The bounded search did not find a better play. It does not prove an earlier finish is impossible.'}
 else{for(const [i,play] of r.plays.entries()){const b=el('button',undefined,'play');b.type='button';b.dataset.play=String(i);const line=el('div',undefined,'line');line.append(el('b',play.ops.length+' edit'+(play.ops.length===1?'':'s')+' · '+play.ops.map(o=>o.type==='days'?'Duration':'Earlier release').join(' + ')),el('small','P80 '+fmt(play.summary.p80)+' · '+Math.max(0,r.base.p80wd-play.summary.p80wd)+'d gain'));const right=el('div');right.append(el('strong',pct(play.summary.odds)),el('small','by target'));b.append(el('span',String.fromCharCode(65+i),'letter'),line,right);b.onclick=()=>showPlay(i);p.append(b)}showPlay(0)}
 const extra=el('details'),title=el('summary',r.rejected+' rejected modeled checks');extra.append(title);for(const x of r.rejectedExamples)extra.append(el('p',x.why));p.append(extra);
 document.querySelector('.hm-workspace').scrollTop=0;document.querySelector('.hm-plays').scrollTop=0;notice('Search complete · '+r.pool+' of '+r.eligible+' edit hypotheses · '+r.checked+' checks · '+r.elapsed+' ms · Final plays use 1,000 native PATH draws each · Snapshot '+r.fingerprint);
}
function message(m){if(m.epoch!==state.epoch)return;if(m.op==='ready')showReady(m);else if(m.op==='progress')$('progress-copy').textContent='Play '+m.layer+' · '+m.checked+' schedules checked · '+m.simulated+' FMC screens · '+m.rejected+' rejected';else if(m.op==='result')showResult(m.result);else if(m.op==='error'){busy(false);notice(m.message,true);$('run').disabled=!state.ready}}
async function fallback(epoch){try{state.local=await prepare(state.db,state.project,state.today);if(epoch===state.epoch)message({op:'ready',epoch,...initial(state.local)})}catch(e){message({op:'error',epoch,message:String(e.message||e)})}}
function prepareCurrent(){
 state.ready=null;state.result=null;state.local=null;document.body.dataset.ready='0';document.body.dataset.result='0';$('detail').hidden=true;$('actions').hidden=true;$('replay').disabled=true;state.target=$('target').value||state.target;const epoch=++state.epoch;state.worker?.terminate();state.worker=null;state.today=$('today').value;state.project=$('project').value;updateURL();busy(true,'Reading the native PATH network and baseline draws…');
 try{state.worker=new Worker('./path-hail-mary-worker.js',{type:'module'});state.worker.onmessage=e=>message(e.data);state.worker.onerror=()=>{state.worker?.terminate();state.worker=null;fallback(epoch)};state.worker.postMessage({op:'prepare',epoch,db:state.db,project:state.project,today:state.today})}catch{fallback(epoch)}
}
$('search-form').onsubmit=e=>{e.preventDefault();if(!state.ready||state.busy||state.stale)return;state.target=$('target').value;document.body.dataset.result='0';$('actions').hidden=true;updateURL();const options={target:state.target,maxMoves:+$('moves').value,pull:+$('pull').value,compress:$('compress').checked};busy(true,'Checking bounded schedule plays…');if(state.local){const epoch=state.epoch;setTimeout(()=>{try{message({op:'result',epoch,result:bestPlay(state.local,options)})}catch(e){message({op:'error',epoch,message:String(e.message||e)})}},30)}else state.worker?.postMessage({op:'search',epoch:state.epoch,options})};
$('cancel').onclick=()=>{if(state.local){notice('This browser has no worker; wait for the local calculation to finish.',true);return}state.worker?.terminate();state.worker=null;state.ready=null;busy(false);notice('Search stopped; rebuilding the read-only baseline…');prepareCurrent()};
$('replay').onclick=()=>{if(state.result?.plays.length)showPlay(state.selected,true)};
$('project').onchange=()=>{state.target='';$('target').value='';prepareCurrent()};$('today').onchange=()=>prepareCurrent();
$('export').onclick=()=>{const r=state.result,p=r?.plays[state.selected];if(!p)return;const data={project:r.project,dataDate:r.today,target:r.target,fingerprint:r.fingerprint,parameters:r.parameters,changes:edits(p),base:r.base,play:p.summary,draws:'Native PATH draws 7–10; 250 each; same draws',warning:ruleText};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=el('a');a.href=url;a.download='hail-mary-play-'+r.project+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)};
let reading=false;async function read(){if(reading)return;reading=true;try{busy(true,'Reading the current project records…');const rows=await Store.query('select kind,data from records where kind in ('+KINDS.map(()=>'?').join(',')+') order by kind,pos',KINDS);state.db={};for(const r of rows)(state.db[r.kind]||=[]).push(JSON.parse(r.data));const ps=state.db.projects||[];if(!ps.length){state.ready=null;busy(false);notice('No project in this browser. Open Project home first; this tool never seeds or writes the project.',true);return}
 $('project').replaceChildren(...ps.map(p=>new Option(p.title||p.name||p.id,p.id)));if(!ps.some(p=>p.id===state.project))state.project=ps.some(p=>p.id==='harbour-island')?'harbour-island':ps[0].id;$('project').value=state.project;prepareCurrent()}catch(e){busy(false);notice(String(e.message||e),true)}finally{reading=false}}
let timer;Store.heard(changed=>{if(changed.some(k=>KINDS.includes(k))){state.stale=true;$('run').disabled=true;notice('The project changed. Snapshot is being refreshed; previous play is not current.',true);clearTimeout(timer);timer=setTimeout(()=>{if(state.busy){const e=++state.epoch;state.worker?.terminate();state.worker=null;busy(false)}read()},400)}});
read()
