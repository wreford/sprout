// Scenario mathematics only. USD, before tax. Quoted products are not full-suite equivalents.
export const costSources={
 oracle:['Oracle US public-sector historical list, March 2025','https://www.oracle.com/at/a/ocom/docs/corporate/pricing/us-public-sector-3904395.pdf'],
 ibm:['IBM Maximo SaaS pricing / capacity','https://www.ibm.com/products/maximo/pricing'],
 ineight:['InEight pricing model','https://ineight.com/pricing/'],
 autodesk:['Autodesk Forma Build US annual pricing','https://www.autodesk.com/products/forma-build/buy'],
 bentley:['Bentley SYNCHRO 4D listed subscription','https://www.bentley.com/en/products/synchro-4d/'],
 procore:['Procore annual construction volume pricing','https://www.procore.com/en-ca/pricing'],
 hexagon:['Hexagon Smart Cloud offering','https://hexagon.com/company/divisions/asset-lifecycle-intelligence/technology-compliance-standards/smart-cloud-policies'],
 esri:['ArcGIS Online annual user types / credits','https://www.esri.com/en-us/arcgis/products/arcgis-online/buy']
};
const N=(x,min=0,max=1e12)=>Number.isFinite(+x)&&+x>=min&&+x<=max?+x:null;
export const defaults={specialists:20,seatLow:800,seatHigh:3600,acvPerPerson:1000000,acvLow:.05,acvHigh:.2,ops100Low:345000,ops100High:720000,ops1000Low:720000,ops1000High:1580000};
export function costs(n,input=defaults){
 if(!Number.isSafeInteger(n)||n<=0)return [];
 const p=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,N(input[k]??v)]));
 if(Object.values(p).some(x=>x===null)||p.specialists>100||p.seatLow>p.seatHigh||p.acvLow>p.acvHigh||p.acvHigh>100||p.ops100Low>p.ops100High||p.ops1000Low>p.ops1000High)return [];
 const specialists=Math.ceil(n*p.specialists/100);
 const result=(key,title,low,high,basis,confidence)=>({key,title,low,high,basis,confidence});
 return [
 result('task','TaskIAP browser demo',0,0,'No current public per-user licence fee. Each person has separate browser storage; not a team production system.','Current demo'),
 result('task','TaskIAP hypothetical operating budget',n===100?p.ops100Low:p.ops1000Low,n===100?p.ops100High:p.ops1000High,'Editable recurring staffing/hosting allowance after implementation; excludes building the missing enterprise platform.','Planning assumption'),
 result('oracle','Oracle Primavera + Unifier + Aconex',n*58*12+specialists*(120+180)*12,n*(58+120+180)*12,'Historical US list: Aconex $58/month for everyone; Schedule $120 + Unifier $180/month for specialists (low) or all users (high). Excludes other modules.','Historical list scenario'),
 result('ibm','IBM Maximo (maintenance benchmark)',Math.ceil(n/25)*40000,Math.ceil(n/25)*40000,'Uses rounded $40k entry maintenance package benchmark for each 25 users. Linear extrapolation, NOT a quote; actual AppPoints, hosting and DOORS cost differ.','Published entry benchmark'),
 result('ineight','InEight (negotiated)',n*p.seatLow,n*p.seatHigh,'Generic editable annual per-person budget allowance; actual quote depends on products, users and contract structure.','Budget allowance; no list rate'),
 result('autodesk','Autodesk Forma Build',800*n,1400*n,'US annual named-seat Essentials vs Build; other design, coordination, estimating modules and unlimited-user terms excluded.','Published named-seat scenario'),
 result('bentley','Bentley SYNCHRO 4D',4980*specialists,4980*n,'US listed 12-month SYNCHRO price × specialist seats (low) or all named seats (high); ProjectWise and other modules excluded.','Published specialist scenario'),
 result('procore','Procore (construction volume)',n*p.acvPerPerson*p.acvLow/100,n*p.acvPerPerson*p.acvHigh/100,'Illustrative annual construction value × editable hypothetical fee %. Same construction value does not grow merely because more users are invited. No actual Procore percentage claimed.','Budget allowance; no list rate'),
 result('hexagon','Hexagon (negotiated)',n*p.seatLow,n*p.seatHigh,'Same generic per-person budget allowance for an enterprise quote; actual Smart product bundle and operational scope vary.','Budget allowance; no list rate'),
 result('esri','Esri ArcGIS (user types + credits)',n*p.seatLow,n*p.seatHigh,'Generic editable licence allowance only. Actual Viewer/Creator/Mobile Worker/Professional mix, enterprise agreements, credits and storage differ.','Budget allowance; no list rate')
 ];
}
export const llmModels=[
 ['Local browser model',0,0,'https://developer.chrome.com/docs/ai/prompt-api','No hosted token charge; supported device, electricity/device cost and quality limits apply.'],
 ['OpenAI GPT-6 Luna',.10,.50,'https://developers.openai.com/api/docs/pricing','Standard short-context text'],
 ['Claude Haiku 5.5',.10,.50,'https://platform.claude.com/docs/en/about-claude/pricing','Prompts at most 100k tokens'],
 ['Google Gemini 3.5 Flash-Lite',.30,2.50,'https://ai.google.dev/gemini-api/docs/pricing','Paid standard text, output includes thinking'],
 ['OpenAI GPT-6.2 Sol',2,10,'https://developers.openai.com/api/docs/pricing','Standard short-context text'],
 ['Claude Sonnet 5.5',2,10,'https://platform.claude.com/docs/en/about-claude/pricing','Standard uncached text'],
 ['OpenAI GPT-6.3 Astra',8,40,'https://developers.openai.com/api/docs/pricing','Standard short-context text'],
 ['Claude Fable 5.2',8,40,'https://platform.claude.com/docs/en/about-claude/pricing','Standard uncached text']
];
export function llmCosts(n,{days=220,requests=10,input=2000,output=500,active=100}={}){
 if(![n,days,requests,input,output,active].every(x=>Number.isFinite(x)&&x>=0)||days>366||active>100||input>100000||output>100000)return [];
 const calls=n*days*requests*active/100, price=(a,b)=>calls*(input*a+output*b)/1e6;
 return [...llmModels.map(([name,a,b,source,note])=>({name,a,b,source,note,calls,cost:price(a,b)})),{name:'Mixed local and hosted model example',a:null,b:null,source:null,note:'70% local, 25% Luna, 4% Sol, 1% Astra; illustrative routing, not operational',calls,cost:.25*price(.1,.5)+.04*price(2,10)+.01*price(8,40)}]
}
