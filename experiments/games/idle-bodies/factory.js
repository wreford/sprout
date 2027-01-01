// Idle Bodies v3: fictional absurdist factory, no medical simulation.
// Each machine has an explicit recipe, finite buffers, charge, and heat.
export const SYSTEMS=[
 {id:'catch',name:'Catch',who:'Iris',desc:'Catch sparks in an open palm.',out:{spark:3}},
 {id:'press',name:'Press',who:'Noct',desc:'Press sparks into a crystal.',in:{spark:2},out:{crystal:1}},
 {id:'see',name:'Imagine',who:'Iris',desc:'Look at a crystal until it becomes an idea.',in:{crystal:1},out:{idea:1}},
 {id:'invent',name:'Invent',who:'Noct',desc:'Turn an idea and a crystal into an invention.',in:{idea:1,crystal:1},out:{invention:1,gear:3}},
 {id:'step',name:'Step',who:'Iris',desc:'A little dance charges the laboratory.',out:{charge:8}},
 {id:'breathe',name:'Whistle',who:'Noct',desc:'Cool the room by whistling.',out:{heat:-9}},
 {id:'copy',name:'Echo',who:'Iris',desc:'Make a second crystal from one and a spark.',in:{spark:1,crystal:1},out:{crystal:2}},
 {id:'ship',name:'Deliver',who:'Noct',desc:'Send the current bizarre commission.',out:{}}
];
export const JOBS=[
 {name:'The brass flower',desc:'A flower that politely applauds itself.',need:{invention:1},reward:5,archive:1},
 {name:'The snail clock',desc:'It gets slower when you are late.',need:{invention:3,crystal:2},reward:11,archive:2},
 {name:'The invisible piano',desc:'It only plays when nobody is listening.',need:{invention:5,idea:3},reward:17,archive:0},
 {name:'The remembering umbrella',desc:'Never forgets the weather in another century.',need:{invention:9,crystal:4,idea:2},reward:26,archive:3},
 {name:'The impossible door',desc:'Opens into a room that is not there.',need:{invention:16,crystal:6,idea:5},reward:50,archive:2}
];
export const ARCHIVE=[
 ['A neuron','Santiago Ramón y Cajal, public domain','https://commons.wikimedia.org/wiki/File:Cajal_-_a_purkinje_neuron_from_the_human_cerebellum.jpg'],
 ['Maidenhair fern','Otto Wilhelm Thomé, 1885, public domain','https://commons.wikimedia.org/wiki/File:Illustration_Adiantum_capillus-veneris0.jpg'],
 ['Nautilus shell','CC0','https://commons.wikimedia.org/wiki/File:Nautilus_shell-2.jpg'],
 ['Cortical drawings','Santiago Ramón y Cajal, 1899, public domain','https://commons.wikimedia.org/wiki/File:Cajal_cortex_drawings.png']
];
export const RES={spark:'Sparks',crystal:'Crystals',idea:'Ideas',invention:'Inventions',gear:'Gears',charge:'Charge',heat:'Heat'};
export const RULES={balanced:{name:'Balanced',speed:1,heat:.9,detail:'Preserve a crystal for Invent.'},surge:{name:'Overdrive',speed:1.7,heat:1.65,detail:'Faster machines. Wild heat spikes.'},quiet:{name:'Sleepwalk',speed:.85,heat:.25,detail:'Slow and cool, ideal for idle.'},dream:{name:'Dream flood',speed:1.25,heat:1.1,detail:'Prioritize ideas; risk crystal starvation.'}};
export function rule(s,id){if(!s.delivered||!RULES[id])return false;s.rule=id;s.log.unshift('Factory rule: '+RULES[id].name);return true}
export const CAP={spark:40,crystal:30,idea:25,invention:100,gear:99999,charge:40,heat:100};
const lookup=id=>SYSTEMS.find(x=>x.id===id);
export function initial(){return {version:3,r:{spark:2,crystal:0,idea:0,invention:0,gear:0,charge:24,heat:0},auto:{},level:{},rule:'balanced',job:0,delivered:0,age:0,legacy:0,acc:{},log:['The laboratory is open. Your first commission is a brass flower.'],last:Date.now()}}
export function available(s,id,automatic=false){let x=lookup(id);if(!x)return {ok:false,why:'Unknown'};if(id==='ship'){let j=JOBS[s.job%JOBS.length];return Object.entries(j.need).every(([r,n])=>s.r[r]>=n)?{ok:true}:{ok:false,why:'Finish the commission'}}
 if(id==='copy'&&!s.delivered)return {ok:false,why:'Deliver the brass flower first'};
 if(id==='breathe'&&s.r.heat<=0)return {ok:false,why:'Already cool'};
 if(id==='step'&&s.r.charge>=CAP.charge)return {ok:false,why:'Fully charged'};
 for(const [r,n] of Object.entries(x.in||{}))if(s.r[r]<n)return {ok:false,why:'Need '+n+' '+RES[r].toLowerCase()};
 if(automatic&&id==='see'&&s.auto.invent&&s.rule!=='dream'&&s.r.idea>=1&&s.r.crystal<=1)return {ok:false,why:'Reserve crystal for Invent'};
 if(automatic&&!['step','breathe'].includes(id)){if(s.r.heat>=85)return {ok:false,why:'Overheated'};if(s.r.charge<1)return {ok:false,why:'No charge'}}
 let lvl=s.level[id]||1;
 for(const [r,n]of Object.entries(x.out)){let input=x.in?.[r]||0;if(n>0&&s.r[r]-input>=CAP[r])return {ok:false,why:'Buffer full'}}
 return {ok:true}}
export function operate(s,id,automatic=false){let x=lookup(id);const a=available(s,id,automatic);if(!a.ok)return a;
 if(id==='ship'){let j=JOBS[s.job%JOBS.length];for(const [r,n]of Object.entries(j.need))s.r[r]-=n;s.r.gear+=j.reward;s.delivered++;s.job++;s.log.unshift('Delivered '+j.name+' · +'+j.reward+' gears');return {ok:true,outputs:{gear:j.reward},message:j.desc}}
 if(automatic&&!['step','breathe'].includes(id)){s.r.charge-=1;s.r.heat=Math.min(100,s.r.heat+(RULES[s.rule]||RULES.balanced).heat)}
 for(const [r,n]of Object.entries(x.in||{}))s.r[r]-=n;
 let out={};for(const [r,n]of Object.entries(x.out||{})){let q=n*(r==='gear'||id==='copy'?1:(s.level[id]||1));if(r==='heat'&&n<0)q=n*(s.level[id]||1);if(r==='gear')q=n+Math.floor(s.legacy*.5);s.r[r]=Math.max(0,Math.min(CAP[r],s.r[r]+q));out[r]=q}
 return {ok:true,outputs:out}}
export function teachCost(s,id){return id==='ship'?7:id==='copy'?4:id==='step'||id==='breathe'?3:1}
export function teach(s,id){if(s.auto[id]||s.r.gear<teachCost(s,id)||!lookup(id)||id==='copy'&&!s.delivered)return false;s.r.gear-=teachCost(s,id);s.auto[id]=true;s.acc[id]=0;s.log.unshift(lookup(id).name+' learned to do it automatically.');return true}
export function upgradeCost(s,id){return 4*Math.pow(2,(s.level[id]||1)-1)}
export function upgrade(s,id){let c=upgradeCost(s,id);if(s.r.gear<c||!lookup(id)||id==='ship'||id==='copy')return false;s.r.gear-=c;s.level[id]=(s.level[id]||1)+1;return true}
export function toggle(s,id){if(!(id in s.auto))return false;s.auto[id]=!s.auto[id];return true}
export const PERIOD={catch:1.5,press:2,see:3,invent:4,step:5,breathe:5,copy:4,ship:6};
export function advance(s,seconds,events=[]){let t=Math.min(43200,Math.max(0,seconds));while(t>0){let d=Math.min(1,t);s.r.charge=Math.min(CAP.charge,s.r.charge+d*.4);s.r.heat=Math.max(0,s.r.heat-d*.22);
 for(const id of ['step','breathe','catch','press','copy','see','invent','ship']){if(!s.auto[id])continue;s.acc[id]=(s.acc[id]||0)+d;let period=PERIOD[id]/(RULES[s.rule]||RULES.balanced).speed;while(s.acc[id]>=period){s.acc[id]-=period;const e=operate(s,id,true);if(e.ok&&events.length<8)events.push({id,...e})}}
 s.age+=d;t-=d}
 return s}
export function objective(s){if(!s.r.crystal&&!s.r.idea&&!s.r.invention&&!s.delivered)return {id:'press',label:'Tap Noct’s palm · press 2 sparks into a crystal.'}
 if(!s.r.idea&&!s.r.invention&&!s.delivered)return {id:'see',label:'Tap Iris’s eye · turn that crystal into an idea.'}
 if(s.r.idea&&!s.r.crystal&&!s.r.invention&&!s.delivered)return {id:s.r.spark>=2?'press':'catch',label:s.r.spark>=2?'Press another crystal.':'Catch more sparks.'}
 if(s.r.idea&&s.r.crystal&&!s.r.invention&&!s.delivered)return {id:'invent',label:'Tap Noct’s head · build your first invention.'}
 if(s.r.invention&&!s.delivered)return {id:'ship',label:'Deliver the brass flower and earn five gears.'}
 if(s.delivered&&!s.auto.catch&&!s.auto.press&&!s.auto.see&&!s.auto.invent)return {id:'catch',label:'Teach Catch and the other machines to work without you.'}
 return {id:null,label:'Keep the factory flowing. Complete '+JOBS[s.job%JOBS.length].name+'.'}}
