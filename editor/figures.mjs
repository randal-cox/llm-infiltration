import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {figureData,validateFigureSpec,FIGURE_DEFAULTS} from '../src/js-figure.mjs';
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
function valuesFor(value,type){
  const fmt=n=>n===null?'Untestable':type==='pvalue'?Number(n.toPrecision(4)).toString():type==='difference'?Number(n.toFixed(4))+' pp':Number((n*100).toFixed(3))+'%';
  return Array.isArray(value)?value.map(fmt).join(' / '):fmt(value);
}
export async function renderFigureHTML(candidate,{number=1,index=1}={}){
  const spec=validateFigureSpec(candidate),prefix='figure-'+index+'-'+spec.id;
  const identity=spec.label?' id="'+esc(spec.label)+'"':'';
  const label=spec.label?'Figure '+number+'. ':'';
  const attribution=[spec.credit,spec.licence,spec.source].filter(Boolean).join(' · ');
  const caption='<figcaption id="'+prefix+'-caption">'+esc(label+spec.caption)+(attribution?' <small>'+esc(attribution)+'</small>':'')+'</figcaption>';
  const classes='document-figure di-figure di-'+spec.align+' di-w-'+spec.width+(spec.wrap?' di-wrap':'');
  if(spec.renderer==='image')return '<figure'+identity+' class="'+classes+'"><div class="figure-graphic"><img src="'+esc(spec.src)+'" alt="'+esc(spec.alt)+'"></div>'+caption+'</figure>';
  const {plot}=figureData(spec,{cache}),implementation=await figureEngine();
  const receipt={schema:'draft.figure.contamination.v1',renderer:spec.renderer,engineSHA256:implementation.sha256,spec,grid:{from:0,to:1,step:.02,points:51}};
  const svg=figureSVG({settings:spec.settings,plots:[plot],idPrefix:prefix,alt:spec.alt});
  const rows=Object.entries(spec.settings).map(([key,value])=>'<tr><th scope="row">'+esc(key)+'</th><td>'+value+'</td><td>'+(value===FIGURE_DEFAULTS.settings[key]?'—':esc(FIGURE_DEFAULTS.settings[key]+' → '+value))+'</td></tr>').join('');
  const data=plot.data.map(row=>'<tr><th scope="row">'+Number(row[0].toFixed(2))+'%</th><td>'+esc(valuesFor(row[1],spec.chart))+'</td><td>'+esc(valuesFor(row[2],spec.chart))+'</td></tr>').join('');
  const meaning=spec.chart==='pvalue'?'10th percentile / median / 90th percentile among testable samples':spec.chart==='difference'?'Population contrast in percentage points':'Lower bound / frequency / upper bound; pointwise 95% Wilson Monte Carlo interval';
  return '<figure'+identity+' class="'+classes+'" data-live-figure="'+esc(prefix)+'"><div class="figure-graphic" tabindex="0" role="region" aria-label="'+esc(label+'Chart; scroll horizontally when needed')+'">'+svg+'</div>'+caption+
    '<div class="figure-actions"><button type="button" data-recompute-figure title="Recompute this figure using its saved parameters and random seed">Recompute</button><span role="status" data-figure-status></span></div>'+
    '<details class="figure-parameters"><summary>Parameters</summary><div class="table-wrap"><table><thead><tr><th scope="col">Parameter</th><th scope="col">Saved value</th><th scope="col">Change from explorer defaults</th></tr></thead><tbody>'+rows+'</tbody></table></div></details>'+
    '<details class="figure-data"><summary>Chart data</summary><p>'+esc(meaning)+'.</p><div class="table-wrap" tabindex="0" role="region" aria-label="'+esc(label+'Chart data')+'"><table><thead><tr><th scope="col">Incoming infiltration</th><th scope="col">No screening</th><th scope="col">Screening</th></tr></thead><tbody>'+data+'</tbody></table></div></details>'+
    '<script type="application/json" data-figure-recipe>'+jsonSafe(receipt)+'</script><script type="application/json" data-figure-values>'+jsonSafe({type:plot.type,data:plot.data})+'</script></figure>';
}
export async function figureRuntimeHTML(html){
  if(!html.includes('data-live-figure='))return html;
  const implementation=await figureEngine();
  const worker=implementation.code+`\nself.onmessage=event=>{try{const {spec,prefix}=event.data;const {plot}=figureData(spec);self.postMessage({svg:figureSVG({settings:spec.settings,plots:[plot],idPrefix:prefix,alt:spec.alt})});}catch(error){self.postMessage({error:error.message});}};`;
  const code=`(()=>{const workerCode=${jsonSafe(worker)};for(const figure of document.querySelectorAll('[data-live-figure]')){const button=figure.querySelector('[data-recompute-figure]'),status=figure.querySelector('[data-figure-status]');button.addEventListener('click',()=>{button.disabled=true;status.textContent='Computing…';let worker,url,timer;const finish=()=>{clearTimeout(timer);worker?.terminate();if(url)URL.revokeObjectURL(url);button.disabled=false;};try{const recipe=JSON.parse(figure.querySelector('[data-figure-recipe]').textContent);url=URL.createObjectURL(new Blob([workerCode],{type:'text/javascript'}));worker=new Worker(url);timer=setTimeout(()=>{finish();status.textContent='Computation timed out. Try fewer samples.';},60000);worker.onmessage=event=>{finish();if(event.data.error){status.textContent=event.data.error;return;}figure.querySelector('.figure-graphic').innerHTML=event.data.svg;status.textContent='Current';};worker.onerror=()=>{finish();status.textContent='Could not recompute. The saved figure is still shown.';};worker.postMessage({spec:recipe.spec,prefix:figure.dataset.liveFigure});}catch{finish();status.textContent='Could not recompute. The saved figure is still shown.';}});}})();`;
  return html.replace('</body>',()=>'<script data-figure-runtime>'+code.replace(/<\/script/gi,'<\\/script')+'</script></body>');
}
