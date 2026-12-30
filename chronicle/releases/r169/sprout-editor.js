// Presentation-only lexer. The compiler worker remains authoritative for syntax.
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const control=new Set(['if','match','any','and','or','not','true','false','nil','null','self','each','collect','while','repeat','when','unless','floor','ceil','min','max']);
export function lexSprout(source){
 const text=String(source),parts=[],rx=/--[^\n]*|"(?:\\[\s\S]|[^"\\])*"?|'(?:\\[\s\S]|[^'\\])*'?|#[\w-]+|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|[A-Za-z_][\w-]*|[()[\]{},|:!~?]|[+*\/%=<>-]+|[^\S\n]+|\n|./gu;
 for(const m of text.matchAll(rx)){
  const t=m[0];let kind='';
  if(t.startsWith('--'))kind='comment';
  else if(t[0]==='"'||t[0]==="'")kind='string';
  else if(t.startsWith('#')&&t.length>1)kind='meta';
  else if(/^\d/.test(t))kind='number';
  else if(/^[A-Za-z_]/.test(t)){kind=/^[ \t]*:/.test(text.slice(m.index+t.length))?'binding':control.has(t)?'control':'word'}
  else if(/^[()[\]{},|]$/.test(t))kind='punct';
  else if(/^[!:~?+*\/%=<>-]+$/.test(t))kind='operator';
  parts.push({text:t,kind});
 }
 return parts
}
export function highlightedLines(source){
 const lines=[''];
 for(const token of lexSprout(source)){const pieces=token.text.split('\n');pieces.forEach((part,i)=>{if(i)lines.push('');const escaped=escapeHTML(part);if(part)lines[lines.length-1]+=token.kind?'<span class="sp-'+token.kind+'">'+escaped+'</span>':escaped})}
 return lines
}
export function ruleIndex(source){
 const rules=[];for(const m of String(source).matchAll(/^([A-Za-z_][\w-]*)\s*:\s*\[/gm))rules.push({name:m[1],offset:m.index,line:String(source).slice(0,m.index).split('\n').length});
 return rules
}
export function findNext(source,query,from=0){
 const text=String(source),want=String(query);if(!want)return null;
 let i=text.toLowerCase().indexOf(want.toLowerCase(),Math.max(0,from));if(i<0)i=text.toLowerCase().indexOf(want.toLowerCase());return i<0?null:{start:i,end:i+want.length}
}
export function draftKey(active){let h=2166136261;for(const c of String(active))h=Math.imul(h^c.charCodeAt(0),16777619);return 'chrono-studio-v2-'+(h>>>0).toString(16)}
export function editorInsertion(value,start,end,kind){
 const text=String(value),indent=text.slice(text.lastIndexOf('\n',Math.max(0,start-1))+1,start).match(/^\s*/)?.[0]||'';
 let insert,selection;
 if(kind==='indent')insert='  ';
 else if(kind==='cell'){const selected=text.slice(start,end);insert='['+selected+']';selection=start+1+selected.length}
 else if(kind==='newline')insert='\n'+indent+(text.slice(0,start).trimEnd().endsWith('|')||text.slice(0,start).trimEnd().endsWith('[')?'  ':'');
 else insert=String(kind);
 return {text:insert,caret:selection??start+insert.length}
}
