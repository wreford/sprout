// Small original tactile effects, designed around the existing 680ms visible
// encounter (melee contact ~163ms, projectile arrival ~252ms). No samples,
// melody, recording, gameplay timing, or network dependency. Seeded variants
// avoid the identical repeated clack without using simulation randomness.
const TAU=2*Math.PI,SR=24000;
const cueDurations=Object.freeze({'battle-melee':.43,'battle-clash':.56,'battle-ranged':.51,'battle-relic':.53,'battle-decisive':.64,'battle-decisive-ranged':.65,'battle-decisive-relic':.65,fortify:.33,move:.29,'forest-step':.31,'stone-step':.29,'sand-step':.31,sail:.40,'frontier-warning':.40,'frontier-strike':.48,'battle-wolves':.56,'battle-boar':.61,'battle-frontier-clear':.63,'battle-breach':.65,'battle-ranged-counter':.66,'battle-frontier-clear-ranged':.65,'battle-unit-lost':.67,'ford-step':.40,'bridge-step':.35,'field-sun':.72,'field-lens':.78,'field-hourglass':.84,'field-home':.82});
export const TACTICAL_VARIANTS=3;
export const tacticalCue=key=>Object.hasOwn(cueDurations,key);
export const movementCue=key=>['move','forest-step','stone-step','sand-step','sail','ford-step','bridge-step'].includes(key);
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
 // Uneven, breath-driven harmonic rasp for the animal encounter. Three
 // seeded articulations, shifting pitch and formant, not sampled animal audio.
 function growl(at,d,amp,base,formant){
  let phase=0,filtered=0;const a=1-Math.exp(-TAU*formant/rate);
  layer(at,d,(t,x)=>{phase+=TAU*base*pitch*(1-.24*x+.055*Math.sin(t*81))/rate;const white=rand();filtered+=a*(white-filtered);
   const throat=Math.sin(phase)+.55*Math.sin(2*phase+.6)+.30*Math.sin(3*phase)+.18*Math.sin(5*phase);
   const flutter=.64+.36*Math.sin(TAU*(17*t+2*t*t))**2,env=Math.sin(Math.PI*x)**.9;
   return amp*env*flutter*(.45*throat+.7*filtered)
  })
 }
 const swing=()=>{texture(.022,.135,.28,480,3100,'swell');texture(.086,.085,.13,165,930,'swell')};
 const impact=(at,amp=1)=>{texture(at,.09,.46*amp,220,2500);weight(at,.27*amp);object(at,.145,.15*amp,[[384,.47,24],[913,.33,38],[1557,.20,47]])};
 const shield=(at,amp=1)=>{texture(at,.065,.48*amp,620,3320);object(at,.22,.24*amp,[[681,.38,18],[1207,.28,25],[1923,.20,37],[2771,.12,52]]);weight(at,.105*amp,.12)};
 const arrow=()=>{texture(.006,.075,.37,500,2750);object(.014,.11,.13,[[233,.57,34],[407,.43,49]]);texture(.055,.193,.29,1100,4400,'swell')};
 const relic=()=>{texture(.025,.20,.22,170,1500,'swell');layer(.06,.19,(t,x)=>.10*Math.sin(TAU*(190*t+840*t*t))*Math.sin(Math.PI*x));texture(.18,.08,.16,1000,3400)};
 const settle=at=>{texture(at,.18,.36,100,850);weight(at,.19,.18);texture(at+.08,.12,.11,850,1800)};
 switch(key){
 // Authentic tactile material cues: a heavy bronze engravure, a vibrating
 // glass lens, dry sand sliding through the hourglass, tent canvas settling.
 // A moment of sound, not another tune or a sustained ambient loop.
 case 'field-sun':
  texture(.02,.18,.21,450,1600,'swell');weight(.16,.16,.14);
  object(.16,.50,.28,[[257,.38,9],[631,.28,15],[1129,.19,20],[1807,.15,28]]);texture(.41,.19,.09,900,2200);break;
 case 'field-lens':
  texture(.018,.12,.19,480,2400,'swell');object(.135,.62,.30,[[417,.38,9],[882,.29,14],[1411,.19,19],[2583,.14,28]]);
  texture(.30,.24,.08,1200,5000,'swell');break;
 case 'field-hourglass':
  texture(.015,.48,.31,170,2400,'swell');object(.135,.39,.21,[[203,.46,11],[529,.30,17],[1337,.24,24]]);
  weight(.38,.15,.15);texture(.40,.36,.15,500,2650,'swell');break;
 case 'field-home':
  texture(.02,.27,.27,180,1400,'swell');weight(.19,.13,.15);object(.22,.48,.22,[[184,.48,9],[461,.34,15],[1093,.18,25]]);
  texture(.41,.26,.10,480,2050,'swell');break;
 case 'battle-melee':swing();impact(.164);texture(.255,.12,.12,350,1300);break;
 case 'battle-clash':swing();shield(.164);texture(.24,.08,.20,400,1900,'swell');impact(.325,.88);break;
 case 'battle-ranged':arrow();impact(.252,.76);texture(.31,.10,.14,600,2100);break;
 // Two contacts, at the projectile arrival and at the real retaliation.
 // A shield snap and returning impact read as a different encounter.
 case 'battle-ranged-counter':
  arrow();shield(.252,.77);texture(.335,.075,.21,550,2450,'swell');impact(.405,.87);break;
 case 'battle-frontier-clear-ranged':
  arrow();impact(.252,.9);settle(.405);texture(.49,.13,.12,520,1720,'swell');break;
 // A fallen player's miniature needs a different sound from a won fight.
 // A low, finite tumbling shield contact, not a triumphant or musical cue.
 case 'battle-unit-lost':
  texture(.018,.15,.18,250,1300,'swell');weight(.137,.12,.10);
  impact(.251,.88);object(.325,.21,.19,[[217,.52,15],[504,.27,24],[1173,.21,46]]);
  texture(.32,.22,.25,175,1300);weight(.405,.16,.18);texture(.44,.17,.11,450,1500);break;
 case 'battle-relic':relic();impact(.252,.69);object(.259,.19,.10,[[748,.57,24],[1691,.43,33]]);break;
 case 'battle-decisive':swing();impact(.164,1.03);settle(.345);break;
 case 'battle-decisive-ranged':arrow();impact(.252,1.05);settle(.405);break;
 case 'battle-decisive-relic':relic();impact(.252,1.05);settle(.405);break;
 case 'fortify':texture(.012,.15,.28,220,1500,'swell');shield(.158,.52);texture(.192,.115,.24,120,700);break;
 // Brief footfall impression per committed path, not a marching metronome
 // or a sound for every traversed hex. Each contact differs in weight.
 case 'move':
  texture(0,.085,.23,120,940);weight(.008,.095,.075);texture(.035,.09,.12,480,1650,'swell');
  texture(.139,.084,.19,120,1020);weight(.145,.071,.07);texture(.176,.085,.09,530,1550,'swell');break;
 case 'forest-step':
  texture(0,.11,.25,480,2500);texture(.028,.10,.17,800,3700,'swell');weight(.01,.072,.065);
  texture(.148,.12,.22,440,2150);texture(.176,.10,.13,900,3600,'swell');weight(.155,.062,.06);break;
 case 'stone-step':
  texture(.008,.048,.28,680,3250);object(.01,.075,.12,[[465,.6,56],[1171,.4,74]]);weight(.013,.10,.063);
  texture(.137,.058,.24,620,3020);object(.139,.078,.092,[[379,.6,61],[1513,.4,81]]);texture(.169,.10,.10,870,2700,'swell');break;
 case 'sand-step':
  texture(0,.125,.21,160,940,'swell');texture(.02,.105,.15,470,1600);weight(.03,.068,.075);
  texture(.141,.127,.19,165,1100,'swell');texture(.157,.115,.13,650,1850);weight(.17,.052,.065);break;
 // A foot entering a shallow channel sounds wet and weighty, not like
 // distant ocean surf. Two short splashes with irregular little droplets.
 case 'ford-step':
  weight(.017,.092,.075);texture(.018,.092,.31,290,2350);texture(.047,.096,.23,930,4400,'swell');
  texture(.154,.102,.24,250,1950);weight(.161,.062,.075);texture(.183,.118,.17,820,4000,'swell');
  texture(.283,.078,.07,1100,4900);break;
 // A real built crossing resonates under two brief wooden foot contacts.
 case 'bridge-step':
  texture(.009,.057,.25,190,2300);object(.012,.105,.15,[[189,.62,36],[461,.24,45],[823,.14,62]]);weight(.015,.075,.065);
  texture(.145,.068,.23,210,1900);object(.148,.12,.12,[[221,.58,32],[578,.31,47],[1169,.11,60]]);weight(.151,.07,.072);
  texture(.236,.09,.067,980,2700,'swell');break;
 case 'sail':
  texture(0,.25,.24,120,780,'swell');texture(.039,.17,.14,500,1800,'swell');
  texture(.153,.19,.19,160,1120,'swell');texture(.205,.13,.12,870,2500,'swell');break;
 // A brief suspicious rustle/knock and a heavier, dry actual hit. No
 // arbitrary enemy calls, repeated countdown motif or threatening loop.
 // Fast leaf-and-paw scramble, sharply articulated growl, then contact;
 // the boar's lower, weightier charge and two hoof contacts are distinct.
 case 'battle-wolves':
  texture(.012,.115,.27,650,3350,'swell');growl(.041,.19,.23,119,780);
  impact(.164,.96);texture(.164,.055,.34,700,4600);growl(.30,.19,.18,96,940);texture(.365,.12,.17,480,1850);break;
 case 'battle-boar':
  growl(.015,.23,.25,67,390);weight(.06,.15,.085);texture(.025,.11,.15,160,900);
  weight(.124,.15,.08);impact(.164,1.08);texture(.164,.06,.29,360,3100);growl(.31,.22,.20,53,480);texture(.36,.18,.14,100,740);break;
 // Abstract heavy impact and falling pieces for a genuine broken stance.
 // One original short game cue, with contact at the visible ranged hit.
 case 'battle-breach':
  texture(.015,.19,.24,280,1600,'swell');weight(.055,.12,.15);
  impact(.252,1.18);texture(.253,.10,.26,400,3600);object(.281,.16,.20,[[343,.46,19],[973,.34,27],[1820,.20,35]]);
  texture(.36,.25,.25,110,1100,'decay');object(.39,.17,.13,[[179,.52,18],[531,.48,26]]);break;
 case 'battle-frontier-clear':
  swing();impact(.164,.88);settle(.315);texture(.45,.15,.11,520,1720,'swell');break;
 case 'frontier-warning':
  texture(.012,.22,.20,180,1200,'swell');texture(.096,.075,.22,440,1800);object(.12,.14,.13,[[183,.62,24],[499,.38,38]]);texture(.23,.10,.10,300,1020,'swell');break;
 case 'frontier-strike':
  texture(.01,.10,.28,280,2600,'swell');impact(.13,.74);weight(.145,.10,.12);texture(.28,.17,.20,120,870);break;
 }
 // Bounded peak with gentle fixed headroom. No hard clipping or normalize-
 // every-effect pumping; the existing user SFX volume/master gain still acts.
 const drive=movementCue(key)?1.70:1.38;
 for(let i=0;i<out.length;i++){const x=out[i];out[i]=Math.tanh(x*drive)*.72}
 return {samples:out,rate};
}
