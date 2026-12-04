import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {figureData,validateFigureSpec} from '../src/js-figure.mjs';
import {figureSVG} from '../src/figure-export.js';
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jsonSafe=value=>JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('$','\\u0024');
const cache=new Map();
const engineFiles=['src/model.mjs','src/chart-ranges.mjs','src/audience-text.mjs','src/js-figure.mjs','src/figure-export.js'];
let engine;
export async function figureEngine(){
  if(!engine){
    const parts=await Promise.all(engineFiles.map(async file=>({file,source:await fs.readFile(new URL('../'+file,import.meta.url),'utf8')})));
    const hash=createHash('sha256');for(const part of parts)hash.update(part.file+'\0'+part.source+'\0');
    const code=parts.map(part=>part.source.replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'')).join('\n');
    engine={sha256:hash.digest('hex'),code};
  }
  return engine;
}
const figureTitles={difference:'Group Difference',pvalue:'Two-Sided Fisher Test',positive:'Significant Results: Men > Women',negative:'Significant Results: Women > Men'};
function figureCaptionContent(spec){
  const attribution=[spec.credit,spec.licence,spec.source].filter(Boolean).join(' · ');
  const series=spec.renderer==='contamination'?'Solid blue line is no screening for exogenous answers, dashed red line is with screening.':'';
  const shading=spec.renderer!=='contamination'||spec.chart==='difference'?'':spec.chart==='pvalue'?'Lines show median p-values. Ribbons show the 10th–90th sampling percentiles among testable samples. Background bands mark the .05, .01, and .001 cutoffs.':'Shaded bands show pointwise 95% Wilson Monte Carlo intervals.';
  return [spec.caption,series,shading].filter(Boolean).map(esc).join(' ')+(attribution?' <small>'+esc(attribution)+'</small>':'');
}
export function renderFigureCaptionsHTML(candidates){
  if(!candidates.length)return '';
  const captions=candidates.map((candidate,index)=>{
    const spec=validateFigureSpec(candidate),content=figureCaptionContent(spec);
    return '<div class="printed-figure-caption"><p><strong>Figure '+(index+1)+'</strong> <em>'+esc(figureTitles[spec.chart]||'Image')+'</em></p>'+(content?'<div class="printed-figure-caption-text">'+content+'</div>':'')+'</div>';
  });
  return '<section class="document-figure-captions" aria-label="Figure captions"><h2>Figure captions</h2>'+captions.join('\n')+'</section>';
}
export async function renderFigureHTML(candidate,{number=1,index=1}={}){
  const spec=validateFigureSpec(candidate),prefix='figure-'+index+'-'+spec.id;
  const content=figureCaptionContent(spec);
  const identity=' id="'+esc(spec.label||prefix)+'"'+(content?' aria-describedby="'+prefix+'-caption-text"':'');
  const label='Figure '+number;
  const heading='<figcaption id="'+prefix+'-caption"><strong class="figure-number">'+esc(label.trim())+'</strong> <span class="figure-title">'+esc(figureTitles[spec.chart]||'Image')+'</span></figcaption>';
  const caption=content?'<div class="figure-caption-text" id="'+prefix+'-caption-text">'+content+'</div>':'';
  const classes='document-figure di-figure di-'+spec.align+' di-w-'+spec.width+(spec.wrap?' di-wrap':'');
  if(spec.renderer==='image')return '<figure'+identity+' class="'+classes+'">'+heading+'<div class="figure-graphic"><img src="'+esc(spec.src)+'" alt="'+esc(spec.alt)+'"></div>'+caption+'</figure>';
  const {plot}=figureData(spec,{cache}),implementation=await figureEngine();
  const receipt={schema:'draft.figure.contamination.v1',renderer:spec.renderer,engineSHA256:implementation.sha256,spec,grid:{from:0,to:1,step:.02,points:51}};
  const svg=figureSVG({settings:spec.settings,plots:[plot],idPrefix:prefix,alt:spec.alt});
  return '<figure'+identity+' class="'+classes+'">'+heading+'<div class="figure-graphic" tabindex="0" role="region" aria-label="'+esc(label+'. Chart')+'">'+svg+'</div>'+caption+
    '<script type="application/json" data-figure-recipe>'+jsonSafe(receipt)+'</script><script type="application/json" data-figure-values>'+jsonSafe({type:plot.type,data:plot.data})+'</script></figure>';
}
export async function figureRuntimeHTML(html){
  if(!html.includes('class="document-figure '))return html;
  const code='('+figureReferencesRuntime.toString()+')();';
  return html.replace('</body>',()=>'<script data-figure-runtime>'+code.replace(/<\/script/gi,'<\\/script')+'</script></body>');
}

// Reference images are static derivatives. Only the canonical figure owns the
// recipe, data and SVG IDs. This runtime accepts no messages;
// the writing desk authenticates its bridge before calling the public setter.
function figureReferencesRuntime(){
  const previews=new Map();
  for(const figure of document.querySelectorAll('.document-figure')){
    const graphic=figure.querySelector('.figure-graphic'),image=graphic?.querySelector('img'),svg=graphic?.querySelector('svg');
    const src=image?.src||(svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML):'');
    if(src&&figure.id)previews.set('#'+figure.id,{src,caption:[figure.querySelector('figcaption')?.textContent,figure.querySelector('.figure-caption-text')?.textContent].filter(Boolean).join(' ')});
  }
  const peek=document.createElement('a');peek.className='figure-hover-preview';peek.hidden=true;peek.tabIndex=-1;peek.setAttribute('aria-hidden','true');
  const image=document.createElement('img');image.alt='';const caption=document.createElement('span');peek.append(image,caption);document.body.append(peek);
  let active=null,closeTimer;
  const hide=()=>{clearTimeout(closeTimer);peek.hidden=true;active=null;};
  const scheduleHide=()=>{clearTimeout(closeTimer);closeTimer=setTimeout(hide,120);};
  const position=()=>{
    if(!active)return;
    const rect=active.getBoundingClientRect(),width=peek.offsetWidth,height=peek.offsetHeight,pad=12;
    peek.style.left=Math.max(pad,Math.min(rect.left,innerWidth-width-pad))+'px';
    peek.style.top=Math.max(pad,Math.min(rect.bottom+8,innerHeight-height-pad))+'px';
  };
  for(const ref of document.querySelectorAll('a.figure-ref')){
    const saved=previews.get(ref.getAttribute('href'));if(!saved)continue;
    const canonical=document.getElementById(ref.getAttribute('href').slice(1)),description=canonical?.getAttribute('aria-describedby')||canonical?.querySelector('figcaption')?.id;
    if(description)ref.setAttribute('aria-describedby',description);
    const wrap=document.createElement('span');wrap.className='figure-reference';ref.replaceWith(wrap);wrap.append(ref);
    const thumbnail=document.createElement('a');thumbnail.className='figure-thumbnail';thumbnail.href=ref.getAttribute('href');thumbnail.tabIndex=-1;thumbnail.setAttribute('aria-hidden','true');
    const small=document.createElement('img');small.src=saved.src;small.alt='';thumbnail.append(small);wrap.append(thumbnail);
    const show=()=>{clearTimeout(closeTimer);active=ref;image.src=saved.src;caption.textContent=saved.caption;peek.href=ref.getAttribute('href');peek.hidden=false;position();};
    wrap.addEventListener('pointerenter',show);wrap.addEventListener('pointerleave',()=>{if(document.activeElement!==ref)scheduleHide();});
    ref.addEventListener('focus',show);ref.addEventListener('blur',scheduleHide);ref.addEventListener('click',hide);thumbnail.addEventListener('click',hide);
    ref.addEventListener('keydown',event=>{
      if(active!==ref||peek.hidden||peek.scrollHeight<=peek.clientHeight)return;
      const maximum=peek.scrollHeight-peek.clientHeight,page=Math.max(40,peek.clientHeight*.85),moves={ArrowDown:40,ArrowUp:-40,PageDown:page,PageUp:-page};
      let next;if(event.key==='Home')next=0;else if(event.key==='End')next=maximum;else if(Object.hasOwn(moves,event.key))next=peek.scrollTop+moves[event.key];else return;
      event.preventDefault();event.stopPropagation();peek.scrollTop=Math.max(0,Math.min(maximum,next));
    });
  }
  peek.addEventListener('pointerenter',()=>clearTimeout(closeTimer));peek.addEventListener('pointerleave',()=>{if(document.activeElement!==active)scheduleHide();});peek.addEventListener('click',hide);image.addEventListener('load',position);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!peek.hidden){hide();event.preventDefault();}});
  addEventListener('resize',position);addEventListener('scroll',position,{passive:true,capture:true});
  window.setWritingDeskFigureThumbnails=enabled=>{document.documentElement.dataset.figureThumbnails=enabled===true?'on':'off';hide();};
  window.setWritingDeskFigureThumbnails(false);
}
