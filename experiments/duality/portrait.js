import {createConstraints} from './constraints.js';
import {mergeCompatibility,registerStrips} from './face-blend.js?v=duality4';
import {readProfile,saveProfile,chooseIdentity,identityIndex,people as cast} from './character-profile.js?v=duality4';
const profile=readProfile();
const names=['Relaxed','Excited','Surprised','Wink','Blink','Ah','Oo','Ee','Amused','Doubtful','Sad','Fierce'], people={...cast,hybrid:'Duality'}, manual=[0,1,2,3,4,8,9,10,11], MANUAL=manual.length;
const nextMood=k=>manual[(manual.indexOf(k)+1)%MANUAL];
const blendControl=document.querySelector('#identity-blend');let identity=profile.identity,pair=profile.pair.slice(),loadedPair='',blendAssets=null,blendSource=null;const cache=new Map();
const compositors=[document.createElement('canvas'),document.createElement('canvas')],blendCtx=compositors.map(x=>x.getContext('2d',{alpha:false})),aligned=document.createElement('canvas'),alignedCtx=aligned.getContext('2d');
let avatar='cyborg',manifest=names.map(name=>({name,file:avatar+'-'+name.toLowerCase()+'.webp'}));
const C=8,R=16,N=C*R;
const canvas=document.querySelector('#portrait'),ctx=canvas.getContext('2d',{alpha:false});
const stage=document.querySelector('#stage'),moods=document.querySelector('#moods'),caption=document.querySelector('#caption'),quality=document.querySelector('#quality'),load=document.querySelector('#load'),autoButton=document.querySelector('#auto'),gridButton=document.querySelector('#seams'),shuffleButton=document.querySelector('#shuffle'),inspectButton=document.querySelector('#inspect'),rulesPanel=document.querySelector('#rules-panel');
const songAudio=document.querySelector('#song-audio'),singButton=document.querySelector('#sing'),songStatus=document.querySelector('#song-status');
let song=null,songFrame=0,singing=false,songVowel=-1,songPoses=[],loadRev=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const sequence=[0,8,0,9,2,0,3,10,0,11,1,0], hold=[3400,2200,2100,1500,1400];
let images=[],rules=null,solver=null,state=Array(N).fill(0),from=state.slice(),started=0,duration=0,active=0,auto=!reduce.matches,seams=false,inspect=false,selected=-1,raf=0,timer=0,blinkTimer=0,reopenTimer=0,draws=0,ready=false,step=0,resizeFrame=0,lastPlan=null,blinkReturn=null;
const ease=t=>t*t*(3-2*t);
function bounds(i){const x=i%C,y=Math.floor(i/C),w=canvas.width,h=canvas.height,a=Math.round(x*w/C),b=Math.round(y*h/R);return [a,b,Math.round((x+1)*w/C)-a,Math.round((y+1)*h/R)-b]}
function art(i,k,alpha=1,target=ctx,source=images){
 const img=source[k],x=i%C,y=Math.floor(i/C),[dx,dy,w,h]=bounds(i),sw=img.naturalWidth/C,sh=img.naturalHeight/R;
 target.globalAlpha=alpha;target.drawImage(img,x*sw,y*sh,sw,sh,dx,dy,w,h);target.globalAlpha=1
}
const progress=now=>duration?Math.max(0,Math.min(1,(now-started)/duration)):1;
function decorate(i){
 const [x,y,w,h]=bounds(i);
 if(seams){ctx.fillStyle='rgba(10,14,23,.55)';const z=Math.max(1,Math.min(1.5,devicePixelRatio*.48));ctx.fillRect(x,y,z,h);ctx.fillRect(x,y,w,z)}
 if(inspect&&selected===i){ctx.strokeStyle='#eeb4c5';ctx.lineWidth=Math.max(1,devicePixelRatio);ctx.strokeRect(x+1,y+1,w-2,h-2)}
}
function paint(i,p){
 const draw=(target,source)=>{if(p<1&&from[i]!==state[i]){art(i,from[i],1,target,source);art(i,state[i],ease(p),target,source)}else art(i,state[i],1,target,source)};
 if(avatar==='hybrid'){for(let n=0;n<2;n++)draw(blendCtx[n],blendAssets[n])}else{draw(ctx,images);decorate(i)}
 draws++
}
function composite(){
 if(avatar!=='hybrid')return;const w=canvas.width,h=canvas.height,rows=registerStrips(identity,h,pair.map(identityIndex));
 ctx.globalAlpha=1;alignedCtx.globalCompositeOperation='source-over';alignedCtx.clearRect(0,0,w,h);
 for(const row of rows){for(const n of [0,1]){const q=row.src[n];if(q.h>0&&row.dh>0)(n?alignedCtx:ctx).drawImage(compositors[n],0,q.y,w,q.h,0,row.dy,w,row.dh)}}
 // Keep one coherent hairstyle and costume rather than two translucent
 // silhouettes. Blend the registered face inside a soft anatomical oval.
 const bodyAlpha=identity>=.5?1:0;
 alignedCtx.globalCompositeOperation='destination-in';alignedCtx.save();alignedCtx.translate(w*.51,h*.423);alignedCtx.scale(w*.345,h*.247);
 const gradient=alignedCtx.createRadialGradient(0,0,0,0,0,1.13);
 gradient.addColorStop(0,'rgba(0,0,0,'+identity+')');gradient.addColorStop(.76,'rgba(0,0,0,'+identity+')');gradient.addColorStop(1,'rgba(0,0,0,'+bodyAlpha+')');
 alignedCtx.fillStyle=gradient;alignedCtx.fillRect(-4,-4,8,8);alignedCtx.restore();alignedCtx.globalCompositeOperation='source-over';ctx.drawImage(aligned,0,0);
 if(seams||inspect)for(let i=0;i<N;i++)decorate(i)
}
function diagnosticLines(){
 if(!inspect||selected<0||!solver)return;
 const candidate=nextMood(state[selected]);
 for(const d of solver.direct(state,selected,candidate)){
  const e=d.edge,[x,y,w,h]=bounds(e.a);ctx.strokeStyle='#ffb75f';ctx.lineWidth=Math.max(2,devicePixelRatio*1.5);ctx.beginPath();
  if(e.axis==='v'){ctx.moveTo(x+w,y);ctx.lineTo(x+w,y+h)}else{ctx.moveTo(x,y+h);ctx.lineTo(x+w,y+h)}
  ctx.stroke();
 }
}
function renderAll(){if(!ready||!canvas.width)return;const p=progress(performance.now());for(let i=0;i<N;i++)paint(i,p);composite();diagnosticLines()}
function frame(now){raf=0;if(!ready||document.hidden)return;const p=progress(now);for(let i=0;i<N;i++)if(from[i]!==state[i])paint(i,p);composite();diagnosticLines();if(p<1)raf=requestAnimationFrame(frame);else{from=state.slice();duration=0}}
function begin(next,ms=220){
 if(solver.conflicts(next))throw Error('Incompatible tile state');
 if(raf)cancelAnimationFrame(raf);raf=0;from=state.slice();state=next.slice();started=performance.now();duration=reduce.matches?0:ms;
 renderAll();if(duration&&from.some((v,i)=>v!==state[i]))raf=requestAnimationFrame(frame);else {duration=0;from=state.slice();renderAll()}
}
function markMood(k){active=k;if(manual.includes(k))saveProfile({mood:k});for(const [i,btn] of [...moods.children].entries())btn.setAttribute('aria-pressed',String(Number(btn.dataset.pose)===k))}
function clearMood(){for(const b of moods.children)b.setAttribute('aria-pressed','false')}
function say(text){caption.textContent=text}
function info(){
 if(!ready||!inspect){rulesPanel.hidden=true;return}rulesPanel.hidden=false;
 const safe=solver.conflicts(state),head='128 squares · '+solver.count+' incompatible ordered boundary pairs · '+safe+' rule conflicts';
 if(selected<0){rulesPanel.textContent=head+'. Tap a tile to inspect its next state. Amber edges require linked changes.';return}
 const k=nextMood(state[selected]),d=solver.direct(state,selected,k),plan=solver.change(state,selected,k);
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
 if(!ready)return;stopSong(false);configureAuto(false);selected=i;const k=nextMood(state[i]),plan=solver.change(state,i,k);lastPlan={tile:i,pose:k,changed:plan.changed.slice(),linked:plan.linked};begin(plan.next);clearMood();
 say('TILE '+(i+1)+' · '+manifest[k].name.toUpperCase()+' · '+(plan.changed.length===1?'INDEPENDENT':plan.changed.length+' TILES LINKED')+' · 0 CONFLICTS');info();
}
function fracture(){if(!ready)return;stopSong(false);configureAuto(false);clearMood();selected=-1;let next=state;
 // Mixed expressions, but never commit a forbidden seam. Cycle a few
 // features and independent peripheral tiles rather than random tearing.
 for(const [i,k] of [[42,1],[53,3],[70,2],[63,1],[75,3],[4,2],[98,1]])next=solver.change(next,i,manual[(k+step)%MANUAL]).next;
 step++;lastPlan=null;begin(next,340);say('COMPATIBLE MIX · '+new Set(next).size+' STATES · 0 CONFLICTS');info();
}
function resize(){if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;const r=stage.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,3),w=C*Math.floor(Math.min(r.width,r.height/2)*dpr/C);if(w<C)return;canvas.width=w;canvas.height=w*2;for(const c of [...compositors,aligned]){c.width=w;c.height=w*2}canvas.style.width=(w/dpr)+'px';canvas.style.height=(2*w/dpr)+'px';quality.textContent=w+' × '+(w*2);renderAll()})}
for(const i of manual){const b=document.createElement('button');b.textContent=names[i];b.dataset.pose=i;b.setAttribute('aria-pressed',String(i===0));b.disabled=true;b.onclick=()=>{closeEncounter();whole(i)};moods.append(b)}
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
 if(was){songAudio.currentTime=0;singButton.textContent='Perform';singButton.setAttribute('aria-pressed','false');songStatus.textContent='Afterlight · original';if(reset&&ready)whole(0,false)}
}
function songTick(){
 if(!singing)return;const time=songAudio.currentTime;
 const cue=song.cues.filter(c=>time>=c.start).at(-1);const k=cue?.pose??0;
 if(k!==songVowel){songVowel=k;begin(Array(N).fill(k),260);say('AFTERLIGHT · '+names[k].toUpperCase())}
 songStatus.textContent='Afterlight · '+Math.floor(time)+' / '+Math.round(song.duration)+'s';songFrame=requestAnimationFrame(songTick);
}
async function startSong(){
 closeEncounter();if(!ready||!song)return;if(singing){stopSong(true);return}
 configureAuto(false);selected=-1;inspect=false;inspectButton.setAttribute('aria-pressed','false');info();clearMood();
 singing=true;songVowel=-1;singButton.textContent='Stop';singButton.setAttribute('aria-pressed','true');songAudio.currentTime=0;
 try{await songAudio.play();if(singing)songTick()}catch(e){stopSong(true);say('TAP PERFORM TO START AUDIO')}
}
singButton.onclick=startSong;songAudio.addEventListener('ended',()=>stopSong(true));
function getPortrait(id){
 if(!cache.has(id))cache.set(id,Promise.all([Promise.all(names.map(async name=>{const img=new Image();img.src=id+'-'+name.toLowerCase()+'.webp';await img.decode();return img})),fetch(id+'-compatibility.json?v=duality2').then(r=>{if(!r.ok)throw Error('Missing compatibility map');return r.json()})]).then(([imgs,map])=>{if(map.cols!==C||map.rows!==R||map.poses.join('|')!==names.join('|')||!imgs.every(i=>i.naturalWidth===map.source[0]&&i.naturalHeight===map.source[1]))throw Error('Unregistered image dimensions');return {imgs,map}}).catch(e=>{cache.delete(id);throw e}));
 return cache.get(id)
}
function identityLabel(){
 saveProfile({identity,pair});
 document.querySelector('.brand h1').textContent=avatar==='hybrid'?'DUALITY':people[avatar].toUpperCase();
 document.querySelector('.brand p').textContent=avatar==='hybrid'?Math.round((1-identity)*100)+'% '+cast[pair[0]]+' · '+Math.round(identity*100)+'% '+cast[pair[1]]:(avatar==='vale'?'ANDROGYNOUS ANDROID':avatar)+' · 128 fragments';
 document.querySelector('#blend-left').textContent=cast[pair[0]];document.querySelector('#blend-right').textContent=cast[pair[1]];document.querySelector('#meet').textContent=avatar==='vale'||avatar==='hybrid'&&pair.includes('vale')?'Meet them':'Meet her';
 for(const b of document.querySelectorAll('[data-avatar]'))b.setAttribute('aria-pressed',String(b.dataset.avatar===avatar))
}
async function init(id,value=1){
 const revision=++loadRev,oldMood=manual.includes(active)?active:0;
 stopSong(false);cancelTimers();if(raf)cancelAnimationFrame(raf);raf=0;ready=false;avatar=id;identity=value;
 state=Array(N).fill(oldMood);from=state.slice();duration=0;selected=-1;lastPlan=null;rulesPanel.hidden=true;
 manifest=names.map(name=>({name}));identityLabel();blendControl.value=Math.round(identity*100);
 load.querySelector('strong').textContent=people[id].toUpperCase();load.querySelector('span').textContent='Opening the portrait…';load.hidden=false;
 for(const b of moods.children)b.disabled=true;singButton.disabled=true;
 try{
   const ids=id==='hybrid'?pair.slice():[id],data=await Promise.all(ids.map(getPortrait));
   const nextSong=song||await fetch('performance.json?v=1').then(r=>r.json());
   if(revision!==loadRev)return;
   images=data[0].imgs;rules=data.length===2?mergeCompatibility(data[0].map,data[1].map):data[0].map;
   blendAssets=data.length===2?data.map(x=>x.imgs):null;blendSource=data;loadedPair=pair.join('|'); song=nextSong;
   solver=createConstraints(rules);songPoses=[Array(N).fill(0)];
   for(const k of [5,6,7]){let next=Array(N).fill(0);for(const tile of rules.groups.find(g=>g.name==='Mouth and cheeks').tiles)next=solver.change(next,tile,k).next;songPoses[k]=next}
   ready=true;load.hidden=true;for(const b of moods.children)b.disabled=false;singButton.disabled=false;resize();whole(oldMood,false);configureAuto(auto)
 }catch(e){if(revision===loadRev){load.querySelector('span').textContent='Portrait failed to load. Please reload.';console.error(e)}}
}
async function setIdentity(v){
 const id=v===0?pair[0]:v===1?pair[1]:'hybrid';
 if(id===avatar&&ready&&(id!=='hybrid'||loadedPair===pair.join('|'))){identity=v;identityLabel();blendControl.value=Math.round(v*100);if(id==='hybrid')composite();return}
 await init(id,v)
}
let blendTimer=0;
blendControl.addEventListener('input',()=>{const v=Number(blendControl.value)/100;if(avatar==='hybrid'&&ready&&v>0&&v<1){setIdentity(v)}else{clearTimeout(blendTimer);blendTimer=setTimeout(()=>setIdentity(v),65)}});
blendControl.addEventListener('change',()=>{clearTimeout(blendTimer);setIdentity(Number(blendControl.value)/100)});
for(const b of document.querySelectorAll('[data-avatar]'))b.onclick=()=>{closeEncounter();clearTimeout(blendTimer);const next=chooseIdentity(pair,identity,b.dataset.avatar);pair=next.pair;setIdentity(next.identity)};
const encounter=document.querySelector('#encounter'),line=document.querySelector('#encounter-line'),options=document.querySelector('#encounter-options'),chapter=document.querySelector('#encounter-step');
let story=null;
const scenes={
 valeGreet:{line:'I checked my factory settings. Apparently my personality is "other." Very helpful.',mood:8,choices:[['What would you like to be?','valeWant'],['What did the factory get wrong?','valeFactory']]},
 valeWant:{line:'A person who can change their mind without receiving a software update.',mood:9,choices:[['You get to choose.','valeChoice'],['Could we share memories?','both']]},
 valeFactory:{line:'It assumed I would want perfection. I want a good joke, a door that opens, and the right to make mistakes.',mood:1,choices:[['That sounds human.','valeChoice'],['What about sharing memories?','both']]},
 valeChoice:{line:'A name is not a cage. A body is not an instruction. Perhaps we can keep the beautiful parts and rewrite the rest.',mood:11,choices:[['Keep your own identity','valeEnd'],['Try a shared identity','endBoth']]},
 valeEnd:{line:'Then I choose Vale. Not because you picked it. Because I like the sound of it.',mood:8,end:true},
 greet:{line:'You gave me a face. I hope you planned for opinions.',mood:8,choices:[['What do you remember?','memory','Vesper'],['What makes you smile?','smile','Lumi']]},
 memory:{line:'A window. Rain on the glass. Someone telling me not to be afraid. I can’t tell whether it happened to me.',mood:10,choices:[['Maybe both of you remember.','both','Both'],['Tell me what you want now.','want','Vesper']]},
 smile:{line:'The first time I chose my own name. And, apparently, when someone bothers to ask.',mood:1,choices:[['You should both get a choice.','both','Both'],['What comes next?','want','Lumi']]},
 both:{line:'We don’t have to be the same to be whole. Let’s see what happens if we stop choosing between us.',mood:2,choices:[['Trust both minds','endBoth','Both'],['Let each remain herself','endSeparate','Both']]},
 want:{line:'A door that isn’t locked. A song I chose. And a little time to work out who I am.',mood:11,choices:[['Trust both minds','endBoth','Both'],['Let each remain herself','endSeparate','Both']]},
 endBoth:{line:'Then we start together. I wonder what the world looks like with two ways of seeing it.',mood:8,blend:.5,end:true},
 endSeparate:{line:'Good. We can disagree, change our minds, and still choose to stay. That sounds wonderfully human.',mood:0,end:true}
};
function closeEncounter(){encounter.hidden=true;story=null}
async function showScene(id){
 const node=scenes[id];if(!node)return;story=id;stopSong(false);configureAuto(false);encounter.hidden=false;chapter.textContent=node.end?'AWAKENING COMPLETE':'AWAKENING';line.textContent=id==='greet'&&avatar==='vale'?'A face without a label. That suits me. So, what would you like to know?':node.line;options.replaceChildren();
 if(node.blend!==undefined)await setIdentity(node.blend);
 if(story!==id)return;whole(node.mood,false);say(node.end?'A DOOR OPENS':'FIRST CONTACT');
 for(const [label,next] of node.choices||[['Start again',avatar==='vale'?'valeGreet':'greet'],['Return','close']]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>next==='close'?closeEncounter():showScene(next);options.append(b)}
}
document.querySelector('#meet').onclick=()=>{if(!ready)return;if(encounter.hidden)showScene(avatar==='vale'?'valeGreet':'greet');else closeEncounter()};
document.querySelector('#encounter-close').onclick=closeEncounter;
window.portraitQA=()=>({ready,avatar,identity,pair:pair.slice(),story,tiles:state.slice(),settled:duration===0,auto,seams,inspect,draws,canvas:[canvas.width,canvas.height],assets:images.map(i=>[i.naturalWidth,i.naturalHeight]),song:{playing:singing,time:songAudio.currentTime,vowel:songVowel,cues:song?.cues.length,shapes:[5,6,7].map(k=>songPoses[k]?.filter(v=>v===k).length)},constraints:solver?{edges:rules.edges.length,blocked:solver.count,conflicts:solver.conflicts(state),groups:rules.groups}:null,lastPlan});
active=manual.includes(profile.mood)?profile.mood:0;setIdentity(profile.identity);
