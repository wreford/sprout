// Fictional biology only: the player cultivates two conscious hosts; no medical simulation.
export const RES={light:'Light',charge:'Charge',mass:'Mass',pattern:'Pattern',memory:'Memory',resonance:'Resonance',stability:'Coherence',tension:'Entropic debt',echo:'Echo'};
export const SYSTEMS=[
 {id:'vision',name:'Vision',who:'Iris',position:[35.2,11.2],desc:'The eye remembers things that have never existed.'},
 {id:'weave',name:'Weave',who:'Iris',position:[20.9,9.5],desc:'Her fingertips pull structure out of light.'},
 {id:'pulse',name:'Pulse',who:'Iris',position:[35.5,25.5],desc:'A heart that circulates something other than blood.'},
 {id:'root',name:'Root',who:'Iris',position:[31.1,88.5],desc:'A living anchor to the chamber.'},
 {id:'dream',name:'Dream',who:'Noct',position:[69,12.7],desc:'He can dream memories that belong to the future.'},
 {id:'touch',name:'Touch',who:'Noct',position:[78.4,24.5],desc:'His palm can hear the shape of matter.'},
 {id:'breath',name:'Breath',who:'Noct',position:[66.9,25.7],desc:'Rhythm transforms silence into energy.'},
 {id:'spine',name:'Spine',who:'Noct',position:[61.2,82],desc:'A scaffold of strength, with the elegance of a shell.'}
];
const p=(id,s,name,desc,cost,out,needs=[],archive=null)=>({id,s,name,desc,cost,out,needs,archive});
export const MUTATIONS=[
 p('iris','vision','Second spectrum','See beyond visible light.',{light:12},{light:1,pattern:.13},[],0),
 p('lattice','vision','Fractal retina','See patterns inside other patterns.',{light:40,pattern:8},{pattern:1.4,memory:.2,charge:-.25},['iris','generator'],0),
 p('deep','vision','A thousand horizons','Distance becomes an internal sense.',{memory:70,pattern:100},{memory:2,pattern:3,tension:.22},['lattice','dreaming']),
 p('oracle','vision','The unobserved','Observe the possibility before it exists.',{memory:800,echo:50},{echo:1.8,resonance:2,tension:.7},['deep','future']),
 p('thread','weave','Living thread','Draw material from scattered light.',{light:10},{mass:.8,light:-.25}),
 p('silk','weave','Silk architecture','Grow structures that flex without fracture.',{mass:30,pattern:10},{mass:1.7,stability:.08},['thread','iris'],1),
 p('garden','weave','Fingertip forest','Fronds unfurl from gestures.',{mass:150,memory:60},{mass:4.5,light:1.9,tension:.16},['silk','dreaming'],1),
 p('world','weave','World membrane','Weave a boundary between realities.',{mass:900,echo:60,resonance:300},{resonance:5,mass:11,tension:.6},['garden','chorus']),
 p('heart','pulse','A different heart','A second rhythm charges the host.',{light:12},{charge:.9}),
 p('double','pulse','Double beat','The rhythms reinforce one another.',{charge:35,mass:12},{charge:2.4,resonance:.3,tension:.08},['heart','thread']),
 p('synchrony','pulse','Shared rhythm','Both hosts pulse together.',{resonance:65,charge:90},{charge:5,resonance:1.2},['double','chord']),
 p('eternal','pulse','Perpetual rhythm','The body hums even while dreaming.',{charge:950,resonance:500},{charge:17,resonance:4,tension:.55},['synchrony','cadence']),
 p('anchor','root','Anchor','Keep the host coherent.',{light:10},{stability:.22}),
 p('soil','root','Invisible roots','Find quiet in the chamber.',{mass:22},{stability:.5,mass:.3,tension:-.15},['anchor','thread'],1),
 p('bedrock','root','Deep roots','An unmoving centre of gravity.',{mass:120,pattern:40},{stability:1.1,tension:-.35},['soil','shell']),
 p('earth','root','An entire world','The chamber is now part of you.',{mass:900,memory:260},{stability:3.6,tension:-1.2},['bedrock','world']),
 p('dreaming','dream','First dream','Recover the shape of something lost.',{light:14},{memory:.7},[],0),
 p('archive','dream','Memory palace','Store borrowed memories in an imaginary place.',{memory:35,pattern:15},{memory:2,pattern:.4,tension:.08},['dreaming','iris'],3),
 p('future','dream','Future remembrance','Dream something before it occurs.',{memory:180,resonance:40},{echo:.8,memory:5,tension:.24},['archive','chord']),
 p('immortal','dream','Memory beyond death','The archive survives a new host.',{echo:160,memory:1000},{echo:2.6,memory:10,tension:.6},['future','oracle']),
 p('palm','touch','Palm sense','Feel the grain of space itself.',{light:12},{pattern:.55}),
 p('echohand','touch','Echoes in the palm','Matter leaves a memory in the hand.',{pattern:25,charge:20},{pattern:1.8,memory:.6,charge:-.1},['palm','heart'],0),
 p('chord','touch','Shared perception','Both hosts experience the same sensation.',{pattern:80,memory:40},{resonance:1.9,echo:.15},['echohand','dreaming']),
 p('chorus','touch','A thousand voices','The chamber resonates with the hosts.',{resonance:200,echo:30},{resonance:6,pattern:5,tension:.25},['chord','future']),
 p('generator','breath','Slow inhale','Convert the chamber light to charge.',{light:8},{charge:1.2,light:-.15}),
 p('lungs','breath','Luminous breath','Carry light to the body.',{charge:30,mass:15},{light:2.6,charge:.8},['generator','thread']),
 p('cadence','breath','Precise cadence','A breath can outlast the observer.',{charge:120,pattern:55},{light:5,charge:3.5,tension:-.12},['lungs','lattice']),
 p('silence','breath','Breath of silence','Convert entropy into radiance.',{charge:500,echo:80},{light:14,tension:-.45,resonance:2},['cadence','future']),
 p('shell','spine','A new scaffold','Grow a lattice as efficient as a shell.',{light:10},{mass:.5,stability:.12},[],2),
 p('spiral','spine','Golden spiral','Structure becomes a mathematical recurrence.',{mass:35,pattern:20},{mass:2,pattern:.8,stability:.2},['shell','palm'],2),
 p('columns','spine','Recursive spine','The body supports additional layers.',{mass:150,resonance:45},{stability:1.2,mass:4.4,tension:.1},['spiral','chord']),
 p('temple','spine','Living cathedral','Be beautiful enough to sustain the impossible.',{mass:900,resonance:400,memory:400},{stability:3.4,mass:9,echo:1.1,tension:.4},['columns','synchrony'])
];
export const ARCHIVE=[
 ['Purkinje neuron','Santiago Ramón y Cajal, public domain','https://commons.wikimedia.org/wiki/File:Cajal_-_a_purkinje_neuron_from_the_human_cerebellum.jpg'],
 ['Maidenhair fern','Otto Wilhelm Thomé, 1885, public domain','https://commons.wikimedia.org/wiki/File:Illustration_Adiantum_capillus-veneris0.jpg'],
 ['Nautilus shell','Commons contributor, CC0','https://commons.wikimedia.org/wiki/File:Nautilus_shell-2.jpg'],
 ['Cortical drawings','Santiago Ramón y Cajal, 1899, public domain','https://commons.wikimedia.org/wiki/File:Cajal_cortex_drawings.png']
];
export function initial(){return {v:1,r:{light:60,charge:0,mass:0,pattern:0,memory:0,resonance:0,stability:100,tension:0,echo:0},levels:{},off:{},age:0,legacy:0,cycle:1,selected:'vision',log:['Two hosts awaken. The chamber is listening.'],last:Date.now()}}
const owned=(s,p)=>s.levels[p.id]||0;
export function cost(s,p){return Object.fromEntries(Object.entries(p.cost).map(([r,n])=>[r,Math.ceil(n*Math.pow(1.7,owned(s,p)))]))}
export function can(s,p){return p.needs.every(id=>s.levels[id]>0)&&Object.entries(cost(s,p)).every(([r,n])=>s.r[r]>=n)}
export function grow(s,p){if(!can(s,p))return false;for(const [r,n] of Object.entries(cost(s,p)))s.r[r]-=n;s.levels[p.id]=owned(s,p)+1;s.log.unshift(p.name+' · '+s.levels[p.id]);s.log=s.log.slice(0,30);return true}
const pulseRes={vision:'light',weave:'mass',pulse:'charge',root:'stability',dream:'memory',touch:'pattern',breath:'light',spine:'mass'};
export function pulse(s,id){const r=pulseRes[id];if(!r)return false;s.r[r]=Math.min(r==='stability'?100:1e12,s.r[r]+1.2+Math.log1p(s.legacy));s.r.light+=.4;return true}
export function rates(s){let rr=Object.fromEntries(Object.keys(RES).map(r=>[r,0]));rr.light=.9;rr.stability=-.06;rr.tension=-.025;let bonus=(1+.18*s.legacy)*Math.max(.25,s.r.stability/100)*Math.max(.22,1/(1+s.r.tension/120));for(const p of MUTATIONS){let n=owned(s,p);if(!n||s.off[p.id])continue;let starving=Object.entries(p.out).some(([r,v])=>v<0&&!['tension','stability'].includes(r)&&s.r[r]<=.25);for(const [r,v] of Object.entries(p.out)){rr[r]+=n*v*(v>0&&!['stability','tension'].includes(r)?bonus*(starving?.15:1):1)}}rr.resonance+=Math.min(s.r.charge,s.r.pattern)*.002;rr.stability-=s.r.tension*.002;return rr}
export function advance(s,seconds){let n=Math.min(43200,Math.max(0,seconds));while(n>0){let d=Math.min(n,5),rr=rates(s);for(const [r,v] of Object.entries(rr))s.r[r]=Math.max(0,Math.min(r==='stability'?100:1e12,s.r[r]+v*d));s.age+=d;n-=d}return s}
export function ascend(s){if(s.r.echo<200||s.r.resonance<600)return false;const gain=Math.floor(1+Math.sqrt(s.r.echo/200));Object.assign(s,initial(),{legacy:s.legacy+gain,cycle:s.cycle+1,log:['A new host inherits '+gain+' echoes.']});return true}
