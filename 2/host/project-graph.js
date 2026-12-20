// Shared WBS and model associations. Views decide which records to include,
// but never create an independent hierarchy or guess an ambiguous link.
export function hierarchy(rows) {
  const byId=new Map(rows.map(r=>[r.id,r])), children=new Map();
  for(const r of byId.values()) {
    if(!children.has(r.parent)) children.set(r.parent,[]);
    children.get(r.parent).push(r);
  }
  function ancestors(id) {
    const seen=new Set();
    while(id&&!seen.has(id)){seen.add(id);id=byId.get(id)?.parent}
    return [...seen];
  }
  function branch(id) {
    const seen=new Set(),stack=[id],out=[];
    while(stack.length){const k=stack.pop();if(seen.has(k))continue;seen.add(k);const r=byId.get(k);if(!r)continue;out.push(r);for(const c of [...(children.get(k)||[])].reverse())stack.push(c.id)}
    return out;
  }
  return {byId,children,ancestors,branch,under:(id,parent)=>ancestors(id).includes(parent)};
}
// Legacy geometry links are exact component.name ↔ model-element.element;
// within one selected model and project. Both ends must be unique.
export function modelLinks(components,elements) {
  const group=(rows,key)=>{const m=new Map();for(const r of rows){const k=r[key];if(typeof k!=='string'||!k)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(r)}return m};
  const cs=group(components,'name'),es=group(elements,'element');
  function lookup(name) {
    const c=cs.get(name)||[], e=es.get(name)||[];
    return {component:c.length===1&&e.length===1?c[0]:null,element:c.length===1&&e.length===1?e[0]:null,ambiguous:c.length>1||e.length>1};
  }
  return {lookup};
}
