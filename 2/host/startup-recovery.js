// Native startup is not ready until a complete event turn has drawn. Failure is
// terminal in this tab: reload starts a new attempt, without asking SQLite to reset.
export function startupRecovery({place,body,workspace,reload,stop,dispose=()=>{},schedule=setTimeout,cancel=clearTimeout}){
  const doc=place.ownerDocument;
  let state='opening',notice=null,seen=false,slow,timeout;
  body.dataset.startup=state;
  const el=(tag,text,cls)=>Object.assign(doc.createElement(tag),{textContent:text,className:cls||''});
  function clear(){cancel(slow);cancel(timeout);notice?.remove();notice=null;}
  function panel(message,fatal,storage){
    notice?.remove();
    notice=el('section','', 'startup-notice');
    notice.style.cssText='position:relative;margin:8px 0;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--fg)';
    notice.setAttribute('role',fatal?'alert':'status');
    notice.append(el('h2',fatal?'Project could not open':'Opening saved project'),el('p',message));
    const retry=el('button','Retry','v-button');retry.type='button';retry.onclick=reload;notice.append(retry);
    if(storage&&workspace==='harbour-island'){
      const a=el('a','Check local storage and backup','v-button');a.href='/2/recovery/';notice.append(' ',a);
    }
    if(fatal)notice.append(el('p','Retry does not clear or reset your saved records.'));
    place.before(notice);
  }
  function fail(message,{storage=false}={}){
    if(state!=='opening')return false;
    state='failed';body.dataset.startup=state;clear();
    for(const key of ['idle','working','running','finding','unsaved'])body.dataset[key]='';
    const snap=place.querySelector(':scope > .snap');
    if(snap){
      // This is a shipped example, not a copy of the user's saved project.
      dispose(snap);
      snap.querySelectorAll('iframe').forEach(e=>e.remove());
      snap.querySelectorAll('[aria-busy]').forEach(e=>e.setAttribute('aria-busy','false'));
      snap.querySelector('.snapnote')?.remove();
      snap.inert=true;
      const label=el('p','Built-in example only. Your saved project did not open.');
      label.className='quiet';place.prepend(label);
    }else{dispose(place);place.replaceChildren();}
    place.setAttribute('aria-busy','false');
    stop();panel(message,true,storage);
    return true;
  }
  function receive(data){
    if(state==='failed')return false;
    if(state==='opening'&&data.failed){
      const message=String(data.failed);
      const storage=data.failedCode!=null||/storage|sqlite|private-file|database|project.*records|quota|opfs/i.test((data.failedPhase||'')+' '+message);
      fail(message+(data.failedPhase?' (Stage: '+data.failedPhase+(data.failedCode!=null?', SQLite code '+data.failedCode:'')+').':''),{storage});return false;
    }
    if(state==='opening'&&data.broken&&!('found'in data)&&!data.menu){fail('The project worker stopped before the app opened.');return false;}
    return true;
  }
  function complete(data){
    if(state!=='opening')return;
    if(data.view)seen=true;
    if(seen&&!data.busy){state='ready';body.dataset.startup=state;clear();}
  }
  slow=schedule(()=>{if(state==='opening')panel('Still opening the project. Any demonstration shown is not yet connected to your records.',false,false);},20000);
  timeout=schedule(()=>fail('The project did not finish opening. Close other project tabs and retry.'),120000);
  return {fail,receive,complete,get opening(){return state==='opening'},get failed(){return state==='failed'}};
}
