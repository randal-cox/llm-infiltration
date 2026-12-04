import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {startEditor} from '../editor/server.mjs';
import {lineDiff} from '../editor/diff.mjs';
import {createPDF,pdfCapability} from '../editor/pdf.mjs';

const engine=process.env.BROWSER_ENGINE||'chromium',engines={chromium,firefox,webkit};
assert.ok(engines[engine]);
const root=path.resolve(import.meta.dirname,'..'),out=path.join(root,'test-results','editor',engine);await fs.mkdir(out,{recursive:true});
const temporary=await fs.mkdtemp(path.join(os.tmpdir(),'writing-desk-browser-'));
const seed={letter:'# Browser letter\n\nA public test paragraph.\n\n[A standalone explorer](simulator.html).\n\n$$x=1$$ {#eq:test}\n\nSee {ref eq:test}.\n\n{cite endnote}\n'+Array.from({length:35},(_,i)=>`\nPublic paragraph ${i+1} for preview scrolling.\n`).join(''),model:'# Model and assumptions\n\nTwo independent groups.\n\n$$k=1$$ {#eq:retention}\n'};
// Only synthetic documents enter this server. Keep native-provider diagnostics
// here: production responses must never expose subprocess output.
const pdfProvider={capability:pdfCapability,create:async html=>{
  try{return await createPDF(html);}catch(error){console.error('Synthetic native PDF failure:',error);throw error;}
}};
const editor=await startEditor({workspacePath:temporary,port:0,seedDocuments:seed,pdfProvider});
const browser=await engines[engine].launch({headless:true,...(engine==='chromium'&&process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true});
const errors=[],network=[];context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
await context.route(/^https?:\/\//,route=>{if(!route.request().url().startsWith(editor.url+'/')){network.push(route.request().url());return route.abort();}return route.continue();});
const page=await context.newPage(),saved=()=>page.waitForFunction(()=>document.getElementById('save-state').textContent.startsWith('Saved '),{},{timeout:15000});
async function state(){return (await fetch(editor.url+'/api/state',{headers:{'X-Editor-Token':editor.token}})).json();}
async function save(){await page.keyboard.press('ControlOrMeta+s');await saved();}
async function stableBookmark(frame,y){
  await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');
  await frame.waitForFunction(y=>Math.abs(scrollY-y)<2,y);
  // A newly ready preview can schedule an 80ms caret alignment. Observe the
  // bookmark throughout that interval, rather than accepting its initial value.
  const stable=await frame.evaluate(y=>new Promise(resolve=>{
    const end=performance.now()+200;let unchanged=true;
    const sample=()=>{unchanged=unchanged&&Math.abs(scrollY-y)<2;if(performance.now()>=end)resolve(unchanged);else requestAnimationFrame(sample);};sample();
  }),y);
  assert.ok(stable,'Reading bookmark moved after the caret-alignment debounce.');
}
async function audit(name){const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']).analyze();await fs.writeFile(path.join(out,`axe${name?'-'+name:''}.json`),JSON.stringify(result,null,2));assert.deepEqual(result.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)})),[]);}
async function exportFile(kind){
  await page.locator('#export').click();await page.locator('#export-kind').selectOption(kind);
  // The PDF provider has a 30s deadline. Observe its response first, with
  // headroom, so a provider failure cannot become a vague download timeout.
  let onDownload,downloadTimer;
  const downloadEvent=new Promise(resolve=>{onDownload=resolve;page.on('download',onDownload);});
  try{
    const [response]=await Promise.all([page.waitForResponse(response=>{const url=new URL(response.url());return url.pathname==='/api/export'&&url.searchParams.get('kind')===kind;},{timeout:40000}),page.locator('#download-export').click()]);
    if(!response.ok()){let detail;try{detail=(await response.json()).error;}catch{detail='The export request failed.';}assert.fail(`${kind} export failed (${response.status()}): ${detail}`);}
    const download=await Promise.race([downloadEvent,new Promise((_,reject)=>{downloadTimer=setTimeout(async()=>{let detail='No download event followed the successful response.';if(await page.locator('#export-error').isVisible())detail=await page.locator('#export-error').innerText();reject(new Error(`${kind} export: ${detail}`));},10000);})]);
    const target=path.join(out,download.suggestedFilename());await download.saveAs(target);return {download,target};
  }finally{clearTimeout(downloadTimer);page.off('download',onDownload);}
}
try{
  await page.goto(editor.url+'/editor.html');await saved();
  assert.equal(await page.locator('#letter-editor').inputValue(),seed.letter);
  assert.equal(await page.locator('#letter-editor').getAttribute('spellcheck'),'false');
  assert.equal(await page.locator('#letter-editor-host [data-cmd="bold"]').count(),1);
  assert.equal(await page.locator('#letter-editor-host').getByRole('button',{name:'Equation',exact:true}).count(),1);
  assert.equal(await page.locator('#preview-frame').getAttribute('sandbox'),'allow-scripts');
  // Embedded previews omit standalone controls, and can recover from an away/error navigation.
  await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');
  let preview=page.frames().find(frame=>frame.url().includes('/preview/letter?'));assert.equal(await preview.locator('.letter-nav').count(),0);
  assert.equal(await preview.getByRole('link',{name:'A standalone explorer'}).count(),0);assert.equal(await preview.getByText('A standalone explorer.').isVisible(),true);assert.ok(await preview.locator('a[href^="#"]').count()>0);
  const previewURL=preview.url(),[explorer]=await Promise.all([page.waitForEvent('popup'),page.locator('#open-explorer').click()]);await explorer.waitForLoadState();assert.ok(explorer.url().includes('/preview/simulator?'));await explorer.locator('#b0').waitFor();assert.equal(await explorer.locator('a[href="letter.html"],a[href$="/letter.html"]').count(),0);await explorer.close();assert.equal(preview.url(),previewURL);
  await preview.evaluate(url=>{const link=document.createElement('a');link.href=url;link.textContent='Broken local link';document.body.append(link);link.click();},editor.url+'/missing-preview');
  await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Unavailable');assert.equal(await page.locator('#reload-preview').isEnabled(),true);
  await page.locator('#reload-preview').click();await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');
  // Recovery updates automatically; whitespace and repeated edits create no immutable version until Save.
  await page.locator('#letter-editor').fill(seed.letter+' ');assert.equal(await page.locator('#save').isEnabled(),true);await page.waitForTimeout(1100);assert.equal((await state()).revision,1);
  await page.locator('#letter-editor').fill(seed.letter);await saved();
  await page.locator('#letter-editor').evaluate(el=>{const start=el.value.indexOf('public');el.focus();el.setSelectionRange(start,start+6);});await page.locator('#letter-editor-host [data-cmd="bold"]').click();await save();assert.ok((await state()).documents.letter.includes('**public**'));
  const beforeTyping=await state();
  // Two independent buffers survive tab changes without creating durable versions.
  const letter=seed.letter+'\nA saved addition.\n';await page.locator('#letter-editor').fill(letter);
  assert.match(await page.locator('#preview-state').innerText(),/out of date/);
  await page.locator('#model-tab').click();const model=seed.model+'\nA model addition.\n';await page.locator('#model-editor').fill(model);
  await page.locator('#letter-tab').click();assert.equal(await page.locator('#letter-editor').inputValue(),letter);await page.waitForTimeout(1100);
  assert.equal((await state()).revision,beforeTyping.revision);assert.equal(await page.locator('#recovery-state').isVisible(),true);assert.equal(await page.locator('#export').isDisabled(),true);await save();
  assert.deepEqual((await state()).documents,{letter,model});
  // A slower acknowledgement must never replace text typed during that save.
  let delayed=false;
  await page.route('**/api/save',async route=>{if(!delayed){delayed=true;await new Promise(resolve=>setTimeout(resolve,450));}await route.continue();});
  await page.locator('#letter-editor').fill(letter+'First in flight.\n');await page.keyboard.press('ControlOrMeta+s');
  await page.waitForFunction(()=>document.getElementById('save-state').textContent==='Saving…');
  const newest=letter+'Second, newer draft.\n';await page.locator('#letter-editor').fill(newest);
  await page.waitForFunction(()=>document.getElementById('save-state').textContent==='Unsaved changes');assert.match((await state()).documents.letter,/First in flight/);await page.waitForTimeout(1100);assert.match((await state()).documents.letter,/First in flight/);await save();
  await page.waitForFunction(value=>document.getElementById('letter-editor').value===value,newest);
  assert.equal((await state()).documents.letter,newest);await page.unroute('**/api/save');
  // Saving while writing follows the current passage. A save from outside the
  // writing panel instead preserves the reader's independently chosen bookmark.
  await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');
  preview=page.frames().find(frame=>frame.url().includes('/preview/letter?'));
  await preview.evaluate(()=>scrollTo(0,0));await preview.waitForFunction(()=>scrollY===0);
  const following=newest+'\nKeep the preview position.\n';
  await page.locator('#letter-editor').fill(following);
  let navigation=page.waitForEvent('framenavigated',frame=>frame.url().includes('/preview/letter?'));
  await save();await navigation;
  await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');
  preview=page.frames().find(frame=>frame.url().includes('/preview/letter?'));
  await preview.waitForFunction(()=>Array.from(document.querySelectorAll('article.letter p')).some(element=>{const rect=element.getBoundingClientRect();return element.textContent==='Keep the preview position.'&&rect.bottom>0&&rect.top<innerHeight;}));
  await page.locator('#letter-editor').fill(following+'\nA later bookmark edit.\n');
  await page.locator('#versions').focus();
  // Let the input's 80ms caret-alignment debounce finish before deliberately
  // setting a different reading position. That alignment is expected behavior.
  await page.waitForTimeout(120);
  await preview.evaluate(()=>scrollTo(0,500));await preview.waitForFunction(()=>scrollY===500);
  await preview.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  navigation=page.waitForEvent('framenavigated',frame=>frame.url().includes('/preview/letter?'));
  await page.locator('#save').click();await saved();await navigation;
  preview=page.frames().find(frame=>frame.url().includes('/preview/letter?'));await stableBookmark(preview,500);
  await Promise.all([page.waitForEvent('framenavigated',frame=>frame.url().includes('/preview/model?')),page.locator('#model-tab').click()]);
  await Promise.all([page.waitForEvent('framenavigated',frame=>frame.url().includes('/preview/letter?')),page.locator('#letter-tab').click()]);
  preview=page.frames().find(frame=>frame.url().includes('/preview/letter?'));await stableBookmark(preview,500);
  // Citation selection uses the bundled record list and writes a compilable marker.
  await page.locator('#letter-editor').focus();await page.locator('#letter-editor').evaluate(el=>el.setSelectionRange(el.value.length,el.value.length));
  await page.locator('#letter-editor-host [data-cmd="citation"]').click();
  const workSelect=page.locator('#letter-editor-host dialog[open] select').first(),citationId='doi:10.1007/s10508-026-03580-5';
  await workSelect.selectOption(citationId);await audit('citation');await page.locator('#letter-editor-host dialog[open] button[type="submit"]').click();await save();
  assert.ok((await state()).documents.letter.includes(citationId));assert.equal((await state()).preview.error,null);
  assert.match((await state()).documents.letter,/cue:"Cox & Sagarin, 2026"/);
  await page.locator('#letter-editor').evaluate((el,id)=>{el.focus();const start=el.value.indexOf('{cite '+id);el.setSelectionRange(start+6,start+6);el.dispatchEvent(new Event('select'));},citationId);
  await page.locator('#letter-editor-host [data-cmd="edit"]').click();await page.getByLabel(/Page or section/).fill('12');await page.locator('#letter-editor-host dialog[open] button[type="submit"]').click();await save();assert.match((await state()).documents.letter,/cue:"Cox & Sagarin, 2026"/);
  // The reused equation widget writes through the same input/explicit-save path.
  await page.locator('#letter-editor').focus();await page.locator('#letter-editor').evaluate(el=>el.setSelectionRange(el.value.length,el.value.length));
  await page.locator('#letter-editor-host').getByRole('button',{name:'Equation',exact:true}).click();
  await page.locator('.di-equation-dialog textarea').fill('y=2');
  assert.equal(await page.locator('.di-eq-shown').getAttribute('role'),'group');
  for(const key of await page.locator('.di-equation-dialog button[data-snippet]').all())assert.ok((await key.getAttribute('aria-label')).includes((await key.innerText()).trim()));
  await audit('equation');await page.screenshot({path:path.join(out,'equation-dialog.png')});
  await page.keyboard.press('ControlOrMeta+s');await saved();assert.match((await state()).documents.letter,/y=2/);
  // An invalid equation is still saved, but cannot yield a current HTML export.
  const good=(await state()).documents.letter;await page.locator('#letter-editor').fill(good+'\nLong source line: '+'abcdefgh '.repeat(180)+'\n\n$$\\unknowncommand{x}$$\n');await save();
  assert.match(await page.locator('#preview-state').innerText(),/out of date/);assert.equal(await page.locator('#preview-error').isVisible(),true);
  await page.locator('#export').click();await page.locator('#export-kind').selectOption('letter');assert.equal(await page.locator('#download-export').isDisabled(),true);
  await page.locator('#export-kind').selectOption('letter-md');assert.equal(await page.locator('#download-export').isDisabled(),false);await page.locator('[data-close="export-dialog"]').click();
  // Comparison is read-only; restore creates a new version instead of deleting history.
  const beforeHistory=await state();await page.locator('#versions').click();await page.locator('#version-list').selectOption('1');
  await page.waitForFunction(()=>document.getElementById('version-diff').textContent.includes('unknowncommand'));assert.match(await page.locator('#diff-summary').innerText(),/added/);assert.match(await page.locator('#version-diff').innerText(),/unknowncommand/);
  const diffText=await page.locator('#version-diff').innerText();await page.locator('#wrap-lines').uncheck();assert.ok(await page.locator('#version-diff').evaluate(el=>el.scrollWidth>el.clientWidth+100));await page.locator('#version-diff').focus();await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>document.getElementById('version-diff').scrollLeft>0);assert.equal(await page.locator('#version-diff').innerText(),diffText);await page.locator('#wrap-lines').check();
  assert.equal((await state()).revision,beforeHistory.revision,'Viewing a diff mutated history');
  const restoration=page.waitForResponse(response=>response.url()===editor.url+'/api/restore'&&response.request().method()==='POST');
  await page.locator('#restore-version').click();const restoreResponse=await restoration;assert.equal(restoreResponse.status(),200);
  await page.locator('#versions-dialog').waitFor({state:'hidden'});await saved();const restored=await state();assert.ok(restored.revision>beforeHistory.revision);assert.deepEqual(restored.documents,seed);
  const md=await exportFile('letter-md');assert.equal(await fs.readFile(md.target,'utf8'),seed.letter);
  const html=await exportFile('reviewer');assert.equal(html.download.suggestedFilename(),'simulation.html');assert.ok(!/(randal|sagarin|\bcox\b|03580-5)/i.test(await fs.readFile(html.target,'utf8')));
  if((await state()).pdf?.available){const pdf=await exportFile('pdf');assert.equal(pdf.download.suggestedFilename(),'letter.pdf');assert.equal((await fs.readFile(pdf.target)).subarray(0,5).toString(),'%PDF-');}
  assert.equal(await page.locator('#export-state').isVisible(),true);
  // A reload offers the intact browser draft without replacing the saved text or creating a version.
  const recoveryText=seed.letter+'\nRecover this unsaved edit.\n';await page.locator('#letter-editor').fill(recoveryText);
  const acceptDialog=dialog=>dialog.accept();page.on('dialog',acceptDialog);await page.reload();page.off('dialog',acceptDialog);
  await page.locator('#recovery').waitFor({state:'visible'});assert.equal(await page.locator('#letter-editor').isDisabled(),true);
  assert.equal((await state()).documents.letter,seed.letter);await page.locator('#recover-draft').click();assert.equal(await page.locator('#letter-editor').inputValue(),recoveryText);assert.equal((await state()).documents.letter,seed.letter);await save();assert.equal((await state()).documents.letter,recoveryText);
  // Concurrent writer conflicts preserve this window's draft and all saved versions.
  const other=await context.newPage();await other.goto(editor.url+'/editor.html');await other.waitForFunction(()=>document.getElementById('save-state').textContent.startsWith('Saved '));
  await page.locator('#letter-editor').fill(seed.letter+'\nFirst window saves.\n');await other.locator('#letter-editor').fill(seed.letter+'\nOther window draft.\n');
  assert.equal(await page.evaluate(()=>Object.keys(localStorage).filter(key=>key.includes(':draft:')).length),2,'Concurrent drafts shared a recovery slot');
  await page.keyboard.press('ControlOrMeta+s');await saved();
  await other.keyboard.press('ControlOrMeta+s');await other.locator('#conflict').waitFor({state:'visible'});
  assert.match(await other.locator('#letter-editor').inputValue(),/Other window draft/);
  assert.match((await state()).documents.letter,/First window saves/);
  await other.locator('#keep-draft').click();await other.waitForFunction(()=>document.getElementById('save-state').textContent.startsWith('Saved '));assert.match((await state()).documents.letter,/Other window draft/);await other.close();
  await page.reload();await saved();
  // Top-level print view is a real rendered letter, without exposing editor credentials.
  const [printView]=await Promise.all([page.waitForEvent('popup'),page.locator('#print').click()]);await printView.waitForLoadState();assert.ok(printView.url().includes('/preview/letter?'));assert.equal(await printView.locator('.letter-nav button').count(),1);assert.equal(await printView.locator('a[href*="simulator.html"]').count(),0);await printView.close();
  await audit('');
  for(const width of [390,768,1280,2560]){await page.setViewportSize({width,height:900});await page.waitForTimeout(50);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Editor page overflows at '+width);await page.screenshot({path:path.join(out,`writing-desk-${width}.png`)});}
  // Diff signs are structural, including a bounded large-input path.
  const diff=lineDiff('unchanged\nold\ntail','unchanged\nnew\ntail');assert.equal(diff.added,1);assert.equal(diff.removed,1);assert.ok(lineDiff('a\nb','c\nd',{maxCells:1}).simplified);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log(`Writing desk browser checks passed (${engine}): reused formatting/citation/equation widgets, dual buffers, save races, scroll retention, stale previews, diff/restore, exports, draft recovery, conflicts, print view, accessibility and four widths.`);
}finally{await context.close();await browser.close();await editor.close();await fs.rm(temporary,{recursive:true,force:true});}
