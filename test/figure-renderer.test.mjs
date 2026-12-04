import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {renderDocuments,markdownHTML} from '../editor/renderer.mjs';
import {serializeFigureBlock} from '../src/js-figure.mjs';

test('shared Figures compile numbered references, snapshots and unique accessible SVGs',async()=>{
 const letter=await fs.readFile(new URL('./fixtures/figures.md',import.meta.url),'utf8');
 const result=await renderDocuments({letter,model:'# Model'}),html=result.letterHTML;
 assert.match(html,/href="#fig:contrast" class="figure-ref">Figure 1<\/a>/);
 assert.match(html,/href="#fig:rejection" class="figure-ref">Figure 2<\/a>/);
 assert.ok(!html.includes('data-live-figure='));
 assert.equal((html.match(/data-figure-runtime>/g)||[]).length,1);
 const recipes=Array.from(html.matchAll(/<script type="application\/json" data-figure-recipe>([\s\S]*?)<\/script>/g),match=>JSON.parse(match[1]));
 assert.equal(recipes.length,2);assert.equal(recipes[0].schema,'draft.figure.contamination.v1');
 assert.equal(recipes[0].spec.settings.e0,.5);assert.equal(recipes[0].spec.settings.seed,1992);
 assert.equal(recipes[0].engineSHA256,recipes[1].engineSHA256);assert.match(recipes[0].engineSHA256,/^[a-f0-9]{64}$/);
 assert.deepEqual(recipes[0].grid,{from:0,to:1,step:.02,points:51});
 assert.match(html,/tabindex="0" role="region" aria-label="Figure 1\. Chart"/);
 const figures=html.match(/<section class="document-figures"[\s\S]*?<\/section>/)[0];
 assert.ok(!/<button\b|<details\b|<table\b/.test(figures));
 assert.ok(!html.match(/<article class="letter">([\s\S]*?)<\/article>/)[1].includes('{figure js:'));
});

test('Figure captions and alt text remain inert, with hidden recipes and no scientific reader runtime',async()=>{
 const spec={label:'fig:safe',alt:'Literal <img src=x onerror=1> $not_math$',caption:'Literal </script><script>alert(1)</script> {unsafe}',settings:{N:4,reps:100}};
 const result=await renderDocuments({letter:'# Public\n\n'+serializeFigureBlock(spec),model:'# Model'}),html=result.letterHTML;
 assert.ok(!html.includes('<script>alert(1)</script>'));assert.ok(html.includes('&lt;script&gt;'));
 const recipe=JSON.parse(html.match(/<script type="application\/json" data-figure-recipe>([\s\S]*?)<\/script>/)[1]);assert.equal(recipe.spec.alt,spec.alt);
 const runtime=html.match(/<script data-figure-runtime>([\s\S]*?)<\/script>/)[1];
 assert.ok(!runtime.includes('new Worker('));assert.ok(!runtime.includes('simulatePoint'));
 assert.ok(!runtime.includes('self.onmessage'));assert.ok(!/\beval\(|new Function\(/.test(runtime));
 assert.ok(html.includes('Literal &lt;img'));assert.ok(!html.includes('<button type="button" data-recompute-figure'));
});

test('image and simulation Figures use one numbering sequence while literal examples remain text',async()=>{
 const image='{figure data:image/png;base64,aGVsbG8= | label:fig:image | alt:"An inert image fixture" | caption:"Image"}';
 const js=serializeFigureBlock({label:'fig:computed',settings:{N:4,reps:100}});
 const html=await markdownHTML(image+'\n\n'+js+'\n\nSee {ref fig:image} and {ref fig:computed}.');
 assert.match(html,/<strong class="figure-number">Figure 1<\/strong>/);assert.match(html,/<strong class="figure-number">Figure 2<\/strong>/);
 assert.ok(html.includes('class="figure-caption-text"'));assert.ok(html.includes('>Image</div>'));
 assert.match(html,/href="#fig:computed" class="figure-ref">Figure 2<\/a>/);
 await assert.rejects(markdownHTML('Missing {ref fig:absent}.'),/no matching label/);
 const literal=await markdownHTML('```text\n{figure js:contamination | unknown:1}\n```');assert.ok(!literal.includes('data-live-figure='));
 const unlabeled=await markdownHTML('{figure data:image/png;base64,aGVsbG8=}\n\n{figure data:image/png;base64,aGVsbG8=}');
 assert.equal((unlabeled.match(/alt=""/g)||[]).length,2);
 assert.match(unlabeled,/<strong class="figure-number">Figure 1<\/strong>/);assert.match(unlabeled,/<strong class="figure-number">Figure 2<\/strong>/);
});

test('canonical Figures follow references and later prose without changing saved settings or data',async()=>{
 const settings={b0:.601234567,e0:.5,N:5,share:.25,reps:100,seed:0},block=serializeFigureBlock({label:'fig:end',caption:'Saved full caption.',settings});
 const letter='# Public fixture\n\nOpening {cite doi:10.1111/j.1467-9280.1992.tb00038.x}. See {ref fig:end}.\n\n'+block+'\n\nFinal prose before references.\n\n{cite endnote}';
 const {letterHTML}=await renderDocuments({letter,model:'# Model'}),body=letterHTML.match(/<article class="letter">([\s\S]*?)<\/article>/)[1];
 assert.ok(body.indexOf('Final prose before references.')<body.indexOf('class="document-figures"'));
 const referencesAt=body.indexOf('data-citation-part="endnotes"');assert.ok(referencesAt>=0);
 assert.ok(referencesAt<body.indexOf('class="document-figures"'));
 assert.match(body,/<section class="document-figures" aria-label="Figures">[\s\S]*<\/figure><\/section>$/);
 const figure=body.slice(body.indexOf('<figure id="fig:end"'));
 assert.ok(figure.indexOf('class="figure-number"')<figure.indexOf('class="figure-graphic"'));
 assert.ok(figure.indexOf('Saved full caption.')>figure.indexOf('</svg>'));
 const recipe=JSON.parse(figure.match(/data-figure-recipe>([\s\S]*?)<\/script>/)[1]),raw=JSON.parse(figure.match(/data-figure-values>([\s\S]*?)<\/script>/)[1]);
 for(const [key,value] of Object.entries(settings))assert.equal(recipe.spec.settings[key],value);
 assert.equal(raw.data.length,51);assert.equal(raw.type,'difference');
 assert.equal((body.match(/data-figure-recipe>/g)||[]).length,1);
 assert.equal((body.match(/data-figure-values>/g)||[]).length,1);
});

test('unlabeled images participate in numbering, and image-only pages get the reference preview runtime',async()=>{
 const image='{figure data:image/png;base64,aGVsbG8=}',second='{figure data:image/png;base64,aGVsbG8= | label:fig:labeled | caption:"Saved image caption."}';
 const {letterHTML}=await renderDocuments({letter:'# Public image fixture\n\n'+image+'\n\nSee {ref fig:labeled}.\n\n'+second,model:'# Model'});
 assert.match(letterHTML,/href="#fig:labeled" class="figure-ref">Figure 2<\/a>/);
 assert.equal((letterHTML.match(/data-figure-runtime>/g)||[]).length,1);
 assert.ok(letterHTML.includes('window.setWritingDeskFigureThumbnails=enabled=>'));
 assert.ok(!letterHTML.includes('data-live-figure='));assert.ok(!letterHTML.includes('data-figure-recipe>'));
 assert.ok(!letterHTML.includes('const workerCode='));
 assert.ok(!letterHTML.includes('function simulatePoint('));
});

test('printed caption list follows references, precedes artwork and shares exact canonical caption content',async()=>{
 const specs=[{label:'fig:print-chart',caption:'Caption A & B <literal> "quoted".',credit:'Synthetic credit',licence:'CC0',source:'Public fixture',settings:{N:4,reps:100}},{src:'data:image/png;base64,aGVsbG8=',label:'fig:print-image',caption:'Saved image caption.'}];
 const letter='# Public print fixture\n\nBackground {cite doi:10.1111/j.1467-9280.1992.tb00038.x}.\n\n'+specs.map(serializeFigureBlock).join('\n\n')+'\n\n{cite endnote}';
 const {letterHTML}=await renderDocuments({letter,model:'# Model'}),body=letterHTML.match(/<article class="letter">([\s\S]*?)<\/article>/)[1];
 const captionsAt=body.indexOf('class="document-figure-captions"'),figuresAt=body.indexOf('class="document-figures"'),referencesAt=body.indexOf('data-citation-part="endnotes"');
 assert.ok(referencesAt>=0&&referencesAt<captionsAt&&captionsAt<figuresAt);
 const printed=[...body.matchAll(/<div class="printed-figure-caption-text">([\s\S]*?)<\/div>/g)].map(match=>match[1]);
 const canonical=[...body.matchAll(/<div class="figure-caption-text" id="[^"]+">([\s\S]*?)<\/div>/g)].map(match=>match[1]);
 assert.deepEqual(printed,canonical);assert.equal(printed.length,2);
 const ids=[...body.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);assert.equal(new Set(ids).size,ids.length);
 assert.equal((body.match(/data-figure-recipe>/g)||[]).length,1);
 assert.match(letterHTML,/@media print\{\.document-figure-captions\{display:block;break-before:page;break-after:page\}/);
 assert.match(letterHTML,/\.document-figure \.figure-caption-text\{display:none!important\}/);
});

test('rendered Figure values retain tail probabilities instead of the logarithmic drawing floor',async()=>{
 const spec={label:'fig:tail',chart:'pvalue',settings:{b0:1,b1:0,e0:1,e1:0,db:1,de:0,reps:100}};
 const out=await renderDocuments({letter:'# Public tail fixture\n\n'+serializeFigureBlock(spec),model:'# Model'});
 const saved=JSON.parse(out.letterHTML.match(/<script type="application\/json" data-figure-values>([\s\S]*?)<\/script>/)[1]);
 assert.equal(saved.type,'pvalue');
 for(const row of saved.data)for(const mode of [1,2])assert.ok(row[mode].every(p=>p>0&&p<1e-12));
 assert.ok(!out.letterHTML.includes('<details class="figure-data">'));
 assert.ok(!out.letterHTML.includes('<details class="figure-parameters">'));
 assert.ok(!out.letterHTML.includes('data-recompute-figure'));
 assert.ok(!out.letterHTML.includes('new Worker('));
});

test('paper plots have one prose legend with correct colors and fit the available width',async()=>{
 const {letterHTML}=await renderDocuments({letter:'# Compact public fixture\n\n'+serializeFigureBlock({label:'fig:compact',settings:{N:4,reps:100}}),model:'# Model'});
 const figure=letterHTML.match(/<figure id="fig:compact"[\s\S]*?<\/figure>/)[0],svg=figure.match(/<svg[\s\S]*?<\/svg>/)[0];
 assert.ok(!figure.includes('class="figure-key"'));
 assert.ok(figure.indexOf('Solid blue line is no screening')>figure.indexOf('</svg>'));
 assert.match(figure,/dashed red line is with screening/);
 assert.match(svg,/stroke="#a83c4f" stroke-width="2" stroke-dasharray="7 4"/);
 assert.match(svg,/Blue solid: no screening\. Red dashed: screening\./);
 assert.ok(!figure.includes('Shaded bands'));
 assert.match(figure,/aria-describedby="figure-1-compact-caption-text"/);
 assert.ok(!/<text\b[^>]*>(?:No screening|Screening|Shading:)/u.test(svg));
 assert.match(svg,/height="380"/);assert.match(letterHTML,/\.figure-graphic svg\{display:block;width:100%;max-width:760px;height:auto\}/);
});


test('prose legends distinguish sampling bands from Monte Carlo intervals',async()=>{
 for(const chart of ['pvalue','positive','negative']){
  const {letterHTML}=await renderDocuments({letter:'# Public bands fixture\n\n'+serializeFigureBlock({chart,caption:'Explorer settings are as described in the text.',settings:{N:4,reps:100}}),model:'# Model'});
  const caption=letterHTML.match(/<div class="figure-caption-text"[^>]*>([\s\S]*?)<\/div>/)[1];
  assert.match(caption,/^Explorer settings are as described in the text\. Solid blue line/);
  assert.match(caption,chart==='pvalue'?/10th–90th sampling percentiles among testable samples/:/pointwise 95% Wilson Monte Carlo intervals/);
  if(chart==='pvalue'){assert.match(caption,/Lines show median p-values/);assert.match(caption,/Background bands mark the \.05, \.01, and \.001 cutoffs/);}
  assert.equal((caption.match(/Solid blue line/g)||[]).length,1);
 }
});
