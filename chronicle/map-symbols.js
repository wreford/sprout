import {ARM_MARKERS} from './military.js?v=60-roads-between-cities-20261228';
// Shared names, short markers and exact base resource bonuses for the map key.
export const RESOURCES=Object.freeze({
 grain:{name:'Grain',color:'#ffe6a8',benefit:'+2 food',description:'Food helps cities grow.',symbol:'<path d="M12 21V3M12 8 6 4M12 8l6-4M12 13l-6-4M12 13l6-4M12 18l-6-4M12 18l6-4"/>'},
 ore:{name:'Ore',color:'#dbe5ee',benefit:'+2 production',description:'Production builds units, buildings and megaprojects.',symbol:'<path fill="currentColor" d="m3 16-1-6 5-5 5 2 5-2 5 6-3 7H5z"/><path stroke="#655937" d="m7 5 5 8 7 5m-7-5 5-8"/>'},
 gems:{name:'Gems',color:'#e7b9ff',benefit:'+3 gold',description:'Gold funds trade and rushed production.',symbol:'<path d="M12 3 21 12 12 21 3 12Z M3 12h18M12 3v18"/>'},
 fish:{name:'Fish',color:'#a5e6f2',benefit:'+1 food',description:'Fish contribute food to worked coastal tiles.',symbol:'<ellipse cx="10" cy="12" rx="7" ry="5"/><path d="m17 12 5-5v10z"/><circle cx="6.5" cy="11" r=".8" fill="currentColor"/>'}
});
export const UNIT_MARKERS=Object.freeze({...ARM_MARKERS,traveler:['AT','Atlas Jackson','Relics and ancient gates'],warrior:['I','Infantry','Melee defense and city capture'],archer:['AR','Archer','Ranged attacks'],cavalry:['C','Cavalry','Fast mounted troops'],scout:['S','Scout','Explore hidden territory'],builder:['B','Builder','Build farms, mines and trading posts'],settler:['F','Settler','Found a city'],envoy:['E','Envoy','Negotiate trade treaties']});
