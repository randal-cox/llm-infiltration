import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {reviewerSource,markdownHTML,renderDocuments} from '../editor/renderer.mjs';

test('reviewer omission parsing rejects reversed, nested, incomplete and malformed regions',()=>{
  const start='<!-- reviewer:omit:start -->',end='<!-- reviewer:omit:end -->';
  for(const source of [end+'PRIVATE_FIXTURE'+start,start+'a'+start+'b'+end+'PRIVATE_FIXTURE'+end,start+'PRIVATE_FIXTURE',end,start+'PRIVATE_FIXTURE<!-- reviewer:omit:stop -->','<!-- reviewer:omit:Start -->PRIVATE_FIXTURE'+end]){
    for(const anonymous of [false,true])assert.throws(()=>reviewerSource(source,anonymous),/reviewer omission/i);
  }
  const source='Public A'+start+'PRIVATE_ONE'+end+'Public B'+start+'PRIVATE_TWO'+end+'Public C';
  assert.equal(reviewerSource(source,true),'Public APublic BPublic C');
  assert.equal(reviewerSource(source,false),'Public APRIVATE_ONEPublic BPRIVATE_TWOPublic C');
});

test('production renderer escapes raw HTML instead of creating executable elements',async()=>{
  const html=await markdownHTML('# Public fixture\n\n<script>window.PRIVATE_FIXTURE=1</script>\n\n<img src="x" onerror="alert(1)">\n\n<div onclick="alert(2)">Text</div>');
  assert.ok(!/<(?:script|img|div)\b/i.test(html));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('&lt;img'));
});

test('production renderer rejects active URLs and outside images, preserving safe reader links',async()=>{
  for(const source of ['[click](javascript:alert(1))','[click](javascript&#58;alert(1))','[click](data:text/html,example)','[click](file:///private/example)','![image](https://example.invalid/private.png)']){
    await assert.rejects(markdownHTML(source),/links must|images must/i);
  }
  const html=await markdownHTML('[source](https://doi.org/10.1371/journal.pcbi.1007128) and [equation](#eq:one)');
  assert.match(html,/href="https:\/\/doi.org\/10.1371\/journal.pcbi.1007128"/);
  assert.match(html,/href="#eq:one"/);
});

test('real compiled reviewer artifact excludes marked prose while preserving public equations and sources',async()=>{
  const model='# Model\n\nPublic text.\n\n<!-- reviewer:omit:start -->PRIVATE_FIXTURE\n\n{cite doi:10.1007/s10508-026-03580-5 | cue:"Cox & Sagarin, 2026"}\n<!-- reviewer:omit:end -->\n\n$$q_g=(1-c)r_{bg}+cr_{eg}$$ {#eq:mixture}';
  const out=await renderDocuments({letter:'# Public letter',model});
  assert.ok(out.simulatorHTML.includes('PRIVATE_FIXTURE'));
  assert.ok(!out.reviewerHTML.includes('PRIVATE_FIXTURE'));
  assert.ok(!/03580-5|\bsagarin\b|\brandal\b|\bcox\b/i.test(out.reviewerHTML));
  assert.ok(out.reviewerHTML.includes('eq:mixture'));
  for(const malformed of ['<!-- reviewer:omit:end -->PRIVATE_FIXTURE<!-- reviewer:omit:start -->','<!-- reviewer:omit:start -->a<!-- reviewer:omit:start -->b<!-- reviewer:omit:end -->PRIVATE_FIXTURE<!-- reviewer:omit:end -->']){
    await assert.rejects(renderDocuments({letter:'# Public letter',model:malformed}),/reviewer omission/i);
  }
});

test('work cues aid Markdown recognition without replacing resolved bibliographic metadata',async()=>{
  const model=await fs.readFile(new URL('../editor/seeds/model.md',import.meta.url),'utf8');
  const out=await renderDocuments({letter:'# Letter\n\n{cite doi:10.1007/s10508-026-03580-5 | cue:"Cox & Sagarin, 2026"}\n\n{cite endnote}',model});
  const article=out.letterHTML.match(/<article class="letter">[\s\S]*?<\/article>/)[0];
  assert.match(article,/Cox &amp; Sagarin, 2026<\/a>/);
  assert.ok(!article.includes('cue:'));
  assert.ok(article.includes('Can LLMs take psychological surveys?'));
});

test('one manuscript produces public and reviewer wording with omissions and third-party references',async()=>{
  const letter='# {anonymous public:"Our exploration" | review:"An exploration"}\n\n<!-- reviewer:omit:start -->BYLINE_FIXTURE<!-- reviewer:omit:end -->\n\n{anonymous public:"Our study" | review:"The study by Cox and Sagarin"} motivates this example. {cite doi:10.1007/s10508-026-03580-5 | cue:"Cox & Sagarin, 2026"}\n\n{anonymous public:"Available at [GitHub](https://github.com/randal-cox/llm-infiltration)." | review:"The simulator accompanies this submission."}\n\n{cite endnote}';
  const model='# Model\n\n{anonymous public:"PUBLIC_MODEL_AVAILABILITY" | review:"REVIEW_MODEL_AVAILABILITY"}';
  const out=await renderDocuments({letter,model});
  assert.match(out.letterHTML,/<title>Our exploration<\/title>/);assert.ok(out.letterHTML.includes('BYLINE_FIXTURE'));assert.ok(out.letterHTML.includes('https://github.com/randal-cox/llm-infiltration'));
  assert.match(out.reviewerLetterHTML,/<title>An exploration<\/title>/);assert.ok(!out.reviewerLetterHTML.includes('BYLINE_FIXTURE'));assert.ok(!out.reviewerLetterHTML.includes('https://github.com/randal-cox/llm-infiltration'));assert.ok(out.reviewerLetterHTML.includes('The study by Cox and Sagarin'));assert.ok(out.reviewerLetterHTML.includes('03580-5'));
  assert.match(out.reviewerLetterHTML,/href="simulation\.html"/);assert.ok(!out.reviewerLetterHTML.includes('href="simulator.html"'));
  assert.ok(out.simulatorHTML.includes('PUBLIC_MODEL_AVAILABILITY'));assert.ok(!out.simulatorHTML.includes('REVIEW_MODEL_AVAILABILITY'));assert.ok(out.reviewerHTML.includes('REVIEW_MODEL_AVAILABILITY'));assert.ok(!out.reviewerHTML.includes('PUBLIC_MODEL_AVAILABILITY'));
  for(const html of [out.letterHTML,out.reviewerLetterHTML,out.simulatorHTML,out.reviewerHTML])assert.ok(!html.includes('{anonymous'));
  await assert.rejects(renderDocuments({letter:'# Letter\n\n{anonymous public:"Only one variant"}',model:'# Model'}),/Audience wording/);
});

test('paper previews omit reader software chrome and select anonymous model wording',async()=>{
 const documents={letter:'# Public paper fixture\n\n{anonymous public:"Synthetic Author¹.\\n\\n¹ Example Institution" | review:""}\n\nA claim {cite doi:10.1111/j.1467-9280.1992.tb00038.x}.\n\n{cite endnote}',model:'# Model\n\n{anonymous public:"Public model wording." | review:"Reviewer model wording."}'};
 const result=await renderDocuments(documents);
 assert.ok(!result.letterHTML.includes('<footer>'));assert.ok(!result.letterHTML.includes('<summary>Software licenses</summary>'));assert.ok(!result.letterHTML.includes('requires author approval'));
 assert.ok(result.letterHTML.includes('access-settings="off"'));assert.ok(result.letterHTML.includes('data-software-notices'));
 assert.ok(result.letterHTML.includes('Synthetic Author¹'));assert.ok(!result.reviewerLetterHTML.includes('Synthetic Author¹'));
 assert.ok(result.reviewerModelHTML.includes('Reviewer model wording.'));assert.ok(!result.reviewerModelHTML.includes('Public model wording.'));
});
