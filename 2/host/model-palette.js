// Architectural drawing palette. Only the displayed material is converted.
// Source model properties, identity, and explicit status colours remain intact.
export function neutralHex(value,amount=.86){
 const s=typeof value==='number'?'#'+value.toString(16).padStart(6,'0'):value;
 if(!/^#[\da-f]{6}$/i.test(s||''))return value;
 const n=parseInt(s.slice(1),16),rgb=[n>>16,(n>>8)&255,n&255],g=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
 return '#'+rgb.map(v=>Math.round(v+(g-v)*amount).toString(16).padStart(2,'0')).join('');
}
