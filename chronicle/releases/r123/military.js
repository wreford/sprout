// Fictional strategy statistics. The same roster drives the map, CPU, production
// menus, and combat. These are abstract play values, not real-world specifications.
export const ARMS=Object.freeze({
 spearman:{name:'Spearman',marker:'SP',cost:22,req:'bronze',attack:35,defense:34,range:1,mp:2,role:'melee',desc:'Frontline defender · +14 attack against mounted units'},
 swordsman:{name:'Swordsman',marker:'SW',cost:30,req:'iron',attack:42,defense:32,range:1,mp:2,role:'melee',desc:'Heavy infantry · +8 attack against spearmen'},
 crossbow:{name:'Crossbowman',marker:'CB',cost:35,req:'machinery',attack:45,defense:20,range:2,mp:2,role:'ranged',desc:'Ranged infantry · +6 attack against armored units'},
 knight:{name:'Knight',marker:'KN',cost:46,req:'chivalry',attack:50,defense:36,range:1,mp:3,role:'mounted',desc:'Heavy cavalry · +10 attack against ranged infantry'},
 trebuchet:{name:'Trebuchet',marker:'TR',cost:45,req:'siegecraft',attack:40,defense:12,range:2,mp:2,role:'siege',desc:'Siege support · +22 attack against cities · cannot capture'},
 musketeer:{name:'Musketeer',marker:'MU',cost:48,req:'gunpowder',attack:53,defense:33,range:1,mp:2,role:'melee',desc:'Powerful line infantry · +6 attack against armored units'},
 cannon:{name:'Field Cannon',marker:'CA',cost:62,req:'ballistics',attack:53,defense:16,range:3,mp:2,role:'siege',desc:'Three-hex siege support · +25 against cities · cannot capture'},
 rifleman:{name:'Rifle Infantry',marker:'RI',cost:68,req:'rifling',attack:64,defense:40,range:1,mp:2,role:'melee',desc:'Strong late-era infantry · +8 attack against musketeers'}
})
export const ARM_KEYS=Object.keys(ARMS);
export const ARM_PROJECTS=Object.fromEntries(ARM_KEYS.map(k=>{const {name,cost,req,desc,marker}=ARMS[k];return [k,{name,cost,req,desc,icon:marker,type:'unit'}]}));
export const ARM_MARKERS=Object.fromEntries(ARM_KEYS.map(k=>[k,[ARMS[k].marker,ARMS[k].name,ARMS[k].desc]]));
export const ARM_TECHS=[
 {id:'bronze',era:'foundations',name:'Bronze Working',desc:'Unlock defensive spearmen',tier:1,req:'masonry'},
 {id:'iron',era:'classical',name:'Iron Working',desc:'Unlock heavy swordsmen',tier:2,req:'bronze'},
 {id:'machinery',era:'classical',name:'Mechanical Engineering',desc:'Unlock crossbowmen and advanced siege craft',tier:3,req:'metallurgy'},
 {id:'chivalry',era:'renaissance',name:'Chivalry',desc:'Unlock armored knights',tier:3,req:'iron'},
 {id:'siegecraft',era:'renaissance',name:'Siegecraft',desc:'Unlock trebuchets',tier:3,req:'machinery'},
 {id:'gunpowder',era:'renaissance',name:'Gunpowder',desc:'Unlock musketeers',tier:4,req:'machinery'},
 {id:'ballistics',era:'industrial',name:'Ballistics',desc:'Unlock field cannons',tier:4,req:'gunpowder'},
 {id:'rifling',era:'industrial',name:'Rifling',desc:'Unlock rifle infantry',tier:5,req:'ballistics'}
]

// Reference for standalone previews without an engine; differential tests keep
// it aligned with the editable Sprout rule.
export function tacticalReference(attacker,target,city=false){
 const match={cavalry:{archer:10},spearman:{cavalry:14,knight:14},swordsman:{spearman:8},crossbow:{swordsman:6,knight:6},knight:{archer:10,crossbow:10},musketeer:{swordsman:6,knight:6},rifleman:{musketeer:8}};
 return city?({trebuchet:22,cannon:25}[attacker]||0):(match[attacker]?.[target]||0)
}

export const UPGRADES=Object.freeze({warrior:'spearman',spearman:'swordsman',swordsman:'musketeer',archer:'crossbow',cavalry:'knight',trebuchet:'cannon',musketeer:'rifleman'})
