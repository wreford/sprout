// Browser QA only: a private localhost test profile, never an existing or public store.
import * as D from '../../2/demo/demo.js';
import * as E from '../../2/host/store-worker.js';
import init from '../../engine/vendor/sqlite/sqlite3.js';
self.onmessage=async({data:{mode,version=7}})=>{
 let result;
 try{
  if(!['127.0.0.1','localhost'].includes(location.hostname))throw Error('Local browser fixture only');
  const S=await init({print(){},printErr(){}});
  await navigator.locks.request('taskiap2.store',async()=>{
   const pool=await S.installOpfsSAHPoolVfs({name:'taskiap2',initialCapacity:4,preserveOnInitFailure:true});
   let db;
   try{
    if(mode==='inspect'){
     if(!pool.getFileNames().includes('/store.db'))throw Error('No test database to inspect');
     db=new pool.OpfsSAHPoolDb('/store.db');
     result={ok:true,version:db.selectValue("select data->>'version' from records where kind='meta' and id='kinds'")??null,
      count:db.selectValue("select count(*) from records"),kinds:db.selectArrays("select kind,count(*) from records group by kind order by kind"),custom:db.selectValue("select data from records where kind='rfis' and id='fixture-user-rfi'"),
      deleted:!db.selectValue("select 1 from records where kind='actions' and id='action-hi-01'"),
      other:db.selectValue("select data from records where kind='projects' and id='fixture-other'"),
      harbour:!!db.selectValue("select 1 from records where kind='projects' and id='harbour-island'"),
      upgrades:db.selectValue("select count(*) from events where kind='seeded' and data->>'upgrade'=1"),
      quick:db.selectValue("pragma quick_check(1)")};
     return;
    }
    if(pool.getFileNames().length)throw Error('Fixture setup requires a new test profile');
    db=new S.oo1.DB(':memory:');E.ready(db);
    if(mode==='unrelated'){
     E.write(db,{put:[['projects','fixture-other',JSON.stringify({id:'fixture-other',title:'Existing unrelated local project'}),0],['rfis','fixture-user-rfi',JSON.stringify({id:'fixture-user-rfi',project:'fixture-other',title:'Fixture personal edit must survive'}),1]],who:'QA'});
    }else{
     const old=D.seedRows(null,{detail:version===8}).filter(([k])=>version===7||k!=='deliverables').map(([k,id,r,pos])=>[k,id,k==='meta'?{...r,version,list:r.list.filter(x=>version!==8||x!=='deliverables')}:r,pos]);
     E.write(db,{put:old.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),seed:true,past:D.past(old)});
     E.write(db,{put:[['rfis','fixture-user-rfi',JSON.stringify({id:'fixture-user-rfi',project:'harbour-island',title:'Fixture personal edit must survive'}),999]],del:[['actions','action-hi-01']],who:'QA'});
     if(mode==='fail')db.exec("create trigger qa_rollback before insert on records when new.kind='requirements' begin select raise(rollback,'fixture original failure'); end");
    }
    const bytes=S.capi.sqlite3_js_db_export(db);pool.importDb('/store.db',bytes);
    result={ok:true,count:db.selectValue('select count(*) from records'),bytes:bytes.length};
   }finally{db?.close();pool.pauseVfs()}
  });
 }catch(e){result={error:e.stack||e.message}}
 postMessage(result);
};
