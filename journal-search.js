// Search the journal: every word typed has to appear in the post.
// The words go in the address (?q=…), so a search can be shared or come back to; Esc clears it; / jumps to the box.
(function(){var box=document.getElementById('find'),out=document.getElementById('results'),list=document.getElementById('listing'),data=null,failed=false,nav=document.querySelector('.pagination');
if(!box||!out||!list)return;
function esc(t){return t.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function remember(q){try{var u=new URL(location.href);if(q)u.searchParams.set('q',q);else u.searchParams.delete('q');history.replaceState(null,'',u)}catch(e){}}
function run(){var q=box.value.trim().toLowerCase();remember(box.value.trim());if(q.length<2){out.innerHTML='';list.hidden=false;if(nav)nav.hidden=false;return}
  if(!data){if(failed){out.innerHTML='<p class="count">Search couldn\'t load just now. The posts are all listed below.</p>';list.hidden=false;return}
    fetch('/journal-search.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){data=d;run()},function(){failed=true;run()});return}
  var words=q.split(/\s+/),hits=data.filter(function(p){return words.every(function(w){return p.x.indexOf(w)>=0})});
  list.hidden=true;if(nav)nav.hidden=true;
  out.innerHTML='<p class="count">'+(hits.length?hits.length+' post'+(hits.length===1?'':'s')+' found'+(hits.length>40?', the first 40 shown':''):'Nothing found. Try fewer or different words.')+'</p>'+hits.slice(0,40).map(function(p){return '<div class="hit"><a href="'+p.u+'">'+esc(p.t)+'</a><small>'+esc(p.c)+' · '+esc(p.d)+'</small><p>'+esc(p.s)+'</p></div>'}).join('')}
var timer;box.addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(run,120)});
box.addEventListener('keydown',function(e){if(e.key==='Escape'&&box.value){e.preventDefault();box.value='';run()}});
document.addEventListener('keydown',function(e){if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||'')){e.preventDefault();box.focus()}});
try{var q0=new URLSearchParams(location.search).get('q');if(q0){box.value=q0;run()}}catch(e){}})();
