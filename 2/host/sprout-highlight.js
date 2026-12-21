// Reuse Sprout's existing lexer. A native textarea remains the actual editor;
// the optional pre is only its visual mirror. No new language implementation.
import {colourBlock} from './colour.js';
const words=['if','match','each','keep','fold','group','count','sort','from-pairs','with','get','records','yield','print','true','false','none','later','save','spread','times','record','sum','min','max','round','number'].map(w=>({w,of:'core',from:0}));
export function highlightSprout(ta,{enabled=true}={}){
 if(!document.querySelector('link[data-sprout-highlight]')){const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./sprout-highlight.css',import.meta.url).href;link.dataset.sproutHighlight='1';document.head.append(link)}
 const wrap=document.createElement('div'),pre=document.createElement('pre');wrap.className='sprout-highlight';pre.className='sprout-highlight-mirror';pre.setAttribute('aria-hidden','true');
 ta.parentNode.insertBefore(wrap,ta);wrap.append(pre,ta);
 let on=enabled,frame=0,current=null;
 const sync=()=>{pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft};
 function render(){
  frame=0;const active=on&&ta.value.length<=50000;
  wrap.classList.toggle('highlighting',active);
  if(!active)return;
  const style=getComputedStyle(ta),rgb=style.backgroundColor.match(/[0-9.]+/g)?.map(Number);
  wrap.dataset.codeTheme=rgb&&rgb.length>=3&&(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])<130?'dark':'light';
  for(const k of ['font','letterSpacing','lineHeight','padding','tabSize','whiteSpace','overflowWrap','wordBreak','borderWidth','borderRadius','textIndent'])pre.style[k]=style[k];
  pre.style.color=style.getPropertyValue('--fg')||style.getPropertyValue('--ink')||'inherit';
  if(current!==ta.value){current=ta.value;pre.innerHTML=colourBlock(current,words)+'\n';}
  sync();
 }
 function refresh(){if(!frame)frame=requestAnimationFrame(render)}
 const ro=new ResizeObserver(refresh);ro.observe(ta);
 ta.addEventListener('input',refresh);ta.addEventListener('scroll',sync,{passive:true});
 refresh();return {refresh,setEnabled(ok){on=ok;refresh()}};
}
