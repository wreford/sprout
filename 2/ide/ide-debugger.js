// Scoped keyboard navigation for the native preview timeline. The range
// input already provides its own Arrow/Home/End behaviour and change events.
export function debuggerKeys(app=document.querySelector('#app')) {
 app.addEventListener('keydown',e=>{
  const trace=e.target.closest?.('.events.trace');
  if(!trace||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.matches('input,textarea,select'))return;
  const target={ArrowLeft:'.trace-back',ArrowRight:'.trace-next',Home:'.trace-first',End:'.trace-latest'}[e.key];
  if(!target)return;e.preventDefault();trace.querySelector(target)?.click();
 });
}
