'use strict';
const http=require('node:http');
const {randomBytes}=require('node:crypto');
const code=randomBytes(3).toString('hex').toUpperCase(), token=randomBytes(24).toString('hex');
const state={hold:'Staging Area 5 east gate remains on HOLD',items:[]}, viewers=new Set();
let seq=0;
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
function frame(){return 'data: '+JSON.stringify(state)+'\n\n'}
function broadcast(){const f=frame();for(const res of viewers)if(!res.write(f)){viewers.delete(res);res.end()}}
const page="<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>TaskIAP · PCC LAN room</title><style>\n:root{color-scheme:dark}body{font:18px system-ui;margin:2rem auto;padding:0 1rem;max-width:55rem;background:#071a24;color:#f4f9fb}h1{margin:.1em 0;font-size:clamp(2rem,7vw,4rem)}.card{padding:1.3rem;border:1px solid #338395;border-radius:1rem;background:#0e2936;margin:1rem 0}label,button{display:block;margin:.8rem 0}input,select,button{font:inherit;padding:.6rem;max-width:90%}button{cursor:pointer;background:#83eac9;color:#142b2a;border:0;border-radius:.4em;font-weight:750}li{padding:.6rem}strong{color:#ffcc8d}#big{font:800 clamp(3rem,14vw,9rem) monospace;letter-spacing:.06em;color:#83eac9;margin:0;overflow-wrap:anywhere}\n</style><header>HARBOUR ISLAND · FICTIONAL PLANNING DEMO</header><h1>TaskIAP PCC</h1><p>Trusted LAN only. No production data or actual approvals.</p>\n<section id=\"display\" class=\"card\" hidden><p>Join from a phone on this network. Open this host’s address and enter:</p><p id=\"big\"></p></section>\n<form id=\"join\" class=\"card\"><label>Room code <input id=\"code\" required maxlength=\"6\" autocomplete=\"off\" autocapitalize=\"characters\"></label><label>Role <select id=\"role\"><option>Field</option><option>Planner</option><option>Design</option><option>PCC display</option></select></label><button>Join the room</button></form>\n<p id=\"status\" role=\"status\">Not connected</p>\n<section class=\"card\" id=\"board\" hidden><strong id=\"hold\"></strong><ol id=\"list\"></ol>\n<form id=\"proposal\"><label>Proposal <input id=\"idea\" maxlength=\"240\" required></label><button>Send to PCC</button></form>\n<details id=\"facilitator\" hidden><summary>Facilitator decision</summary><form id=\"decision\"><label>Terminal token <input type=\"password\" id=\"token\" required autocomplete=\"off\"></label><label>Proposal number <input id=\"number\" type=\"number\" min=\"1\" required></label><label>Result <select id=\"result\"><option value=\"next\">Carry forward for review</option><option value=\"park\">Park</option></select></label><button>Apply fictional decision</button></form></details></section>\n<script>\nconst el=id=>document.getElementById(id);let stream,code,role;\nfunction join(nextCode,nextRole){\n if(stream)stream.close();code=nextCode.trim().toUpperCase();role=nextRole;\n el('board').hidden=true;el('proposal').hidden=role==='PCC display';el('facilitator').hidden=role!=='PCC display';\n stream=new EventSource('/events?code='+encodeURIComponent(code));\n stream.onmessage=e=>{\n  const s=JSON.parse(e.data);el('board').hidden=false;el('status').textContent='Connected to PCC';el('hold').textContent=s.hold;\n  el('list').replaceChildren(...s.items.map(i=>{const li=document.createElement('li');li.textContent='#'+i.id+' · '+i.role+' · '+i.idea+' · '+i.result;return li}))\n };\n stream.onerror=()=>el('status').textContent='Connection unavailable; check the room code or LAN';\n}\nel('join').onsubmit=e=>{e.preventDefault();join(el('code').value,el('role').value)};\nasync function post(url,data){\n try{const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,code})});const b=await response.json();if(!response.ok)throw Error(b.error);el('status').textContent='Sent to PCC';return true}\n catch(e){el('status').textContent=e.message;return false}\n}\nel('proposal').onsubmit=async e=>{e.preventDefault();if(await post('/proposals',{role,idea:el('idea').value}))el('idea').value=''};\nel('decision').onsubmit=async e=>{e.preventDefault();const field=el('token'),token=field.value;field.value='';await post('/decisions',{token,id:Number(el('number').value),result:el('result').value})};\nconst display=new URLSearchParams(location.search).get('display');\nif(display&&/^[0-9a-f]{6}$/i.test(display)){el('display').hidden=false;el('join').hidden=true;el('big').textContent=display.toUpperCase();join(display,'PCC display')}\n</script></html>";
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://localhost');
 if(req.method==='GET'&&u.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});return res.end(page)}
 if(req.method==='GET'&&u.pathname==='/events'){
  if(u.searchParams.get('code')!==code)return json(res,403,{error:'Wrong room code'});
  if(viewers.size>=30)return json(res,503,{error:'Room display limit reached'});
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'});
  viewers.add(res);res.write(frame());res.on('close',()=>viewers.delete(res));return
 }
 if(req.method!=='POST'||!['/proposals','/decisions'].includes(u.pathname))return json(res,404,{error:'Not found'});
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return json(res,415,{error:'Expected JSON'});
 let raw='', body;
 try {for await(const chunk of req){raw+=chunk;if(raw.length>4096)return json(res,413,{error:'Input too large'})}body=JSON.parse(raw)}
 catch{return json(res,400,{error:'Invalid JSON'})}
 if(!body||body.code!==code)return json(res,403,{error:'Wrong room code'});
 if(u.pathname==='/proposals'){
  const idea=typeof body.idea==='string'?body.idea.trim().slice(0,240):'';
  if(!idea||!['Field','Planner','Design'].includes(body.role))return json(res,400,{error:'Choose a role and enter a proposal'});
  if(state.items.length>=80)return json(res,409,{error:'Room proposal limit reached'});
  state.items.push({id:++seq,role:body.role,idea,result:'Pending review'});
 }else{
  if(body.token!==token)return json(res,403,{error:'Wrong facilitator token'});
  const item=state.items.find(i=>i.id===body.id);
  if(!item||!['next','park'].includes(body.result))return json(res,400,{error:'Invalid decision'});
  item.result=body.result==='next'?'Carry forward for review':'Parked';
 }
 broadcast();json(res,200,{ok:true})
}).listen(Number(process.env.PORT||8787),process.env.HOST||'127.0.0.1',()=>{
 console.log('PCC display path: /?display='+code+'\nParticipant room code: '+code+'\nFacilitator token (do not share): '+token)
});