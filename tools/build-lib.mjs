import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compileHTML} from '../vendor/cite/citation-compiler.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFile(path.join(root,p),'utf8');

const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const scriptSafe=s=>s.replace(/<\/script/gi,'<\\/script');
const jsonSafe=x=>JSON.stringify(x).replaceAll('<','\\u003c');

export async function buildArtifacts({letterBody,reviewerLetterBody,modelBody,reviewerModelBody,letterTitle,reviewerLetterTitle}={}){
  if(typeof letterBody!=='string'||typeof modelBody!=='string')throw new Error('Supply rendered letter and model source.');
  const artifacts={};
const rows=JSON.parse(await read('data/doi-checks.json'));
const curation=JSON.parse(await read('data/citation-curation.json'));
const cache={schema:'citation-inator.cache.v1',records:rows.filter(r=>r.status==='metadata matched').map(r=>({
  id:`doi-${r.doi.toLowerCase().replace(/[^a-z0-9-]/g,'-')}`,state:'resolved',type:'article-journal',title:r.title[0].replace(/\s+/g,' ').trim(),
  authors:r.authors.map(a=>({family:a.family,given:a.given})),identifiers:[{scheme:'doi',value:r.doi}],
  issued:r.published['date-parts'][0],containerTitle:r.journal[0],volume:r.volume||'',issue:r.issue||'',pages:r.page||'',articleNumber:r['article-number']||'',
  locations:[{kind:'publisher',url:`https://doi.org/${r.doi}`,access:'unknown'}],
  provenance:[{provider:'Crossref',url:r.source,retrievedAt:r.checked,note:'Identifier and bibliographic metadata checked. This does not verify the associated scientific claim.'}],
  ...(curation[r.doi.toLowerCase()]||{})
}))};
artifacts['data/citations.json']=JSON.stringify(cache,null,2)+'\n';
const styles=await read('src/styles.css');
// Accessible text-size adapter; upstream source bytes and notices stay intact.
const minimumTextSize=css=>css.replace(/font-size:\s*([.\d]+(?:px|rem|em|pt))/g,'font-size:max(11pt,$1)').replace(/font:\s*([^;{}]+)/g,(declaration)=>declaration.replace(/(?<![\w.])([.\d]+(?:px|rem|em|pt))(?=[/\s])/,'max(11pt,$1)'));
const citeCSS=minimumTextSize(await read('vendor/cite/citation-inspector.css'))+
  '\n/* A touch modal needs a visible dismissal action, including before keyboard focus. */\n[data-citation-part~="modal-dismiss"]:not([hidden]){position:static;width:auto;height:auto;min-inline-size:2.75rem;min-block-size:2.75rem;overflow:visible;clip-path:none;padding:.35rem .5rem;border:1px solid var(--ci-line)}\n';
let inspector=await read('vendor/cite/citation-inspector.mjs');
inspector=inspector.replace('new URL("./citation-inspector.css", import.meta.url)',`new URL(${JSON.stringify('data:text/css;base64,'+Buffer.from(citeCSS).toString('base64'))})`);
// Minimal detached-file adapter: omit a non-HTTP origin when there are no site
// occurrence links. The library then uses its existing safe fallback behavior.
const originExpression='siteOrigin: this.ownerDocument.location.origin';
if(inspector.split(originExpression).length!==3)throw new Error('Review the cite file-origin adapter after a dependency change.');
inspector=inspector.replaceAll(originExpression,'siteOrigin: /^https?:$/.test(this.ownerDocument.location.protocol) ? this.ownerDocument.location.origin : undefined');
// A citation panel is a dialog, so its local heading is not a second page banner.
const panelHeader='const header = element("header", "", "panel-header");';
if(inspector.split(panelHeader).length!==2)throw new Error('Review citation panel landmark adapter after dependency changes.');
inspector=inspector.replace(panelHeader,'const header = element("div", "", "panel-header");');
const panelFooter='const footer = element("footer", "", "panel-actions");';
if(inspector.split(panelFooter).length!==2)throw new Error('Review citation action landmark adapter after dependency changes.');
inspector=inspector.replace(panelFooter,'const footer = element("div", "", "panel-actions");');
// Bundle the public browser module into the inline module; retain its implementation and notices.
inspector=inspector.replace(/export\s*\{[^}]*\};\s*$/,'');
const model=(await read('src/model.mjs')).replace(/^export /gm,'');
const worker=model+'\n'+await read('src/worker.js');
const licenseFiles=['LICENSE','vendor/dygraphs-LICENSE.txt','vendor/draft/LICENSE','vendor/katex/LICENSE','vendor/cite/LICENSE','vendor/cite/THIRD_PARTY_LICENSES.txt'];
const licenseParts=await Promise.all(licenseFiles.map(async f=>({name:f,text:await read(f)})));
for(const page of ['simulator','letter','simulator-review',...(typeof reviewerLetterBody==='string'?['letter-review']:[])]){
  const anonymousSimulator=page==='simulator-review',letterPage=page==='letter'||page==='letter-review',anonymous=anonymousSimulator||page==='letter-review';
  const pageCache=anonymousSimulator?{...cache,records:cache.records.filter(record=>!record.identifiers.some(id=>id.scheme==='doi'&&id.value.toLowerCase()==='10.1007/s10508-026-03580-5'))}:cache;
  let html=await read(`src/${letterPage?'letter':'simulator'}.template.html`);
  if(letterPage){
    const body=page==='letter-review'?reviewerLetterBody:letterBody,title=page==='letter-review'?reviewerLetterTitle:letterTitle;
    html=html.replace(/(<article class="letter">)[\s\S]*?(<\/article>)/,(_,open,close)=>open+body+close);
    if(title)html=html.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+escape(title)+'</title>');
  }
  if(page==='letter-review')html=html.replace(/(\shref=)(["'])simulator\.html(#[^"']*)?\2/gi,(_match,attribute,quote,fragment='')=>attribute+quote+'simulation.html'+fragment+quote);
  const notes=anonymous?(reviewerModelBody??modelBody):modelBody;
  if(!letterPage&&notes!==undefined)html=html.replace(/(<details id="model"><summary>[\s\S]*?<div class="disclosure">)[\s\S]*?(<\/div><\/details>)/,(_,open,close)=>open+notes+close);
  if(anonymous)html=html.replace(/<!-- reviewer:omit:start -->[\s\S]*?<!-- reviewer:omit:end -->/g,'');
  else html=html.replace(/<!-- reviewer:omit:(?:start|end) -->/g,'');
  const compiled=compileHTML(html,pageCache,{citationStyle:'apa',namespace:page,endnotesHeading:'References',includeDiagnostics:true});
  if(compiled.diagnostics?.length)throw new Error(JSON.stringify(compiled.diagnostics));
  html=compiled.html;
  const licenseLabels={'LICENSE':'Contamination Explorer — MIT','vendor/dygraphs-LICENSE.txt':'Dygraphs — charts','vendor/draft/LICENSE':'draft.inator — equations','vendor/katex/LICENSE':'KaTeX — formula rendering','vendor/cite/LICENSE':'cite.inator — citations','vendor/cite/THIRD_PARTY_LICENSES.txt':'Citation dependencies — additional notices'};
  const licenses=licenseParts.map(({name,text})=>`<details class="license-component"><summary>${escape(licenseLabels[name])}</summary><pre>${escape(anonymous&&name==='LICENSE'?text.replace('Copyright (c) 2026 Randal Cox','Copyright (c) 2026 The authors (identities withheld for peer review)'):text)}</pre></details>`).join('\n');

  const pageInspector=(await read('src/math-keyboard.js'))+'\n'+inspector+`\ninitializeCitationInspector(document.getElementById('scholarly'),{cache:${jsonSafe(pageCache)},activation:'both'});`;
  const substitutions={
    '/*__STYLES__*/':styles,
    '/*__DYGRAPH_CSS__*/':minimumTextSize(await read('vendor/dygraph.min.css')),
    '/*__DYGRAPH_JS__*/':scriptSafe(await read('vendor/dygraph.min.js')),
    '/*__MODEL__*/':scriptSafe(model+'\n'+(await read('src/chart-ranges.mjs')).replace(/^export /gm,'')),
    '/*__WORKER__*/':scriptSafe(worker),
    '/*__UI__*/':scriptSafe((await read('src/figure-export.js')).replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'')+'\n'+await read('src/ui.js')),
    '/*__INSPECTOR__*/':scriptSafe(pageInspector),
    '__REVIEW_MODE__':anonymous?'anonymous':'public',
    '__APP_ICON__':await read('src/icon.svg'),
    '__FAVICON__':'data:image/svg+xml;base64,'+Buffer.from(await read('src/icon.svg')).toString('base64'),
    '__SAVED_SETTINGS__':'{}',
    '__LICENSES__':licenses
  };
  for(const [token,value] of Object.entries(substitutions))html=html.replace(token,()=>value);
  // The manuscript has no reader-facing software credits. Retain required
  // notices for the code bundled in its HTML; these do not enter print/PDF.
  if(letterPage){
    const notices=licenseParts.filter(({name})=>name!=='vendor/dygraphs-LICENSE.txt').map(({name,text})=>({name,text:anonymous&&name==='LICENSE'?text.replace('Copyright (c) 2026 Randal Cox','Copyright (c) 2026 The authors (identities withheld for peer review)'):text}));
    html=html.replace('</body>',()=>'<script type="application/json" data-software-notices>'+jsonSafe(notices)+'</script></body>');
  }
  if(!/^<!doctype html>/i.test(html.trim()))html='<!doctype html>\n'+html;
  if(Object.keys(substitutions).some(token=>html.includes(token)))throw new Error(`Unfilled build token in ${page}`);
  if(!letterPage&&/letter\.html/.test(html))throw new Error('Simulator must not link to the letter.');
  if(anonymousSimulator&&/(randal|sagarin|\bcox\b|03580-5|0009-0002-3427-7190|0000-0002-1419-9335)/i.test(html))throw new Error('Reviewer artifact contains an author identifier.');
  artifacts[`${page}.html`]=html;
}

return artifacts;
}
