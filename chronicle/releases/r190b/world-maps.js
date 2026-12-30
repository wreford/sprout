// Large and Grand worlds. Everything comes from the seed and the campaign's own
// saved world record, so a saved game always rebuilds exactly the same map.
// Compact keeps its original generator in game-model.js and never comes here.
import {geometryFor,worldSize} from './world-geometry.js?v=92-culture';
import {rnd,freeze,REGIONS} from './game-model.js?v=99-harvest';
export const GENERATOR=1;
// The land each historical people starts on: an inspiration, not a real atlas.
export const HOMELANDS=Object.freeze({hatshepsut:'nile',ashoka:'indus',mansa:'sahel',sejong:'great-lakes',pachacuti:'andes',qin:'yellow-river',boudica:'baltic',cyrus:'mesopotamia',wu:'mekong',suleiman:'anatolia',nzinga:'rift',kamehameha:'aegean',tokugawa:'great-lakes',saladin:'anatolia',ahuizotl:'great-lakes',eleanor:'baltic',jayavarman:'mekong',sixsky:'peten',askia:'sahel',jadwiga:'vistula',amanirenas:'nile'});
const SPACING={large:7,grand:9,huge:14},TRIES=16;
const regionOf=key=>REGIONS.find(r=>r.key===key)||REGIONS[0];
const roll=(seed,i,salt)=>rnd((Math.imul(seed^Math.imul(salt,0x9e3779b1),0x27d4eb2f)+Math.imul(i+1,0x165667b1))|0);
// Smooth seeded noise over the real positions of the hexes.
function field(geo,seed,salt,scales){
 const out=new Float64Array(geo.n);
 for(const [s,[scale,weight]] of scales.entries()){
  const cols=Math.ceil((geo.w+1)/scale)+2,corner=(x,y)=>roll(seed,y*cols+x,salt*16+s);
  for(let i=0;i<geo.n;i++){
   const y=Math.floor(i/geo.w),px=(i%geo.w+(y&1)*.5)/scale,py=y*.866/scale,x0=Math.floor(px),y0=Math.floor(py);
   const fx=px-x0,fy=py-y0,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
   const a=corner(x0,y0),b=corner(x0+1,y0),c=corner(x0,y0+1),d=corner(x0+1,y0+1);
   out[i]+=weight*((a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v)
  }
 }
 return out
}
const ranked=(tiles,value)=>[...tiles].sort((a,b)=>value[a]-value[b]||a-b);
function landform(geo,seed,region,attempt){
 const {w,h,n}=geo,all=Array.from({length:n},(_,i)=>i),height=field(geo,seed,attempt*8+1,[[9,.55],[4.6,.3],[2.4,.15]]);
 const edge=i=>{const y=Math.floor(i/w),x=i%w;return Math.min(x,w-1-x,y,h-1-y)};
 for(let i=0;i<n;i++){const d=edge(i);height[i]=d===0?-9:height[i]-(d<3?(3-d)*.1:0)}
 const sea=Math.round(n*(.25+.12*region.coast-attempt*.005)),order=ranked(all,height),water=new Uint8Array(n);
 for(let i=0;i<sea;i++)water[order[i]]=1;for(const i of all)if(edge(i)===0)water[i]=1;
 // Mountains follow ridgelines, with gaps, so ranges shape travel.
 const ridge=field(geo,seed,attempt*8+2,[[8,.7],[3.5,.3]]),land=all.filter(i=>!water[i]);
 for(const i of land)ridge[i]=Math.abs(ridge[i]-.5)+roll(seed,i,attempt*8+3)*.035;
 const mountain=new Uint8Array(n);for(const i of ranked(land,ridge).slice(0,Math.round(land.length*(.035+region.w[5]*.35))))mountain[i]=1;
 // The mainland: every civilization starts where others can be reached on foot.
 const open=i=>!water[i]&&!mountain[i],seen=new Uint8Array(n);let mainland=[];
 for(const i of land)if(open(i)&&!seen[i]){const part=[i];seen[i]=1;for(let k=0;k<part.length;k++)for(const q of geo.adjacent(part[k]))if(!seen[q]&&open(q)){seen[q]=1;part.push(q)}if(part.length>mainland.length)mainland=part}
 return {water,mountain,land,mainland:mainland.sort((a,b)=>a-b),edge}
}
// Evenly spread starting places. Fewer rivals leave the far ones as wilderness.
function cradles(geo,seed,form,count){
 const main=new Set(form.mainland),room=form.mainland.filter(k=>form.edge(k)>=3&&geo.around(k,3).filter(q=>main.has(q)).length>=25);
 if(room.length<count)return null;
 const picks=[room[Math.floor(roll(seed,7,901)*room.length)]],near=room.map(k=>geo.distance(k,picks[0]));
 while(picks.length<count){
  let best=0;for(let i=1;i<room.length;i++)if(near[i]>near[best])best=i;
  picks.push(room[best]);for(let i=0;i<room.length;i++)near[i]=Math.min(near[i],geo.distance(room[i],room[best]))
 }
 for(let pass=0;pass<4;pass++)for(let j=0;j<picks.length;j++){
  const gap=k=>{let d=Infinity;for(let i=0;i<picks.length;i++)if(i!==j)d=Math.min(d,geo.distance(k,picks[i]));return d};
  let best=picks[j],value=gap(best);for(const k of room){const v=gap(k);if(v>value){best=k;value=v}}picks[j]=best
 }
 const spacing=Math.min(...picks.map((k,j)=>Math.min(...picks.filter((_,i)=>i!==j).map(q=>geo.distance(k,q)))));
 return {picks,spacing}
}
// Work out a new world once, then save only this small record with the campaign.
export function planWorld(size,seed,regionKey,leaders){
 const spec=worldSize(size),geo=geometryFor(spec.w,spec.h),region=regionOf(regionKey);let best=null;
 for(let attempt=0;attempt<TRIES;attempt++){
  const form=landform(geo,seed,region,attempt),share=form.mainland.length/form.land.length,set=cradles(geo,seed,form,spec.maxRivals+1);if(!set)continue;
  const good=share>=.68&&set.spacing>=SPACING[spec.id],value=set.spacing*10+share;
  if(!best||good||value>best.value)best={attempt,value,picks:set.picks};if(good)break
 }
 if(!best)throw Error('No room for this world. Try another seed.');
 const home=best.picks[Math.floor(roll(seed,11,902)*best.picks.length)];
 const others=best.picks.filter(k=>k!==home).sort((a,b)=>geo.distance(home,a)-geo.distance(home,b)||a-b).slice(0,leaders.length);
 return {size:spec.id,w:spec.w,h:spec.h,generator:GENERATOR,land:best.attempt,starts:[home,...others],regions:[region.key,...leaders.map(k=>HOMELANDS[k]||region.key)]}
}
const built=new Map();
export function buildWorld(seed,world){
 const key=JSON.stringify([seed,world]);let map=built.get(key);
 if(map){built.delete(key);built.set(key,map);return map}
 if(world.generator!==GENERATOR)throw Error('This world needs a newer version of the game.');
 map=generate(seed,world);built.set(key,map);if(built.size>4)built.delete(built.keys().next().value);return map
}
const NAMES=['grass','forest','hill','desert','tundra'];
function generate(seed,world){
 const geo=geometryFor(world.w,world.h),{n,h,w}=geo,form=landform(geo,seed,regionOf(world.regions[0]),world.land),{water,mountain,land}=form,starts=world.starts;
 const main=new Set(form.mainland),drift=field(geo,seed,31,[[5,1]]),mood=field(geo,seed,32,[[4.2,.62],[1.9,.38]]);
 for(const i of land)mood[i]=mood[i]*.72+roll(seed,i,33)*.28;
 const level=new Float64Array(n);for(const [rank,i] of ranked(land,mood).entries())level[i]=(rank+.5)/land.length;
 const tiles=Array.from({length:n},(_,i)=>{
  if(water[i])return {i,terrain:'water',resource:roll(seed,i,34)>.74?'fish':'',site:false};
  if(mountain[i])return {i,terrain:'mountain',resource:'',site:false};
  let nearest=0,far=Infinity;for(let j=0;j<starts.length;j++){const d=geo.distance(i,starts[j])+drift[i]*7+roll(seed,j,35)*.01;if(d<far){far=d;nearest=j}}
  const weights=regionOf(world.regions[nearest]).w,total=weights.slice(0,5).reduce((a,b)=>a+b),cold=Math.min(Math.floor(i/w),h-1-Math.floor(i/w))<h*.12;
  let a=level[i]*total,terrain='grass';for(let k=0;k<5;k++){a-=weights[k];if(a<0){terrain=NAMES[k];break}}
  if(cold&&terrain==='desert')terrain='tundra';else if(!cold&&terrain==='tundra')terrain='forest';
  if(terrain!=='hill'&&geo.adjacent(i).some(k=>mountain[k])&&roll(seed,i,36)<.4)terrain='hill';
  const b=roll(seed,i,34),resource=terrain==='grass'&&b>.66?'grain':terrain==='hill'&&b>.59?'ore':terrain==='desert'&&b>.8?'gems':'';
  return {i,terrain,resource,site:main.has(i)&&roll(seed,i,37)>.955&&starts.every(k=>geo.distance(i,k)>2)}
 });
 // Every capital opens on comparable land: food at once, wood, hills and ore nearby.
 for(const start of starts){
  const order=(a,b)=>roll(seed,a,38)-roll(seed,b,38)||a-b,ring=r=>geo.around(start,r).filter(k=>geo.distance(k,start)===r).sort(order),set=(k,terrain,resource='')=>{tiles[k].terrain=terrain;tiles[k].resource=resource;tiles[k].site=false};
  set(start,'grass','grain');for(const [j,k] of ring(1).entries())set(k,j<4?'grass':'forest',j===0?'grain':'');
  const outer=ring(2);outer.filter(k=>tiles[k].terrain==='water').slice(4).forEach(k=>set(k,'grass'));outer.filter(k=>tiles[k].terrain==='mountain').forEach(k=>set(k,'hill'));
  const dry=outer.filter(k=>tiles[k].terrain!=='water'),hills=dry.filter(k=>tiles[k].terrain==='hill');
  for(const k of dry)if(hills.length<2&&!hills.includes(k)){set(k,'hill');hills.push(k)}
  if(!hills.some(k=>tiles[k].resource==='ore'))tiles[hills[0]].resource='ore'
 }
 return Object.freeze(tiles.map(freeze))
}
