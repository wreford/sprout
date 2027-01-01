// A pose is chosen independently for every square. A bad boundary is a
// constraint, not an image warp. A requested tile edit expands only as far
// as it must, and uses one timestamp for the resulting connected change.
export function createConstraints(data){
 const M=data.poses.length,N=data.cols*data.rows,adj=Array.from({length:N},()=>[]);
 for(const e of data.edges){adj[e.a].push(e);adj[e.b].push(e)}
 function flags(e,a,b){return e.flags[a*M+b]}
 function conflicts(state){return data.edges.filter(e=>flags(e,state[e.a],state[e.b])).length}
 function direct(state,id,pose){
  return adj[id].flatMap(e=>{
   const other=e.a===id?e.b:e.a,a=e.a===id?pose:state[e.a],b=e.b===id?pose:state[e.b],flag=flags(e,a,b);
   return flag?[{tile:other,flag,groups:e.groups,score:e.scores[a*M+b],edge:e}]:[];
  });
 }
 function change(state,id,pose){
  if(state.length!==N||!Number.isInteger(id)||id<0||id>=N||!Number.isInteger(pose)||pose<0||pose>=M)throw Error('Invalid tile or expression');
  const next=state.slice(), queue=[id],seen=new Set([id]);
  next[id]=pose;
  for(let head=0;head<queue.length;head++){
   const i=queue[head];
   for(const e of adj[i]){
    const other=e.a===i?e.b:e.a;
    if(flags(e,next[e.a],next[e.b])&&!seen.has(other)){seen.add(other);next[other]=pose;queue.push(other)}
   }
  }
  if(conflicts(next))throw Error('No compatible result: existing tile state was invalid');
  return {next,changed:queue.filter(i=>state[i]!==next[i]),linked:queue.length-1}
 }
 return {N,M,flags,conflicts,direct,change,count:data.edges.reduce((n,e)=>n+e.flags.filter(Boolean).length,0)}
}
