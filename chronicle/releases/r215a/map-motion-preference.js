// Some browsers update prefers-reduced-motion CSS but fail to dispatch an
// existing MediaQueryList's change event. One passive 1px CSS sentinel
// reconciles the shared map preference; no interval, RAF or extra map paint.
export const MAP_MOTION_QUERY='(prefers-reduced-motion: reduce)';
export function createMapMotionPreference(canvas){
 const doc=canvas?.ownerDocument,win=doc?.defaultView;
 const native=win?.matchMedia?.(MAP_MOTION_QUERY)||globalThis.matchMedia?.(MAP_MOTION_QUERY);
 if(!native)return {matches:false,addEventListener(){},removeEventListener(){}};
 if(!doc?.createElement||!canvas.insertAdjacentElement||!win.ResizeObserver||!win.getComputedStyle)return native;
 let selected=!!native.matches;
 const listeners=new Set(),sentinel=doc.createElement('span');
 sentinel.className='map-motion-sentinel';sentinel.setAttribute('aria-hidden','true');
 Object.assign(sentinel.style,{position:'absolute',left:'0',top:'0',width:'1px',height:'1px',display:'block',visibility:'hidden',pointerEvents:'none'});
 canvas.insertAdjacentElement('afterend',sentinel);
 function set(value){value=!!value;if(value===selected)return;selected=value;const event={type:'change',media:MAP_MOTION_QUERY,matches:value};for(const handler of [...listeners])handler(event)}
 native.addEventListener?.('change',event=>set(event.matches));
 const observer=new win.ResizeObserver(()=>set(win.getComputedStyle(sentinel).display==='none'));
 observer.observe(sentinel);
 // CSS is authoritative when the renderer is ready; the native flag covers
 // the instant before its first style calculation.
 return {get matches(){return selected},media:MAP_MOTION_QUERY,
  addEventListener(type,handler){if(type==='change'&&typeof handler==='function')listeners.add(handler)},
  removeEventListener(type,handler){if(type==='change')listeners.delete(handler)}
 };
}
