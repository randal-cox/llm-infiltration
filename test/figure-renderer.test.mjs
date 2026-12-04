import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {renderDocuments,markdownHTML} from '../editor/renderer.mjs';
import {serializeFigureBlock} from '../src/js-figure.mjs';

test('shared Figures compile numbered references, snapshots and unique accessible SVGs',async()=>{
 const letter=await fs.readFile(new URL('./fixtures/figures.md',import.meta.url),'utf8');
 const result=await renderDocuments({letter,model:'# Model'}),html=result.letterHTML;
 assert.match(html,/href="#fig:contrast" class="figure-ref">Figure 1<\/a>/);
 assert.match(html,/href="#fig:rejection" class="figure-ref">Figure 2<\/a>/);
 assert.equal((html.match(/data-live-figure=/g)||[]).length,2);
 assert.equal((html.match(/data-figure-runtime>/g)||[]).length,1);
 const recipes=Array.from(html.matchAll(/<script type="application\/json" data-figure-recipe>([\s\S]*?)<\/script>/g),match=>JSON.parse(match[1]));
 assert.equal(recipes.length,2);assert.equal(recipes[0].schema,'draft.figure.contamination.v1');
 assert.equal(recipes[0].spec.settings.e0,.5);assert.equal(recipes[0].spec.settings.seed,1992);
 assert.equal(recipes[0].engineSHA256,recipes[1].engineSHA256);assert.match(recipes[0].engineSHA256,/^[a-f0-9]{64}$/);
 assert.deepEqual(recipes[0].grid,{from:0,to:1,step:.02,points:51});
 assert.match(html,/tabindex="0" role="region" aria-label="Figure 1\. Chart; scroll horizontally when needed"/);
 assert.match(html,/Change from explorer defaults/);assert.match(html,/0\.17 → 0\.5/);
 assert.ok(!html.match(/<article class="letter">([\s\S]*?)<\/article>/)[1].includes('{figure js:'));
});

test('Figure captions and alt text remain inert, and reader worker executes the same saved specification',async()=>{
 const spec={label:'fig:safe',alt:'Literal <img src=x onerror=1> $not_math$',caption:'Literal </script><script>alert(1)</script> {unsafe}',settings:{N:4,reps:100}};
 const result=await renderDocuments({letter:'# Public\n\n'+serializeFigureBlock(spec),model:'# Model'}),html=result.letterHTML;
 assert.ok(!html.includes('<script>alert(1)</script>'));assert.ok(html.includes('&lt;script&gt;'));
 const recipe=JSON.parse(html.match(/<script type="application\/json" data-figure-recipe>([\s\S]*?)<\/script>/)[1]);assert.equal(recipe.spec.alt,spec.alt);
 const runtime=html.match(/<script data-figure-runtime>([\s\S]*?)<\/script>/)[1];
 // Inspect and execute the actual embedded worker, without granting outside
 // requests or evaluating any text from a manuscript as code.
 const workerSource=runtime.match(/const workerCode=("(?:\\.|[^"\\])*");for/)[1],code=JSON.parse(workerSource);
 const messages=[],self={postMessage:value=>messages.push(value)};
 vm.runInNewContext(code,{self,structuredClone,console:{log(){}}});
 self.onmessage({data:{spec:recipe.spec,prefix:'safe'}});
 assert.equal(messages.length,1);assert.ok(messages[0].svg);assert.match(messages[0].svg,/safe-title/);
 assert.ok(messages[0].svg.includes('Literal &lt;img'));
 assert.ok(!/\beval\(|new Function\(/.test(code));
});

test('image and simulation Figures use one numbering sequence while literal examples remain text',async()=>{
 const image='{figure data:image/png;base64,aGVsbG8= | label:fig:image | alt:"An inert image fixture" | caption:"Image"}';
 const js=serializeFigureBlock({label:'fig:computed',settings:{N:4,reps:100}});
 const html=await markdownHTML(image+'\n\n'+js+'\n\nSee {ref fig:image} and {ref fig:computed}.');
 assert.match(html,/Figure 1\. Image/);assert.match(html,/Figure 2\. /);
 assert.match(html,/href="#fig:computed" class="figure-ref">Figure 2<\/a>/);
 await assert.rejects(markdownHTML('Missing {ref fig:absent}.'),/no matching label/);
 const literal=await markdownHTML('```text\n{figure js:contamination | unknown:1}\n```');assert.ok(!literal.includes('data-live-figure='));
 const unlabeled=await markdownHTML('{figure data:image/png;base64,aGVsbG8=}\n\n{figure data:image/png;base64,aGVsbG8=}');
 assert.equal((unlabeled.match(/alt=""/g)||[]).length,2);
});

test('rendered Figure values retain tail probabilities instead of the logarithmic drawing floor',async()=>{
 const spec={label:'fig:tail',chart:'pvalue',settings:{b0:1,b1:0,e0:1,e1:0,db:1,de:0,reps:100}};
 const out=await renderDocuments({letter:'# Public tail fixture\n\n'+serializeFigureBlock(spec),model:'# Model'});
 const saved=JSON.parse(out.letterHTML.match(/<script type="application\/json" data-figure-values>([\s\S]*?)<\/script>/)[1]);
 assert.equal(saved.type,'pvalue');
 for(const row of saved.data)for(const mode of [1,2])assert.ok(row[mode].every(p=>p>0&&p<1e-12));
 const table=out.letterHTML.match(/<details class="figure-data">([\s\S]*?)<\/details>/)[1];
 assert.ok(!table.includes('1e-12'));
 assert.ok(table.includes(Number(saved.data[0][1][1].toPrecision(4)).toString()));
});
