// WebKit does not consistently keyboard-pan a focused overflowing MathML span.
document.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;
  const region=document.activeElement;
  if(!region?.matches('.di-equation>.katex[tabindex]')||region.scrollWidth<=region.clientWidth)return;
  const maximum=region.scrollWidth-region.clientWidth;
  const positions={ArrowLeft:region.scrollLeft-48,ArrowRight:region.scrollLeft+48,Home:0,End:maximum};
  if(!Object.hasOwn(positions,event.key))return;
  region.scrollLeft=Math.max(0,Math.min(maximum,positions[event.key]));event.preventDefault();
});
