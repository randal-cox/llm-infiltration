import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {compileMarkdown} from '../vendor/cite/citation-compiler.mjs';
import {findTeX,mathHTML} from '../vendor/draft/math.mjs';
import katex from '../vendor/katex/katex.mjs';
import {buildArtifacts} from '../tools/build-lib.mjs';
import {selectAudience} from '../src/audience-text.mjs';
import {parseFigureBlocks} from '../src/js-figure.mjs';
import {renderFigureHTML,renderFigureCaptionsHTML,figureRuntimeHTML} from './figures.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cachePromise=fs.readFile(path.join(root,'data/citations.json'),'utf8').then(JSON.parse);
export function reviewerSource(source,anonymous=false){
  // Omission regions are deliberately nonnested. Counts alone do not establish
  // order: reversed or nested pairs can leave marked text in an anonymous file.
  const markers=/<!-- reviewer:omit:(start|end) -->/g;
  let inside=false,cursor=0,result='';
  for(const marker of source.matchAll(markers)){
    if(marker[1]==='start'&&inside||marker[1]==='end'&&!inside)throw new Error('Reviewer omission markers must form nonnested start/end pairs.');
    if(!anonymous||!inside)result+=source.slice(cursor,marker.index);
    inside=marker[1]==='start';cursor=marker.index+marker[0].length;
  }
  if(inside)throw new Error('A reviewer omission marker is incomplete. Restore its matching end marker.');
  result+=source.slice(cursor);
  if(/<!--\s*reviewer:omit:/i.test(result))throw new Error('Use the exact reviewer omission start/end markers.');
  return result;
}
export async function markdownHTML(source){
  if(typeof source!=='string'||source.length>500000)throw new Error('Each document must be text shorter than 500,000 characters.');
  const prefix='CEXSLOT'+createHash('sha256').update(source).digest('hex').slice(0,14).toUpperCase(),slots=[],labels=new Map();let number=0;
  const code=Array.from(source.matchAll(/```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]+`/g),m=>[m.index,m.index+m[0].length]);
  const inCode=at=>code.some(([lo,hi])=>at>=lo&&at<hi);
  const figures=parseFigureBlocks(source),figureLabels=new Map(),endFigures=[];
  for(let i=0;i<figures.length;i++)if(figures[i].spec.label)figureLabels.set(figures[i].spec.label,i+1);
  const inFigure=at=>figures.some(figure=>at>=figure.start&&at<figure.end);
  const math=findTeX(source,at=>inCode(at)||inFigure(at));
  const edits=math.map(m=>{
    if(m.label){if(labels.has(m.label))throw new Error('Equation labels must be unique within a document.');labels.set(m.label,++number);}
    const rendered=mathHTML(m,katex,{number:m.label?labels.get(m.label):undefined});
    if(rendered.error)throw new Error('Equation needs correction: '+rendered.error);
    let html=rendered.html;
    if(m.display)html=html.replace('<span class="katex">','<span class="katex" tabindex="0">');
    const token=prefix+slots.length+'Z';slots.push({token,html,block:m.display});return {start:m.start,end:m.end,text:m.display?'\n\n'+token+'\n\n':token};
  });
  for(let i=0;i<figures.length;i++){
    const figure=figures[i];
    endFigures.push(await renderFigureHTML(figure.spec,{number:i+1,index:i+1}));
    edits.push({start:figure.start,end:figure.end,text:''});
  }
  for(const m of source.matchAll(/\{cite\s[^}]*\}|\{ref ((?:eq|fig):[a-z0-9_-]+)\}/g)){
    if(inCode(m.index)||inFigure(m.index)||math.some(x=>m.index>=x.start&&m.index<x.end))continue;
    let html=m[0];if(m[1]){const isFigure=m[1].startsWith('fig:'),map=isFigure?figureLabels:labels;if(!map.has(m[1]))throw new Error('A '+(isFigure?'figure':'equation')+' reference has no matching label.');html=`<a href="#${m[1]}"${isFigure?' class="figure-ref"':''}>${isFigure?'Figure ':''}${map.get(m[1])}</a>`;}
    const token=prefix+slots.length+'Z';slots.push({token,html,block:/^\{cite\s+(?:endnote|list)/.test(m[0])});edits.push({start:m.index,end:m.index+m[0].length,text:token});
  }
  let masked=source;for(const e of edits.sort((a,b)=>b.start-a.start))masked=masked.slice(0,e.start)+e.text+masked.slice(e.end);
  if(/(?<!\\)\$\$/.test(masked.replace(/```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]+`/g,'')))throw new Error('A displayed equation needs its closing $$.');
  const parsed=compileMarkdown(esc(masked),await cachePromise,{namespace:'writing-source',includeDiagnostics:true});
  if(parsed.diagnostics.length)throw new Error('A citation needs correction. Use a DOI from the supplied reference list.');
  let html=parsed.html;
  // Raw HTML is escaped above. These are exclusively Markdown-generated URLs.
  for(const m of html.matchAll(/\b(href|src)="([^"]*)"/g)){
    if(m[1]==='src'&&!/^data:image\/(?:png|jpeg);base64,[a-z0-9+/=]+$/i.test(m[2]))throw new Error('Images must be embedded PNG/JPEG data; external images are not loaded.');
    if(m[1]==='href'&&!/^(?:https?:\/\/|mailto:|#|(?:simulator|simulation|letter)\.html(?:#|$))/i.test(m[2]))throw new Error('Links must use https, http, mailto, an equation anchor, or a companion page.');
  }
  for(const {token,html:replacement,block} of slots){
    if(block)html=html.replace('<p>'+token+'</p>',()=>replacement);
    html=html.replaceAll(token,()=>replacement);
  }
  return html+(endFigures.length?'\n'+renderFigureCaptionsHTML(figures.map(figure=>figure.spec))+'\n<section class="document-figures" aria-label="Figures">'+endFigures.join('\n')+'</section>':'');
}
export async function renderDocuments(documents){
  if(!documents||typeof documents.letter!=='string'||typeof documents.model!=='string')throw new Error('Both Letter and Model documents are required.');
  const letterSource=selectAudience(reviewerSource(documents.letter),'public');
  const reviewerLetterSource=selectAudience(reviewerSource(documents.letter,true),'review');
  const letterBody=await markdownHTML(letterSource);
  const reviewerLetterBody=await markdownHTML(reviewerLetterSource);
  const modelBody=await markdownHTML(selectAudience(reviewerSource(documents.model),'public'));
  const reviewerModelBody=await markdownHTML(selectAudience(reviewerSource(documents.model,true),'review'));
  const letterTitle=letterSource.match(/^#\s+(.+)$/m)?.[1]||'Letter';
  const reviewerLetterTitle=reviewerLetterSource.match(/^#\s+(.+)$/m)?.[1]||'Letter';
  const artifacts=await buildArtifacts({letterBody,reviewerLetterBody,modelBody,reviewerModelBody,letterTitle,reviewerLetterTitle});
  const sim=artifacts['simulator.html'];
  const modelPage=page=>{
    const head=page.match(/<head>[\s\S]*?<\/head>/)[0],disclosure=page.match(/<details id="model"><summary>[\s\S]*?<div class="disclosure">([\s\S]*?)<\/div><\/details>/)[1],inspector=page.match(/<script type="module">([\s\S]*?)<\/script>/)[0];
    return '<!doctype html><html lang="en">'+head+'<body class="manuscript"><citation-inspector id="scholarly" activation="both" access-settings="off" panel-title="Source details"><main class="letter"><h1>Model and assumptions</h1>'+disclosure+'</main></citation-inspector>'+inspector+'</body></html>';
  };
  return {letterHTML:await figureRuntimeHTML(artifacts['letter.html']),reviewerLetterHTML:await figureRuntimeHTML(artifacts['letter-review.html']),modelHTML:await figureRuntimeHTML(modelPage(sim)),reviewerModelHTML:await figureRuntimeHTML(modelPage(artifacts['simulator-review.html'])),simulatorHTML:await figureRuntimeHTML(sim),reviewerHTML:await figureRuntimeHTML(artifacts['simulator-review.html']),citationJSON:artifacts['data/citations.json']};
}
