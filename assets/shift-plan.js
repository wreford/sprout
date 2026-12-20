// One Shift, Harbour Island. The article, homepage and planning board use
// this same fictional network. Extra time on parallel work can consume
// float without changing handoff. See tools/shift-plan.test.cjs.
(function(root){
  const job={
    walk:{name:'Verify alternate access',trade:'Field',duration:35,needs:[]},
    materials:{name:'Check materials and brief crew',trade:'Logistics',duration:50,needs:[]},
    prep:{name:'Prepare alternate laydown',trade:'Civil',duration:75,needs:['walk','materials']},
    handoff:{name:'Hand over next-shift work',trade:'Coordination',duration:15,needs:['prep']}
  };
  const tasks=Object.keys(job), start=360, target=510;
  const hh=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  function schedule(s){
    const starts={}, finish={}, critical=new Set();
    for(const id of tasks){starts[id]=Math.max(start,...job[id].needs.map(d=>finish[d]));finish[id]=starts[id]+s.d[id]}
    function mark(id){if(critical.has(id))return;critical.add(id);job[id].needs.filter(d=>finish[d]===starts[id]).forEach(mark)}
    mark('handoff');return {starts,finish,critical,end:finish.handoff};
  }
  function initial(){return {d:Object.fromEntries(tasks.map(id=>[id,job[id].duration])),proposal:null,commits:{},revision:1}}

  function scenario(choice){
    const state=initial();
    if(choice==='walk'||choice==='prep')state.d[choice]+=15;
    return state;
  }
  const api={job,tasks,start,target,hh,schedule,initial,scenario};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.shiftPlan=api;
})(globalThis);
