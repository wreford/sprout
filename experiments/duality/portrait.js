import {createConstraints} from './constraints.js';
const names=['Relaxed','Excited','Surprised','Wink','Blink','Ah','Oo','Ee'], people={android:'Vesper',cyborg:'Lumi'}, MANUAL=5;
let avatar='cyborg',manifest=names.map(name=>({name,file:avatar+'-'+name.toLowerCase()+'.webp'}));
const C=8,R=16,N=C*R;
const canvas=document.querySelector('#portrait'),ctx=canvas.getContext('2d',{alpha:false});
const stage=document.querySelector('#stage'),moods=document.querySelector('#moods'),caption=document.querySelector('#caption'),quality=document.querySelector('#quality'),load=document.querySelector('#load'),autoButton=document.querySelector('#auto'),gridButton=document.querySelector('#seams'),shuffleButton=document.querySelector('#shuffle'),inspectButton=document.querySelector('#inspect'),rulesPanel=document.querySelector('#rules-panel');
const songAudio=document.querySelector('#song-audio'),singButton=document.querySelector('#sing'),songStatus=document.querySelector('#song-status');
let song=null,songFrame=0,singing=false,songVowel=-1,songPoses=[],loadRev=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const sequence=[0,1,0,2,3,0], hold=[3400,2200,2100,1500,1400];
let images=[],rules=null,solver=null,state=Array(N).fill(0),from=state.slice(),started=0,duration=0,active=0,auto=!reduce.matches,seams=false,inspect=false,selected=-1,raf=0,timer=0,blinkTimer=0,reopenTimer=0,draws=0,ready=false,step=0,resizeFrame=0,lastPlan=null,blinkReturn=null;
const ease=t=>t*t*(3-2*t);
function bounds(i){const x=i%C,y=Math.floor(i/C),w=canvas.width,h=canvas.height,a=Math.round(x*w/C),b=Math.round(y*h/R);return [a,b,Math.round((x+1)*w/C)-a,Math.round((y+1)*h/R)-b]}
function art(i,k,alpha=1){
 const img=images[k],x=i%C,y=Math.floor(i/C),[dx,dy,w,h]=bounds(i),sw=img.naturalWidth/C,sh=img.naturalHeight/R;
 ctx.globalAlpha=alpha;ctx.drawImage(img,x*sw,y*sh,sw,sh,dx,dy,w,h);ctx.globalAlpha=1;
}
const progress=now=>duration?Math.max(0,Math.min(1,(now-started)/duration)):1;
function paint(i,p){
 const [x,y,w,h]=bounds(i);
 if(p<1&&from[i]!==state[i]){art(i,from[i]);art(i,state[i],ease(p))}else art(i,state[i]);
 if(seams){ctx.fillStyle='rgba(10,14,23,.55)';const z=Math.max(1,Math.min(1.5,devicePixelRatio*.48));ctx.fillRect(x,y,z,h);ctx.fillRect(x,y,w,z)}
 if(inspect&&selected===i){ctx.strokeStyle='#84d9ff';ctx.lineWidth=Math.max(1,devicePixelRatio);ctx.strokeRect(x+1,y+1,w-2,h-2)}
 draws++;
}
function diagnosticLines(){
 if(!inspect||selected<0||!solver)return;
 const candidate=(state[selected]+1)%MANUAL;
 for(const d of solver.direct(state,selected,candidate)){
  const e=d.edge,[x,y,w,h]=bounds(e.a);ctx.strokeStyle='#ffb75f';ctx.lineWidth=Math.max(2,devicePixelRatio*1.5);ctx.beginPath();
  if(e.axis==='v'){ctx.moveTo(x+w,y);ctx.lineTo(x+w,y+h)}else{ctx.moveTo(x,y+h);ctx.lineTo(x+w,y+h)}
  ctx.stroke();
 }
}
function renderAll(){if(!ready||!canvas.width)return;const p=progress(performance.now());for(let i=0;i<N;i++)paint(i,p);diagnosticLines()}
function frame(now){raf=0;if(!ready||document.hidden)return;const p=progress(now);for(let i=0;i<N;i++)if(from[i]!==state[i])paint(i,p);diagnosticLines();if(p<1)raf=requestAnimationFrame(frame);else{from=state.slice();duration=0}}
function begin(next,ms=220){
 if(solver.conflicts(next))throw Error('Incompatible tile state');
 if(raf)cancelAnimationFrame(raf);raf=0;from=state.slice();state=next.slice();started=performance.now();duration=reduce.matches?0:ms;
 renderAll();if(duration&&from.some((v,i)=>v!==state[i]))raf=requestAnimationFrame(frame);else {duration=0;from=state.slice();renderAll()}
}
function markMood(k){active=k;for(const [i,btn] of [...moods.children].entries())btn.setAttribute('aria-pressed',String(i===k))}
function clearMood(){for(const b of moods.children)b.setAttribute('aria-pressed','false')}
function say(text){caption.textContent=text}
function info(){
 if(!ready||!inspect){rulesPanel.hidden=true;return}rulesPanel.hidden=false;
 const safe=solver.conflicts(state),head='128 squares · '+solver.count+' incompatible ordered boundary pairs · '+safe+' rule conflicts';
 if(selected<0){rulesPanel.textContent=head+'. Tap a tile to inspect its next state. Amber edges require linked changes.';return}
 const k=(state[selected]+1)%MANUAL,d=solver.direct(state,selected,k),plan=solver.change(state,selected,k);
 const reasons=d.map(x=>'#'+(x.tile+1)+(x.flag&2?' '+(x.groups.join('/')||'feature'):'')+(x.flag&1?' pixel '+x.score[0]+'/'+x.score[1]:'')).join(' · ');
 rulesPanel.textContent=head+' | #'+(selected+1)+' → '+manifest[k].name+': '+plan.changed.length+' tile'+(plan.changed.length===1?'':'s')+' must change'+(d.length?' · '+reasons:' · independent');
}
function cancelTimers(){
 clearTimeout(timer);clearTimeout(blinkTimer);clearTimeout(reopenTimer);timer=blinkTimer=reopenTimer=0;
 if(blinkReturn){const original=blinkReturn;blinkReturn=null;begin(original,100)}
}
function schedule(){
 cancelTimers();if(!auto||!ready||singing||document.hidden)return;
 timer=setTimeout(()=>{step=(step+1)%sequence.length;whole(sequence[step],false);schedule()},hold[active]||2500);
 if(active===0&&!reduce.matches&&state.every(v=>v===0))blinkTimer=setTimeout(()=>{
  if(!auto||document.hidden||active!==0)return;
  blinkReturn=state.slice();let next=state;
  for(const group of rules.groups.slice(0,2))for(const tile of group.tiles)next=solver.change(next,tile,4).next;
  begin(next,80);
  reopenTimer=setTimeout(()=>{const original=blinkReturn;blinkReturn=null;if(original)begin(original,110)},165);
 },1500);
}
function configureAuto(on){auto=on;autoButton.textContent=on?'Cycle on':'Cycle off';autoButton.setAttribute('aria-pressed',String(on));schedule()}
function whole(k,manual=true){if(!ready)return;if(manual){stopSong(false);configureAuto(false)}selected=-1;lastPlan=null;begin(Array(N).fill(k));markMood(k);say(manifest[k].name.toUpperCase()+' · TAP ONE SQUARE');info()}
function changeTile(i){
 if(!ready)return;stopSong(false);configureAuto(false);selected=i;const k=(state[i]+1)%MANUAL,plan=solver.change(state,i,k);lastPlan={tile:i,pose:k,changed:plan.changed.slice(),linked:plan.linked};begin(plan.next);clearMood();
 say('TILE '+(i+1)+' · '+manifest[k].name.toUpperCase()+' · '+(plan.changed.length===1?'INDEPENDENT':plan.changed.length+' TILES LINKED')+' · 0 CONFLICTS');info();
}
function fracture(){if(!ready)return;stopSong(false);configureAuto(false);clearMood();selected=-1;let next=state;
 // Mixed expressions, but never commit a forbidden seam. Cycle a few
 // features and independent peripheral tiles rather than random tearing.
 for(const [i,k] of [[42,1],[53,3],[70,2],[63,1],[75,3],[4,2],[98,1]])next=solver.change(next,i,(k+step)%MANUAL).next;
 step++;lastPlan=null;begin(next,340);say('COMPATIBLE MIX · '+new Set(next).size+' STATES · 0 CONFLICTS');info();
}
function resize(){if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;const r=stage.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,3),w=C*Math.floor(Math.min(r.width,r.height/2)*dpr/C);if(w<C)return;canvas.width=w;canvas.height=w*2;canvas.style.width=(w/dpr)+'px';canvas.style.height=(2*w/dpr)+'px';quality.textContent=w+' × '+(w*2);renderAll()})}
for(const [i,m] of manifest.slice(0,MANUAL).entries()){const b=document.createElement('button');b.textContent=m.name;b.setAttribute('aria-pressed',String(i===0));b.disabled=true;b.onclick=()=>whole(i);moods.append(b)}
autoButton.onclick=()=>{if(singing)stopSong(true);configureAuto(!auto)};
gridButton.textContent='Grid off';gridButton.setAttribute('aria-pressed','false');
gridButton.onclick=()=>{seams=!seams;gridButton.textContent=seams?'Grid on':'Grid off';gridButton.setAttribute('aria-pressed',String(seams));renderAll()};
inspectButton.onclick=()=>{inspect=!inspect;inspectButton.setAttribute('aria-pressed',String(inspect));info();renderAll()};
shuffleButton.onclick=fracture;
canvas.addEventListener('pointerup',e=>{const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*C),y=Math.floor((e.clientY-r.top)/r.height*R);if(x>=0&&x<C&&y>=0&&y<R)changeTile(y*C+x)});
canvas.addEventListener('keydown',e=>{let i=Math.max(0,selected);if(e.key==='ArrowRight')i=(i+1)%N;else if(e.key==='ArrowLeft')i=(i+N-1)%N;else if(e.key==='ArrowUp')i=(i+N-C)%N;else if(e.key==='ArrowDown')i=(i+C)%N;else if(e.key==='Enter'||e.key===' '){changeTile(i);e.preventDefault();return}else return;e.preventDefault();selected=i;info();renderAll()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSong(true);cancelTimers();if(raf)cancelAnimationFrame(raf);raf=0}else{from=state.slice();duration=0;renderAll();schedule()}});
reduce.addEventListener?.('change',()=>{if(reduce.matches){configureAuto(false);from=state.slice();duration=0;renderAll()}});
new ResizeObserver(resize).observe(stage);window.addEventListener('resize',resize);
function stopSong(reset=true){
 const was=singing;singing=false;cancelAnimationFrame(songFrame);songFrame=0;songVowel=-1;songAudio.pause();
 if(was){songAudio.currentTime=0;singButton.textContent='Sing';singButton.setAttribute('aria-pressed','false');songStatus.textContent='Glass Orbit · original';if(reset&&ready)whole(0,false)}
}
function songTick(){
 if(!singing)return;const time=songAudio.currentTime;
 const cue=song.cues.find(c=>time>=c.start&&time<c.end+.035);
 const k=cue?{ah:5,oo:6,ee:7}[cue.vowel]:0;
 if(k!==songVowel){
   songVowel=k;begin(songPoses[k],85);say(k?'GLASS ORBIT · '+names[k].toUpperCase():'GLASS ORBIT · LISTENING');
 }
 songStatus.textContent='Glass Orbit · '+Math.floor(time)+' / '+Math.round(song.duration)+'s';
 songFrame=requestAnimationFrame(songTick);
}
async function startSong(){
 if(!ready||!song)return;if(singing){stopSong(true);return}
 configureAuto(false);selected=-1;inspect=false;inspectButton.setAttribute('aria-pressed','false');info();clearMood();
 singing=true;songVowel=-1;singButton.textContent='Stop';singButton.setAttribute('aria-pressed','true');songAudio.currentTime=0;
 try{await songAudio.play();if(singing)songTick()}catch(e){stopSong(true);say('TAP SING TO START AUDIO')}
}
singButton.onclick=startSong;songAudio.addEventListener('ended',()=>stopSong(true));
async function init(id){
 const revision=++loadRev;stopSong(false);cancelTimers();if(raf)cancelAnimationFrame(raf);raf=0;ready=false;avatar=id;
 state=Array(N).fill(0);from=state.slice();duration=0;selected=-1;lastPlan=null;rulesPanel.hidden=true;
 manifest=names.map(name=>({name,file:id+'-'+name.toLowerCase()+'.webp'}));
 document.querySelector('.brand h1').textContent=people[id].toUpperCase();
 document.querySelector('.brand p').textContent=id+' · 128 fragments';
 load.querySelector('strong').textContent=people[id].toUpperCase();load.querySelector('span').textContent='Opening the portrait…';load.hidden=false;
 for(const b of document.querySelectorAll('[data-avatar]'))b.setAttribute('aria-pressed',String(b.dataset.avatar===id));
 for(const b of moods.children)b.disabled=true;singButton.disabled=true;
 try{
  const [nextImages,nextRules,nextSong]=await Promise.all([Promise.all(manifest.map(async m=>{const img=new Image();img.src=m.file;await img.decode();return img})),fetch(id+'-compatibility.json?v=duo5').then(r=>{if(!r.ok)throw Error('Missing compatibility map');return r.json()}),fetch('song.json?v=duo5').then(r=>r.json())]);
  if(revision!==loadRev)return;
  images=nextImages;rules=nextRules;song=nextSong;
  if(rules.cols!==C||rules.rows!==R||!images.every(i=>i.naturalWidth===rules.source[0]&&i.naturalHeight===rules.source[1]))throw Error('Unregistered image dimensions');
  solver=createConstraints(rules);songPoses=[Array(N).fill(0)];
  for(const k of [5,6,7]){let next=Array(N).fill(0);for(const tile of rules.groups.find(g=>g.name==='Mouth and cheeks').tiles)next=solver.change(next,tile,k).next;songPoses[k]=next}
  ready=true;load.hidden=true;for(const b of moods.children)b.disabled=false;singButton.disabled=false;resize();whole(0,false);configureAuto(auto)
 }catch(e){if(revision===loadRev){load.querySelector('span').textContent='Portrait failed to load. Please reload.';console.error(e)}}
}
for(const b of document.querySelectorAll('[data-avatar]'))b.onclick=()=>{if(avatar!==b.dataset.avatar)init(b.dataset.avatar)};
window.portraitQA=()=>({ready,avatar,tiles:state.slice(),settled:duration===0,auto,seams,inspect,draws,canvas:[canvas.width,canvas.height],assets:images.map(i=>[i.naturalWidth,i.naturalHeight]),song:{playing:singing,time:songAudio.currentTime,vowel:songVowel,cues:song?.cues.length,shapes:[5,6,7].map(k=>songPoses[k]?.filter(v=>v===k).length)},constraints:solver?{edges:rules.edges.length,blocked:solver.count,conflicts:solver.conflicts(state),groups:rules.groups}:null,lastPlan});
init(avatar);
