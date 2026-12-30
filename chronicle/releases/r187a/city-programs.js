// Standing projects spend the city's new production each turn. They never
// finish, bank or spend stored construction, train units, or complete buildings.
const program=(name,req,resource,icon)=>Object.freeze({name,req,resource,icon,type:'program',cost:0,desc:'Convert half of new production into '+resource+' each turn. Runs until changed.'});
export const CITY_PROGRAMS=Object.freeze({
 'program-research':program('Research program','writing','science','✦'),
 'program-commerce':program('Commerce program','currency','gold','◉'),
 'program-culture':program('Culture program','printing','culture','♫'),
});
export const programOf=key=>Object.hasOwn(CITY_PROGRAMS,key)?CITY_PROGRAMS[key]:null;
export function programAvailable(s,c,key){
 const p=programOf(key);return !!(p&&c&&!s.landing&&s.techs.includes(p.req)&&(p.resource!=='culture'||s.culture));
}
export function programOutput(engine,s,c,key,rate){
 if(!programAvailable(s,c,key))return null;
 const gross=Math.max(0,Number.isFinite(rate)?rate:0),fallback=Math.floor(gross/2);
 const value=engine?.source?.includes('production-program-yield :')?engine.runPolicy('production-program-yield',gross):fallback;
 return {resource:CITY_PROGRAMS[key].resource,amount:Math.min(Math.floor(gross),Math.max(0,Number.isFinite(value)?Math.floor(value):fallback)),gross};
}
export const programRateText=p=>p?'+'+p.amount+' '+p.resource+' / turn':'No output';
