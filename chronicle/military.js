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
 rifleman:{name:'Rifle Infantry',marker:'RI',cost:68,req:'rifling',attack:64,defense:40,range:1,mp:2,role:'melee',desc:'Strong late-era infantry · +8 attack against musketeers'},
 slinger:{name:'Slinger',marker:'SL',cost:11,req:'slinging',attack:23,defense:12,range:2,mp:2,role:'ranged',desc:'Cheap early ranged support · +6 against unarmored scouts'},
 shieldguard:{name:'Shieldguard',marker:'SG',cost:26,req:'shieldcraft',attack:31,defense:44,range:1,mp:2,role:'melee',desc:'Strong defensive infantry · +8 against skirmishers'},
 peltast:{name:'Peltast',marker:'PE',cost:24,req:'skirmishing',attack:34,defense:19,range:2,mp:3,role:'ranged',desc:'Mobile light infantry · +8 against spear and shield formations'},
 'horse-archer':{name:'Horse Archer',marker:'HA',cost:38,req:'mounted-archery',attack:38,defense:21,range:2,mp:4,role:'mounted',desc:'Four moves and ranged attacks · +8 against archers'},
 catapult:{name:'Catapult',marker:'CT',cost:34,req:'torsion',attack:31,defense:10,range:2,mp:1,role:'siege',desc:'Slow siege support · +17 against cities · cannot capture'},
 axeman:{name:'Axeman',marker:'AX',cost:35,req:'axe-craft',attack:45,defense:27,range:1,mp:2,role:'melee',desc:'Aggressive infantry · +8 against shieldguards and spearmen'},
 pikeman:{name:'Pikeman',marker:'PI',cost:39,req:'pike-drill',attack:41,defense:40,range:1,mp:2,role:'melee',desc:'Defensive formations · +18 against mounted units'},
 longbowman:{name:'Longbowman',marker:'LB',cost:46,req:'longbows',attack:49,defense:18,range:3,mp:2,role:'ranged',desc:'Three-hex ranged support · +6 against light infantry'},
 'man-at-arms':{name:'Man-at-Arms',marker:'MA',cost:45,req:'platecraft',attack:49,defense:44,range:1,mp:2,role:'melee',desc:'Armored front line · +8 against axemen and pikemen'},
 lancer:{name:'Lancer',marker:'LA',cost:52,req:'cavalry-drill',attack:47,defense:29,range:1,mp:4,role:'mounted',desc:'Four moves · +12 against ranged formations'},
 dragoon:{name:'Dragoon',marker:'DR',cost:63,req:'mounted-infantry',attack:55,defense:30,range:2,mp:3,role:'mounted',desc:'Mobile ranged cavalry · +9 against ranged formations'},
 marksman:{name:'Marksman',marker:'MS',cost:72,req:'fieldcraft',attack:62,defense:26,range:3,mp:2,role:'ranged',desc:'Long-range late infantry · +8 against ranged formations'}

})
export const ARM_KEYS=Object.keys(ARMS).slice(0,8);
export const EXPANDED_ARM_KEYS=Object.keys(ARMS).slice(8);
export const ALL_ARM_KEYS=Object.keys(ARMS);
export const armyKeys=s=>s?.expandedArms===1?ALL_ARM_KEYS:ARM_KEYS;
export const ARM_PROJECTS=Object.fromEntries(ALL_ARM_KEYS.map(k=>{const {name,cost,req,desc,marker}=ARMS[k];return [k,{name,cost,req,desc,icon:marker,type:'unit'}]}));
export const ARM_MARKERS=Object.fromEntries(ALL_ARM_KEYS.map(k=>[k,[ARMS[k].marker,ARMS[k].name,ARMS[k].desc]]));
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
export const EXPANDED_ARM_TECHS=Object.freeze([
 {id:'slinging',era:'foundations',name:'Stonecraft',desc:'Train slingers for early ranged support',tier:1,req:'masonry'},
 {id:'shieldcraft',era:'classical',name:'Shieldcraft',desc:'Unlock defensive shieldguards',tier:2,req:'bronze'},
 {id:'skirmishing',era:'classical',name:'Skirmishing',desc:'Unlock fast peltasts',tier:2,req:'slinging',also:'bronze'},
 {id:'mounted-archery',era:'classical',name:'Mounted Archery',desc:'Unlock fast horse archers',tier:3,req:'herding',also:'skirmishing'},
 {id:'torsion',era:'classical',name:'Siege Engines',desc:'Unlock early catapults',tier:3,req:'metallurgy',also:'mathematics'},
 {id:'axe-craft',era:'classical',name:'Axecraft',desc:'Unlock aggressive axemen',tier:2,req:'iron'},
 {id:'pike-drill',era:'renaissance',name:'Pike Formations',desc:'Unlock pikemen to stop mounted troops',tier:3,req:'shieldcraft',also:'iron'},
 {id:'longbows',era:'renaissance',name:'Longbows',desc:'Unlock three-hex longbowmen',tier:4,req:'skirmishing',also:'machinery'},
 {id:'platecraft',era:'renaissance',name:'Platecraft',desc:'Unlock armored men-at-arms',tier:4,req:'axe-craft',also:'chivalry'},
 {id:'cavalry-drill',era:'renaissance',name:'Cavalry Doctrine',desc:'Unlock fast lancers',tier:4,req:'mounted-archery',also:'chivalry'},
 {id:'mounted-infantry',era:'industrial',name:'Mounted Infantry',desc:'Unlock versatile dragoons',tier:5,req:'cavalry-drill',also:'gunpowder'},
 {id:'fieldcraft',era:'modern',name:'Fieldcraft',desc:'Unlock long-range marksmen',tier:6,req:'rifling',also:'lenses'}
].map(t=>Object.freeze({...t,expandedArms:1})))
// Reference for standalone previews without an engine; differential tests keep
// it aligned with the editable Sprout rule.
export function tacticalReference(attacker,target,city=false){
 const match={cavalry:{archer:10,slinger:10,peltast:10,longbowman:10},spearman:{cavalry:14,knight:14,'horse-archer':14,lancer:14,dragoon:14},swordsman:{spearman:8},crossbow:{swordsman:6,knight:6},knight:{archer:10,crossbow:10,slinger:10,peltast:10,longbowman:10},musketeer:{swordsman:6,knight:6},rifleman:{musketeer:8},slinger:{scout:6},shieldguard:{slinger:8,peltast:8},peltast:{spearman:8,shieldguard:8,pikeman:8},'horse-archer':{archer:8,crossbow:8,longbowman:8},axeman:{shieldguard:8,spearman:8},pikeman:{cavalry:18,knight:18,'horse-archer':18,lancer:18,dragoon:18},longbowman:{slinger:6,peltast:6,axeman:6},'man-at-arms':{axeman:8,pikeman:8},lancer:{archer:12,crossbow:12,slinger:12,peltast:12,longbowman:12,marksman:12},dragoon:{archer:9,crossbow:9,longbowman:9,marksman:9},marksman:{archer:8,crossbow:8,longbowman:8,peltast:8}};
 return city?({trebuchet:22,cannon:25,catapult:17}[attacker]||0):(match[attacker]?.[target]||0)
}

export const UPGRADES=Object.freeze({warrior:'spearman',spearman:'swordsman',swordsman:'musketeer',archer:'crossbow',cavalry:'knight',trebuchet:'cannon',musketeer:'rifleman',slinger:'peltast',shieldguard:'man-at-arms',peltast:'longbowman','horse-archer':'dragoon',catapult:'trebuchet',axeman:'man-at-arms',pikeman:'rifleman',longbowman:'marksman','man-at-arms':'musketeer',lancer:'dragoon',dragoon:'marksman'})
