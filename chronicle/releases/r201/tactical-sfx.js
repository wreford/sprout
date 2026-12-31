// Small original tactile effects, designed around the existing 680ms visible
// encounter (melee contact ~163ms, projectile arrival ~252ms). No samples,
// melody, recording, gameplay timing, or network dependency. Seeded variants
// avoid the identical repeated clack without using simulation randomness.
const TAU=2*Math.PI,SR=24000;
const cueDurations=Object.freeze({'battle-melee':.43,'battle-clash':.56,'battle-ranged':.51,'battle-relic':.53,'battle-decisive':.64,'battle-decisive-ranged':.65,'battle-decisive-relic':.65,fortify:.33});
export const TACTICAL_VARIANTS=3;
export const tacticalCue=key=>Object.hasOwn(cueDurations,key);
function random(seed){let n=seed>>>0;return()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296*2-1}}
export function renderTacticalCue(key,variant=0,rate=SR){
 if(!tacticalCue(key)||!Number.isInteger(rate)||rate<8000||rate>48000)return null;
 const out=new Float32Array(Math.round(cueDurations[key]*rate)),rand=random(0x3b8d21d7^Math.imul((variant%TACTICAL_VARIANTS)+1,7919)^Math.imul(Object.keys(cueDurations).indexOf(key)+1,65537)),pitch=1+rand()*.075;
 function layer(start,duration,make){const n=Math.round(duration*rate),offset=Math.round(start*rate);for(let i=0;i<n&&offset+i<out.length;i++){const t=i/rate,edge=Math.min(1,i/(rate*.002),(n-i)/(rate*.008));out[offset+i]+=make(t,t/duration)*edge}}
 // Band-shaped noise with soft finite envelopes. Contact layers use shorter
 // envelopes than scrapes and swishes, so the impact remains legible.
 function texture(at,d,amp,low,high,shape='decay'){
  const a=1-Math.exp(-TAU*low/rate),b=1-Math.exp(-TAU*high/rate);let slow=0,fast=0;
  layer(at,d,(_,x)=>{const white=rand();slow+=a*(white-slow);fast+=b*(white-fast);const env=shape==='swell'?Math.sin(Math.PI*x)**1.6:Math.exp(-4.3*x);return (fast-slow)*amp*env})
 }
 // Inharmonic short modes give a metallic, wooden or leather contact
 // rather than a pitched notification. No sustained or repeating notes.
 function object(at,d,amp,modes){layer(at,d,(t,x)=>modes.reduce((v,[f,w,decay])=>v+w*Math.sin(TAU*f*pitch*t)*Math.exp(-decay*t),0)*amp*(1-x))}
 function weight(at,amp,d=.14){layer(at,d,(t,x)=>amp*Math.sin(TAU*(109*pitch*t-122*t*t))*Math.exp(-6*x))}
 const swing=()=>{texture(.022,.135,.28,480,3100,'swell');texture(.086,.085,.13,165,930,'swell')};
 const impact=(at,amp=1)=>{texture(at,.09,.46*amp,220,2500);weight(at,.27*amp);object(at,.145,.15*amp,[[384,.47,24],[913,.33,38],[1557,.20,47]])};
 const shield=(at,amp=1)=>{texture(at,.065,.48*amp,620,3320);object(at,.22,.24*amp,[[681,.38,18],[1207,.28,25],[1923,.20,37],[2771,.12,52]]);weight(at,.105*amp,.12)};
 const arrow=()=>{texture(.006,.075,.37,500,2750);object(.014,.11,.13,[[233,.57,34],[407,.43,49]]);texture(.055,.193,.29,1100,4400,'swell')};
 const relic=()=>{texture(.025,.20,.22,170,1500,'swell');layer(.06,.19,(t,x)=>.10*Math.sin(TAU*(190*t+840*t*t))*Math.sin(Math.PI*x));texture(.18,.08,.16,1000,3400)};
 const settle=at=>{texture(at,.18,.36,100,850);weight(at,.19,.18);texture(at+.08,.12,.11,850,1800)};
 switch(key){
 case 'battle-melee':swing();impact(.164);texture(.255,.12,.12,350,1300);break;
 case 'battle-clash':swing();shield(.164);texture(.24,.08,.20,400,1900,'swell');impact(.325,.88);break;
 case 'battle-ranged':arrow();impact(.252,.76);texture(.31,.10,.14,600,2100);break;
 case 'battle-relic':relic();impact(.252,.69);object(.259,.19,.10,[[748,.57,24],[1691,.43,33]]);break;
 case 'battle-decisive':swing();impact(.164,1.03);settle(.345);break;
 case 'battle-decisive-ranged':arrow();impact(.252,1.05);settle(.405);break;
 case 'battle-decisive-relic':relic();impact(.252,1.05);settle(.405);break;
 case 'fortify':texture(.012,.15,.28,220,1500,'swell');shield(.158,.52);texture(.192,.115,.24,120,700);break;
 }
 // Bounded peak with gentle fixed headroom. No hard clipping or normalize-
 // every-effect pumping; the existing user SFX volume/master gain still acts.
 for(let i=0;i<out.length;i++){const x=out[i];out[i]=Math.tanh(x*1.38)*.72}
 return {samples:out,rate};
}
