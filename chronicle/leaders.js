// Historically inspired roster. The abilities and unit variants are game fiction,
// with the historical inspiration sourced from public museum and government exhibits.
export const LEADERS=Object.freeze({
 hatshepsut:{name:'Hatshepsut',civilization:'Egypt',capital:'Thebes',years:'c.1479–1458 BCE',focus:'wonders',trait:'Monuments and trade',ability:'+1 production per city; +1 gold per treaty per city',bio:'Opened long-distance trading expeditions and commissioned monumental architecture.',unit:{base:'builder',name:'Royal architect',desc:'+1 movement',mp:1},source:'https://www.metmuseum.org/exhibitions/listings/2006/hatshepsut'},
 ashoka:{name:'Ashoka',civilization:'Maurya',capital:'Pataliputra',years:'3rd century BCE',focus:'growth',trait:'Pillar edicts',ability:'+1 science per city during peace; +1 cohesion per turn',bio:'Inscribed public edicts on rock and polished stone pillars across his empire.',unit:{base:'envoy',name:'Edict messenger',desc:'+2 movement',mp:2},source:'https://www.metmuseum.org/essays/mauryan-empire-ca-323-185-b-c'},
 mansa:{name:'Mansa Musa',civilization:'Mali',capital:'Niani',years:'14th century',focus:'commerce',trait:'Caravans of gold',ability:'+2 gold per city',bio:'Led Mali during great prosperity, promoted trade and sponsored learning and religious architecture.',unit:{base:'envoy',name:'Sahel caravan',desc:'+1 movement',mp:1},source:'https://www.metmuseum.org/perspectives/visualizing-a-sahelian-past'},
 sejong:{name:'Sejong the Great',civilization:'Joseon',capital:'Hanseong',years:'1418–1450',focus:'science',trait:'Hall of Worthies',ability:'+2 science per city',bio:'Supported the scholarly development of Hangeul, the Korean writing system.',unit:{base:'archer',name:'Royal bowman',desc:'+5 attack',attack:5},source:'https://www.korea.net/K-InfoHub/SubMainDetail/view?articleId=4023&headwordCd=52&headwordGroupCd=23&pageIndex=1'},
 pachacuti:{name:'Pachacuti',civilization:'Inca',capital:'Cusco',years:'15th century',focus:'expansion',trait:'Andean engineering',ability:'+1 food per nearby hill, up to +2 per city',bio:'Transformed the Inca state and expanded an empire centred on Cusco.',unit:{base:'builder',name:'Terrace engineer',desc:'+2 movement',mp:2},source:'https://americanindian.si.edu/nk360/inka-water/pdf/SQ1-Living-Pachacutic.pdf'},
 qin:{name:'Qin Shi Huang',civilization:'Qin',capital:'Xianyang',years:'221–210 BCE',focus:'industry',trait:'Central administration',ability:'+2 production per city',bio:'Unified competing kingdoms, standardized systems of measurement and extended infrastructure.',unit:{base:'warrior',name:'Imperial guard',desc:'+7 defense',defense:7},source:'https://www.metmuseum.org/essays/qin-dynasty-221-206-b-c'},
 boudica:{name:'Boudica',civilization:'Iceni',capital:'Venta',years:'1st century CE',focus:'military',trait:'Resolve of the Iceni',ability:'+4 attack on friendly territory',bio:'Led an uprising against Roman rule in Britain.',unit:{base:'warrior',name:'Iceni champion',desc:'+4 attack and +1 movement',attack:4,mp:1},source:'https://www.britishmuseum.org/sites/default/files/2019-11/british_museum_roman_britain.pdf'},
 cyrus:{name:'Cyrus the Great',civilization:'Persia',capital:'Pasargadae',years:'6th century BCE',focus:'commerce',trait:'King of many peoples',ability:'+1 gold in cities of population 3+; +1 science per treaty per city',bio:'Established the Achaemenid Persian Empire and incorporated diverse territories.',unit:{base:'cavalry',name:'Persian horseman',desc:'+1 movement and +3 defense',mp:1,defense:3},source:'https://www.britishmuseum.org/sites/default/files/2023-04/Luxury_and_power_large_print_guide.pdf'}
});
export const leader=s=>LEADERS[s?.leaderId]||null
export const signature=(s,type)=>leader(s)?.unit.base===type?s.leaderId:null
export const unitVariant=u=>LEADERS[u?.variant]?.unit||null
export const projectTitle=(s,type,fallback)=>signature(s,type)?leader(s).unit.name:fallback
export function leaderYields(s,map,c,adjacent){const treaties=s.rivals.filter(r=>r.treaty).length,v=[0,0,0,0];switch(s.leaderId){
 case 'hatshepsut':v[1]=1;v[2]=treaties;break;
 case 'ashoka':v[3]=s.rivals.some(r=>r.war)?0:1;break;
 case 'mansa':v[2]=2;break;
 case 'sejong':v[3]=2;break;
 case 'pachacuti':v[0]=Math.min(2,adjacent(c.tile).filter(k=>map[k].terrain==='hill').length);break;
 case 'qin':v[1]=2;break;
 case 'cyrus':v[2]=c.pop>=3?1:0;v[3]=treaties;break;
 }return v}
