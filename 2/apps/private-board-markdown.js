// Small safe subset of Markdown. No HTML parsing, remote images or unsafe URL
// schemes. Every character from a user is inserted through text nodes.
export function safeLinkURL(value){
 try{const u=new URL(value);return ['https:','http:','mailto:'].includes(u.protocol)?u.href:null}catch{return null}
}
const inlineRE=/(`[^`\n]+`|\[[^\]\n]+\]\((?:[^()\s]+)\)|\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|\*[^*\n]+\*|_[^_\n]+_)/g;
function make(doc,tag,text){const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;return n}
function inline(doc,root,text){
 let last=0;for(const m of text.matchAll(inlineRE)){root.append(doc.createTextNode(text.slice(last,m.index)));const token=m[0],link=/^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);let node;
 if(link){const href=safeLinkURL(link[2]);if(href){node=make(doc,'a',link[1]);node.href=href;node.target='_blank';node.rel='noopener noreferrer'}else node=doc.createTextNode(token)}
 else if(token[0]==='`')node=make(doc,'code',token.slice(1,-1));
 else if(token.startsWith('**')||token.startsWith('__'))node=make(doc,'strong',token.slice(2,-2));
 else if(token.startsWith('~~'))node=make(doc,'del',token.slice(2,-2));
 else node=make(doc,'em',token.slice(1,-1));
 root.append(node);last=m.index+token.length}
 root.append(doc.createTextNode(text.slice(last)))
}
export function renderMarkdown(doc,text){
 const root=doc.createDocumentFragment(),lines=String(text??'').split(/\r?\n/);let group=null,type='',code=null;
 for(const line of lines){
  if(/^\s*```/.test(line)){if(code){root.append(code);code=null}else{code=make(doc,'pre');group=null;type=''}continue}
  if(code){code.textContent+=(code.textContent?'\n':'')+line;continue}
  if(!line.trim()){group=null;type='';continue}
  const heading=/^(#{1,4})\s+(.+)$/.exec(line),bullet=/^\s*([-+*]|\d+[.)])\s+(.+)$/.exec(line),quote=/^\s*>\s?(.*)$/.exec(line);
  if(heading){group=null;type='';const h=make(doc,'h'+Math.min(heading[1].length+2,6));inline(doc,h,heading[2]);root.append(h)}
  else if(bullet){const kind=/^\d/.test(bullet[1])?'ol':'ul';if(type!==kind){group=make(doc,kind);root.append(group);type=kind}const li=make(doc,'li');inline(doc,li,bullet[2]);group.append(li)}
  else if(quote){group=null;type='';const q=make(doc,'blockquote');inline(doc,q,quote[1]);root.append(q)}
  else{if(type!=='p'){group=make(doc,'p');root.append(group);type='p'}else group.append(make(doc,'br'));inline(doc,group,line)}
 }
 if(code)root.append(code);return root
}
