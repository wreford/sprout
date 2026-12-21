import {project,kinds,scope,inventory,title,referenceMesh,editableSource} from './harbour-parts-model.js';
const PAGE=20;
const node=(tag,text,classes)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(classes)n.className=classes;return n};
const button=(text,fn)=>{const n=node('button',text,'btn2');n.type='button';n.onclick=fn;return n};
const url=(kind,id)=>new URL(kind==='components'?'../2/apps/atlas.html':'../2/apps/site.html',import.meta.url).pathname+(kind==='components'?'?project=harbour-island#rec=components/':'?show=')+encodeURIComponent(id);

export function harbourLibrary(host,find,{open,describe}){
  let St,index,loading,kind=kinds[0],parent='',flat=false,offset=0,generation=0,selected=null;
  let refresh=Promise.resolve();
  const showPart=row=>{selected=row;draw();host.querySelector('.hp-selected')?.scrollIntoView({block:'nearest'})};
  const draw=()=>{
    if(!index)return;
    const q=find.value, rows=index.list(kind,parent,q,flat);
    host.replaceChildren();
    const bar=node('div',undefined,'hp-kinds');
    for(const [i,k] of kinds.entries()){
      const b=button((i?'CORE components':'SITE elements')+' '+index.stats[i].toLocaleString(),()=>{kind=k;parent='';selected=null;offset=0;draw()});
      b.setAttribute('aria-pressed',k===kind);bar.append(b)
    }
    const mode=button(flat?'Browse hierarchy':'List all',()=>{flat=!flat;parent='';offset=0;draw()});bar.append(mode);
    host.append(bar);
    if(parent&&!q.trim())host.append(button('← Up one level',()=>{const r=index.get(kind,parent);parent=index.get(kind,r?.detailOf)?r.detailOf:'';offset=0;selected=null;draw()}),node('h4',title(index.get(kind,parent))));
    if(selected)host.append(panel(selected));
    offset=Math.min(offset,Math.floor(Math.max(0,rows.length-1)/PAGE)*PAGE);
    const pages=node('div',undefined,'hp-pages'), status=node('span',rows.length?`${offset+1}–${Math.min(offset+PAGE,rows.length)} of ${rows.length.toLocaleString()}`:'No records');
    status.setAttribute('role','status');
    const nav=(label,newOffset)=>{const b=button(label,()=>{offset=newOffset;draw();host.querySelector('.hp-pages')?.scrollIntoView({block:'nearest'});host.querySelector('[data-page="'+label+'"]:not(:disabled)')?.focus()});b.dataset.page=label;return b};
    const prev=nav('Previous',offset-PAGE),next=nav('Next',offset+PAGE);prev.disabled=offset===0;next.disabled=offset+PAGE>=rows.length;
    pages.append(status);if(rows.length>PAGE)pages.append(prev,next);host.append(pages);
    if(!rows.length){host.append(node('p','No parts match. Try an ID, name, branch, or IFC type.'));return}
    const list=node('ul',undefined,'hp-list');
    for(const row of rows.slice(offset,offset+PAGE)){
      const li=node('li'),item=button(title(row),()=>showPart(row));
      item.classList.add('hp-part');item.dataset.part=row.id;
      item.append(node('small', [row.id,row.ifc].filter(Boolean).join(' · ')));
      const count=index.children.get(kind).get(row.id)?.length||0;
      li.append(item);
      const pair=index.pairs.get(row);
      if(row.geometry||row.source||pair?.geometry||pair?.source){
        const go=button('Open',()=>{showPart(row);host.querySelector('.hp-selected [data-open-cad]')?.click()});
        go.setAttribute('aria-label','Open '+title(row)+' in CAD');li.append(go)
      }
      if(count){
        const branch=button(`${count} ›`,()=>{parent=row.id;flat=false;find.value='';selected=null;offset=0;draw();host.scrollIntoView({block:'nearest'})});
        branch.setAttribute('aria-label',`Browse ${count} children of ${title(row)}`);li.append(branch)
      }
      list.append(li)
    }
    host.append(list);

  };
  const panel=r=>{
    const p=node('section',undefined,'hp-selected');p.append(node('h4',title(r)),node('p',r.id,'hp-note'));
    const link=node('a',r.kind==='components'?'Open CORE record':'Open in SITE');link.href=url(r.kind,r.id);
    const actions=node('div',undefined,'hp-links'),load=async(study=false)=>{
      b.disabled=copy.disabled=true;out.textContent='Reading selected record…';
      const mine=++generation;
      try{
        const mate=index.pairs.get(r),read=async x=>{
          if(!x)return null;
          const v=(await St.query(`select data from records where ${scope} and kind=?2 and id=?3`,[project,x.kind,x.id]))[0];
          return v?JSON.parse(v.data):null;
        };
        const [one,two]=await Promise.all([read(r),read(mate)]);
        if(mine!==generation||!p.isConnected)return;
        if(!one)throw new Error('The record was removed from Harbour Island.');
        const geo=r.kind==='model-elements'?one:two, source=editableSource(one,two);
        let mesh;
        if(!source&&(mesh=referenceMesh(geo)).triangles.length===0){out.textContent='This record has no stored CAD source or geometry. Open the source record instead.';return}
        open({r,source,mesh,geometryId:geo?.id,study});out.textContent=source?'Opened a local editable draft. CORE is unchanged.':'Opened the stored SITE shapes as a CAD reference. No editable design intent was recorded.';
      }catch(e){out.textContent=e.message}finally{b.disabled=copy.disabled=false}
    };
    const b=button('Open in CAD',()=>load()),copy=button('Open local study copy',()=>load(true));
    b.dataset.openCad='1';
    const pair=index.pairs.get(r);
    const out=node('p',r.source||pair?.source?'Stored Sprout source · local draft':r.geometry||pair?.geometry?'Stored SITE geometry · CAD reference':'Source record only · no connected geometry','hp-note');
    out.setAttribute('role','status');actions.append(b,copy,link);
    if(pair){const cross=node('a',pair.kind==='components'?'Linked CORE record':'Linked SITE element');cross.href=url(pair.kind,pair.id);actions.append(cross)}
    if(!(r.geometry||r.source||pair?.geometry||pair?.source))b.hidden=true;
    copy.hidden=!!(r.source||pair?.source)||!(r.geometry||pair?.geometry);
    p.append(out,actions);
    return p;
  };
  async function load(){
    if(loading)return loading;
    host.replaceChildren(node('p','Opening Harbour Island records…'));
    loading=(async()=>{
      St??=await import('../2/host/store.js');
      if(!(await St.query('select 1 from records limit 1')).length){
        const {seedRows,past}=await import('../2/demo/demo.js'),seed=seedRows({});await St.seed(seed,past(seed));await St.idle()
      }
      const rows=await St.query(`select kind,id,data->>'part' part,data->>'element' element,
        data->>'name' name,data->>'detailOf' detailOf,data->>'detailGroup' detailGroup,data->>'ifc' ifc,
        data->>'model' model,data->>'component' component,data->>'modelElement' modelElement,
        length(data->>'cadSource') > 0 source, json_array_length(data,'$.shapes') > 0 geometry
        from records where ${scope} order by kind,pos,id`,[project]);
      index=inventory(rows);describe(index.stats);draw();
    })().catch(e=>{host.replaceChildren(node('p','Harbour Island parts unavailable: '+e.message),button('Retry',()=>load()))}).finally(()=>{loading=null});
    return loading;
  }
  find.oninput=()=>{offset=0;selected=null;generation++;draw()};
  import('../2/host/store.js').then(s=>s.heard(changed=>{if(changed.some(k=>kinds.includes(k)||k==='model-sites')){refresh=refresh.then(()=>{index=null;return host.offsetParent&&load()})}}));
  return { async show(id,recordKind){await (index?Promise.resolve():load());if(!id||!index)return;
    const r=index.get(recordKind,id);if(r){kind=recordKind;selected=r;find.value=id;offset=0;draw();host.querySelector('.hp-selected')?.scrollIntoView({block:'nearest'})}
  }};
}
