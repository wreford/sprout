(()=>{
 const variant=document.documentElement.dataset.intro, iap=variant==='iap', T=12.8;
 const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d'),button=document.querySelector('button');
 const W=1440,H=900, ink='#202429',paper='#eef0f3',teal='#09e1e5',pink='#fa68a9',muted='#a4abb6',line='#343944',dark='#101216';
 const logo=new Image();logo.src='/icons/'+(iap?'iap-mark':'lab-mark')+'.svg';
 const clamp=(x)=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ease=(t,a,b)=>smooth((t-a)/(b-a));
 const mix=(a,b,t)=>a+(b-a)*t;let start=0,elapsed=0,raf=0,paused=false;
 function box(x,y,w,h,r,fill,stroke,lw=2){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
 function path(pts,col,w=4){ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}
 function circle(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
 function text(s,x,y,n,c=paper,bold=false,align='left'){ctx.font=(bold?'700 ':'400 ')+n+'px '+(bold?'Barlow Condensed, Arial Narrow, sans-serif':'Atkinson Hyperlegible, sans-serif');ctx.fillStyle=c;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
 function group(alpha,fn){ctx.save();ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()}
 function stage(t){
  ctx.fillStyle=ink;ctx.fillRect(0,0,W,H);ctx.lineCap='round';ctx.lineJoin='round';
  const end=ease(t,9.3,10.85);
  group(1-end,()=>{
   ctx.fillStyle=dark;ctx.fillRect(0,0,W,83);path([[0,83],[W,83]],teal,4);path([[W*.59,83],[W,83]],pink,4);
   text('TaskIAP',48,42,43,paper,true);text(iap?'IAP · INTERACTIVE PLANNING':'LAB · EXPERIMENTS',1392,43,24,muted,true,'right');
   if(iap)planning(t);else lab(t);
  });
  group(end,()=>{
   if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,510,127,420,420);
   text(iap?'IAP':'LAB',720,605,112,paper,true,'center');
   text(iap?'Interactive planning':'The TaskIAP lab',720,688,42,teal,true,'center');
   text(iap?'One wall. A plan we make together.':'Try it. Change it. See what happens.',720,760,33,paper,false,'center');
  });
 }
 function planning(t){
  text('Work backwards from the finish.',70,150,65,paper,true);
  const u=ease(t,.5,2),v=ease(t,2.2,4.1),p=ease(t,4.3,6.2),c=ease(t,6.4,8.4);
  box(70,225,1300,568,20,'#181b20',line,3);
  text('PULL PLAN · EXAMPLE',112,265,24,muted,true);
  box(1010,246,316,55,8,'#23262d',line);text('Room H2K7Q9 · same-browser',1168,273,27,teal,true,'center');
  const cards=[{x:128,y:425,w:244,h:180,name:'Civil',task:'Prepare laydown',dur:'90 min',color:'#cae8b2'},{x:421,y:425,w:244,h:180,name:'Access',task:'Verify route',dur:'30 min',color:'#bee8ed'},{x:714,y:425,w:244,h:180,name:'Logistics',task:'Stage delivery',dur:'50 min',color:'#f5e2a0'}];
  group(u,()=>{box(1074,437,236,155,13,'#32192b',pink,3);text('TARGET',1192,470,24,pink,true,'center');text('08:30',1192,527,54,paper,true,'center');for(const [r,l] of [[1065,967],[707,672],[414,379]])path([[r,515],[l,515],[l+12,503]],pink,5)});
  cards.forEach((card,i)=>{const f=ease(t,.9+(2-i)*.6,1.8+(2-i)*.6);group(f,()=>{const x=mix(card.x+70,card.x,f);box(x,card.y,card.w,card.h,11,card.color);text(card.name,x+18,card.y+29,23,'#25303a',true);text(card.task,x+18,card.y+79,34,'#172830',true);text(card.dur,x+18,card.y+130,27,'#25303a',false);if(p>.01){box(x+10,card.y+card.h-33,card.w-20,26,5,'#d7e8e9');text('Commitment pending',x+card.w/2,card.y+card.h-20,18,'#25303a',true,'center')}if(c>.01&&i===0){box(x+10,card.y+card.h-33,card.w-20,26,5,'#13301d');text('Civil committed',x+card.w/2,card.y+card.h-20,18,'#3ecf7a',true,'center')}})});
  group(v,()=>{box(128,327,600,65,8,'#23262d',line);text('Crew suggestion · Civil: 75 → 90 min',150,360,30,teal,true);path([[420,394],[420,414],[370,414]],teal,4)});
  group(p,()=>{box(760,327,550,65,8,'#3a2b0d','#f0b429');text('Access clearance still a constraint',783,360,29,'#f0b429',true)});
  group(c,()=>{text('Commitments stay linked to the plan.',112,697,34,paper,true);text('A change to a duration recalculates the chain; a hold stays a hold.',112,749,27,muted)});
 }
 function lab(t){
  text('A place to try the idea.',70,150,65,paper,true);
  const cards=[{x:70,y:236,title:'4D · SITE + PATH',caption:'Build the model by date'},{x:745,y:236,title:'FMC',caption:'Compare distributions'},{x:70,y:523,title:'TRIAGE',caption:'Review the field record'},{x:745,y:523,title:'SPROUT LIVE',caption:'Change a parameter'}];
  cards.forEach((c,i)=>group(ease(t,.35+i*.65,1.25+i*.65),()=>{
   box(c.x,c.y,625,247,15,'#181b20',line,3);text(c.title,c.x+25,c.y+35,27,teal,true);text(c.caption,c.x+25,c.y+208,27,paper,true);
   if(i===0){const f=ease(t,1.3,3);for(let j=0;j<5;j++){let h=38+j*21*f;box(c.x+85+j*94,c.y+181-h,63,h,4,j===2?pink:'#437782');path([[c.x+80+j*94,c.y+181],[c.x+153+j*94,c.y+181]],muted,3)}}
   if(i===1){for(let j=0;j<15;j++){let h=24+97*Math.exp(-(((j-7)/3.8)**2))*ease(t,2,3.7);box(c.x+50+j*35,c.y+181-h,27,h,2,j>9?pink:teal)}}
   if(i===2){box(c.x+29,c.y+63,561,118,8,'#23262d',line);text('OBS-005 · Access route',c.x+48,c.y+94,26,paper,true);path([[c.x+48,c.y+121],[c.x+424,c.y+121]],muted,4);box(c.x+48,c.y+142,179,26,5,teal);text('Reviewed',c.x+137,c.y+155,18,'#10232b',true,'center')}
   if(i===3){text('width : '+Math.round(mix(4200,5900,ease(t,4.2,6.7))),c.x+30,c.y+94,31,paper,true);text('area : width * length',c.x+30,c.y+136,26,muted);const f=ease(t,4.2,6.7),w=mix(87,137,f);box(c.x+440-w/2,c.y+75,w,101,5,'#0e3a42',teal,4);box(c.x+423,c.y+111,34,29,2,ink,pink,3)}
  }));
  group(ease(t,6.2,7.7),()=>{path([[370,795],[370,827],[1070,827]],teal,4);circle(1070,827,8,pink);text('Try working prototypes before they grow into project tools.',720,858,26,muted,false,'center')});
 }
 function draw(t){ctx.save();ctx.scale(canvas.width/W,canvas.height/H);stage(clamp(t/T)*T);ctx.restore()}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function label(){button.setAttribute('aria-label',elapsed>=T?'Replay introduction':paused?'Play introduction':'Pause introduction');button.querySelector('span').textContent=elapsed>=T?'↻ Replay':paused?'▶ Play':'Ⅱ Pause'}
 function tick(now){if(!start)start=now-elapsed*1000;elapsed=Math.min(T,(now-start)/1000);draw(elapsed);label();if(!paused&&elapsed<T)raf=requestAnimationFrame(tick)}
 function toggle(){cancelAnimationFrame(raf);if(elapsed>=T){elapsed=0;start=0;paused=false;raf=requestAnimationFrame(tick)}else if(paused){start=0;paused=false;raf=requestAnimationFrame(tick)}else{paused=true;draw(elapsed)}label()}
 button.onclick=toggle;canvas.onclick=toggle;
 addEventListener('keydown',e=>{if(e.key==='Escape'&&parent!==window)parent.postMessage({type:'taskiap-intro-dismiss'},'*')});
 window.renderFrame=t=>{cancelAnimationFrame(raf);elapsed=Math.max(0,Math.min(T,t));paused=true;draw(elapsed);label()};
 logo.addEventListener('load',()=>draw(elapsed));
 document.fonts.ready.then(()=>{if(reduce.matches&&!new URLSearchParams(location.search).has('play')){elapsed=T;paused=true;draw(T);label()}else raf=requestAnimationFrame(tick)});
})();
