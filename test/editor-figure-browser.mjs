import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {startEditor} from '../editor/server.mjs';
import {FIGURE_DEFAULTS,parseFigureBlocks,serializeFigureBlock} from '../src/js-figure.mjs';
import {audienceBlocks,selectAudience} from '../src/audience-text.mjs';

const engine=process.env.BROWSER_ENGINE||'chromium',engines={chromium,firefox,webkit};
assert.ok(engines[engine]);
const output=path.resolve(import.meta.dirname,'../test-results/editor-figures',engine);
await fs.mkdir(output,{recursive:true});
const workspace=await fs.mkdtemp(path.join(os.tmpdir(),'writing-desk-figures-'));
const seed={letter:'# Figure writing fixture\n\n{anonymous public:"Author wording" | review:"Reviewer wording"}\n\nThe original sentence stays here. The revised sentence changes here.\n',model:'# Public model fixture\n\nTwo independent groups.\n'};
const baseline={...seed,letter:seed.letter.replace('revised sentence','earlier sentence')},baselineFiles={};
await fs.mkdir(path.join(workspace,'baselines'));
for(const name of ['letter','model']){const file='initial-assistant-'+name+'.md';await fs.writeFile(path.join(workspace,'baselines',file),baseline[name]);baselineFiles[file]={sha256:createHash('sha256').update(baseline[name]).digest('hex')};}
await fs.writeFile(path.join(workspace,'baselines','manifest.json'),JSON.stringify({schema:'contamination.manuscript-baseline.v1',originRevision:1,files:baselineFiles}));
const pdfInputs=[];let failPDF=false;
const editor=await startEditor({workspacePath:workspace,port:0,seedDocuments:seed,pdfProvider:{capability:()=>({available:true}),create:html=>{if(failPDF)throw new Error('Synthetic PDF provider failure.');pdfInputs.push(html);return Buffer.from('%PDF-1.7\nPublic UI fixture only.\n');}}});
const browser=await engines[engine].launch({headless:true,...(engine==='chromium'&&process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
const context=await browser.newContext({viewport:{width:1280,height:1000},acceptDownloads:true});
const errors=[],external=[];context.on('page',page=>page.on('pageerror',error=>errors.push(error.message)));
await context.route(/^https?:\/\//,route=>{if(!route.request().url().startsWith(editor.url+'/')){external.push(route.request().url());return route.abort();}return route.continue();});
const page=await context.newPage(),source=page.locator('#letter-editor');
const figureButton=()=>page.locator('#letter-editor-host').getByRole('button',{name:'Figure',exact:true});
const dialog=()=>page.locator('.figure-dialog');
async function current(){return (await fetch(editor.url+'/api/state',{headers:{'X-Editor-Token':editor.token}})).json();}
async function save(){await page.keyboard.press('ControlOrMeta+s');await page.waitForFunction(()=>document.getElementById('save-state').textContent.startsWith('Saved '));}
async function atEnd(){await source.evaluate(element=>{element.focus();element.setSelectionRange(element.value.length,element.value.length);});}
async function atFigure(index){await source.evaluate((element,start)=>{element.focus();element.setSelectionRange(start+9,start+9);},parseFigureBlocks(await source.inputValue())[index].start);}
async function open(){await figureButton().click();await dialog().waitFor();}
async function audit(name){const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']).analyze();await fs.writeFile(path.join(output,'axe-'+name+'.json'),JSON.stringify(result,null,2));assert.deepEqual(result.violations.map(violation=>({id:violation.id,targets:violation.nodes.map(node=>node.target)})),[]);}
async function download(kind){await page.locator('#export').click();await page.locator('#export-kind').selectOption(kind);const [result]=await Promise.all([page.waitForEvent('download'),page.locator('#download-export').click()]);const target=path.join(output,result.suggestedFilename());await result.saveAs(target);return {name:result.suggestedFilename(),text:await fs.readFile(target,'utf8')};}
try{
  await page.goto(editor.url+'/editor.html');await page.waitForFunction(()=>document.getElementById('save-state').textContent.startsWith('Saved '));
  await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');
  await page.locator('#preview-original').click();await page.locator('#original-state').filter({hasText:'Original version 1'}).waitFor();
  let initialPreview=page.frames().find(frame=>frame.url().includes('/preview/letter?'));
  const unchanged=await initialPreview.locator('mark.original-wording').allTextContents();assert.ok(unchanged.join('|').includes('The original sentence stays here'));assert.ok(!unchanged.join('|').includes('revised'));
  assert.equal((await current()).revision,1);await page.locator('#preview-original').click();assert.equal(await initialPreview.locator('mark.original-wording').count(),0);
  assert.equal(await page.locator('#preview-sync').count(),0);
  await page.locator('#preview-anonymous').click();await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');
  initialPreview=page.frames().find(frame=>frame.url().includes('/preview/letter?'));assert.ok(initialPreview.url().includes('audience=review'));assert.ok((await initialPreview.locator('article.letter').innerText()).includes('Reviewer wording'));assert.ok(!(await initialPreview.locator('article.letter').innerText()).includes('Author wording'));
  await page.locator('#preview-original').click();await page.locator('#original-state').filter({hasText:'Original version 1'}).waitFor();await page.locator('#preview-original').click();
  await page.locator('#preview-anonymous').click();await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');
  await atEnd();await open();
  await dialog().getByLabel('Label',{exact:true}).fill('fig:contrast');
  await dialog().getByLabel('Caption',{exact:true}).fill('A "quoted" caption | a shared {figure}');
  await dialog().getByLabel('Alt text',{exact:true}).fill('Two contrasts across the infiltration range.');
  await dialog().locator('.jsfig-details summary').click();
  await dialog().getByLabel('Credit',{exact:true}).fill('Public test author');
  await dialog().getByLabel('Licence',{exact:true}).fill('CC BY 4.0');
  await dialog().getByLabel('Source',{exact:true}).fill('https://example.org/figure');
  await dialog().getByLabel('Alignment',{exact:true}).selectOption('right');
  await dialog().getByLabel('Width',{exact:true}).selectOption('half');
  await dialog().getByLabel('Let the text wrap around it',{exact:true}).check();
  await dialog().getByLabel('Exogenous men (r_e0)',{exact:true}).fill('0.50512345');
  assert.equal(await source.inputValue(),seed.letter);assert.equal((await current()).revision,1);
  assert.match(await dialog().locator('.jsfig-changes').innerText(),/0\.50512345/);
  await dialog().getByLabel('Human men (r_b0)',{exact:true}).fill('1.5');
  assert.equal(await dialog().getByRole('button',{name:'Apply',exact:true}).isDisabled(),true);assert.match(await dialog().locator('[role="alert"]').innerText(),/between 0 and 1/);
  await dialog().getByLabel('Human men (r_b0)',{exact:true}).fill(String(FIGURE_DEFAULTS.settings.b0));
  await audit('figure-desktop');await page.screenshot({path:path.join(output,'figure-desktop.png')});
  await page.setViewportSize({width:390,height:900});await audit('figure-phone');assert.ok(await dialog().evaluate(element=>element.scrollWidth<=element.clientWidth+1));await page.screenshot({path:path.join(output,'figure-phone.png')});await page.setViewportSize({width:1280,height:1000});
  for(const width of [768,2560]){await page.setViewportSize({width,height:1000});await page.waitForTimeout(50);assert.equal(await dialog().count(),1);assert.ok(await dialog().evaluate(element=>element.scrollWidth<=element.clientWidth+1));await page.screenshot({path:path.join(output,'figure-'+width+'.png')});}await page.setViewportSize({width:1280,height:1000});
  await dialog().getByRole('button',{name:'Apply',exact:true}).click();
  let figures=parseFigureBlocks(await source.inputValue());assert.equal(figures.length,1);assert.equal(figures[0].spec.settings.e0,.50512345);assert.equal(figures[0].spec.label,'fig:contrast');assert.equal(figures[0].spec.wrap,true);assert.equal(figures[0].spec.credit,'Public test author');assert.ok(!figures[0].raw.includes('\n'));assert.ok(!figures[0].raw.includes('{js_figure'));
  assert.equal((await current()).revision,1);await save();assert.equal(parseFigureBlocks((await current()).documents.letter)[0].spec.settings.e0,.50512345);
  await atFigure(0);await open();
  assert.equal(await dialog().getByLabel('Exogenous men (r_e0)',{exact:true}).inputValue(),'0.50512345');
  await dialog().getByLabel('Exogenous men (r_e0)',{exact:true}).fill('.2');await dialog().getByRole('button',{name:'Reset figure settings',exact:true}).click();
  assert.equal(await dialog().getByLabel('Exogenous men (r_e0)',{exact:true}).inputValue(),String(FIGURE_DEFAULTS.settings.e0));assert.equal(await dialog().getByLabel('Caption',{exact:true}).inputValue(),'A "quoted" caption | a shared {figure}');assert.equal(await dialog().getByLabel('Label',{exact:true}).inputValue(),'fig:contrast');
  const beforeCancel=await source.inputValue();await page.keyboard.press('Escape');assert.equal(await source.inputValue(),beforeCancel);assert.equal(await figureButton().evaluate(element=>element===document.activeElement),true);
  await atEnd();await open();await dialog().getByLabel('Label',{exact:true}).fill('fig:contrast');assert.equal(await dialog().getByRole('button',{name:'Apply',exact:true}).isDisabled(),true);
  await dialog().getByLabel('Label',{exact:true}).fill('fig:second');await dialog().getByLabel('Alt text',{exact:true}).fill('Directional rejection frequencies across infiltration levels.');await dialog().getByLabel('Chart',{exact:true}).selectOption('negative');await dialog().getByLabel('Incoming records (N)',{exact:true}).fill('202');await dialog().getByLabel('Samples per point',{exact:true}).fill('500');await dialog().getByLabel('Exogenous men (r_e0)',{exact:true}).fill('.12');await dialog().getByRole('button',{name:'Apply',exact:true}).click();
  figures=parseFigureBlocks(await source.inputValue());assert.equal(figures[0].spec.settings.e0,.50512345);assert.equal(figures[1].spec.settings.e0,.12);await save();
  await atEnd();await open();await dialog().getByLabel('Figure source',{exact:true}).selectOption('image');await dialog().getByLabel('Label',{exact:true}).fill('fig:image');
  const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  await dialog().getByLabel('Image (PNG or JPEG)',{exact:true}).setInputFiles({name:'public-pixel.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await dialog().locator('.jsfig-image-preview').waitFor({state:'visible'});
  assert.equal(await dialog().locator('.jsfig-parameters').isVisible(),false);await dialog().getByLabel('Alt text',{exact:true}).fill('A public one-pixel test image.');await dialog().getByLabel('Caption',{exact:true}).fill('A normal image figure.');await audit('image');await dialog().getByRole('button',{name:'Apply',exact:true}).click();
  figures=parseFigureBlocks(await source.inputValue());assert.equal(figures.length,3);assert.equal(figures[2].spec.renderer,'image');assert.equal(figures[2].spec.src,'data:image/png;base64,'+png);assert.equal(figures[2].spec.settings,undefined);await save();
  await atFigure(2);await open();assert.equal(await dialog().getByLabel('Figure source',{exact:true}).inputValue(),'image');assert.equal(await dialog().getByLabel('Caption',{exact:true}).inputValue(),'A normal image figure.');await dialog().getByRole('button',{name:'Cancel',exact:true}).click();
  // The published preview numbers both kinds, keeps references/alt/provenance,
  // and preserves the saved recipe without reader controls.
  await source.fill((await source.inputValue())+'\n\nSee {ref fig:contrast}, {ref fig:second}, and {ref fig:image}.\n');await save();
  await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');
  let preview=page.frames().find(frame=>frame.url().includes('/preview/letter?'));
  for(const [label,number] of [['contrast',1],['second',2],['image',3]]){assert.match(await preview.locator('[id="fig:'+label+'"] figcaption').innerText(),new RegExp('^Figure '+number+'\\s'));assert.equal(await preview.locator('a.figure-ref[href="#fig:'+label+'"]').innerText(),'Figure '+number);}
  assert.equal(await preview.locator('[id="fig:image"] img').getAttribute('alt'),'A public one-pixel test image.');assert.match(await preview.locator('[id="fig:contrast"] .figure-caption-text').innerText(),/Public test author/);
  assert.equal(await preview.locator('.document-figures > figure').count(),3);assert.equal(await preview.locator('a.figure-thumbnail:visible').count(),0);
  const thumbnails=async enabled=>{await page.locator('#preview-thumbnails').click();await preview.waitForFunction(value=>document.documentElement.dataset.figureThumbnails===value,enabled?'on':'off');};
  await thumbnails(true);assert.equal(await preview.locator('a.figure-thumbnail:visible').count(),3);
  const reference=preview.locator('a.figure-ref[href="#fig:second"]');await reference.focus();await preview.locator('.figure-hover-preview').waitFor({state:'visible'});assert.match(await preview.locator('.figure-hover-preview').innerText(),/Figure 2/);await page.keyboard.press('Escape');await preview.locator('.figure-hover-preview').waitFor({state:'hidden'});
  await reference.click();assert.ok(await preview.locator('[id="fig:second"]').evaluate(figure=>figure.getBoundingClientRect().top<innerHeight&&figure.getBoundingClientRect().bottom>0));
  await thumbnails(false);assert.equal(await preview.locator('a.figure-thumbnail:visible').count(),0);
  await atFigure(0);await source.press('ArrowRight');await page.waitForTimeout(150);assert.ok(await preview.locator('[id="fig:contrast"]').evaluate(figure=>figure.getBoundingClientRect().top<innerHeight&&figure.getBoundingClientRect().bottom>0));
  const figure=preview.locator('[id="fig:second"]'),recipeBefore=await figure.locator('[data-figure-recipe]').textContent(),dataBefore=await figure.locator('[data-figure-values]').textContent();
  assert.equal(await preview.locator('.document-figure button, .figure-parameters, .figure-data').count(),0);
  assert.match(await preview.locator('[id="fig:contrast"] svg desc').textContent(),/Two contrasts across the infiltration range/);
  assert.match(await figure.locator('svg desc').textContent(),/Directional rejection frequencies/);
  await thumbnails(true);await thumbnails(false);
  assert.equal(await figure.locator('[data-figure-recipe]').textContent(),recipeBefore);assert.equal(await figure.locator('[data-figure-values]').textContent(),dataBefore);
  await audit('rendered-figures');
  // Paired Figures may share a label because only one audience is rendered.
  // Edit a decoded JSON field, preserving its sibling literal byte for byte.
  const publicFigure='{figure js:contamination | label:fig:one | N:4 | reps:100 | credit:PUBLIC_CREATOR}',reviewFigure='{figure js:contamination | label:fig:one | N:4 | reps:100}';
  const publicText='Public intro 😀 "quoted" \\word.\n'+publicFigure+'\nPublic tail.',reviewText='Reviewer intro 😀 "quoted" \\word.\n'+reviewFigure+'\nReviewer tail.';
  const reviewJSON=JSON.stringify(reviewText).replace('intro','\\u0069ntro');
  const paired='😀 Prefix.\n{anonymous \n review:'+reviewJSON+'\n | public:'+JSON.stringify(publicText)+'}\n';
  const outer=serializeFigureBlock({...FIGURE_DEFAULTS,id:'outer',label:'fig:outer',credit:'OUTER_CREATOR',settings:{...FIGURE_DEFAULTS.settings,N:4,reps:100}}),contextFixture='# Audience figure fixture\n\n'+paired+'\n'+outer+'\n';
  await source.fill(contextFixture);assert.equal(parseFigureBlocks(contextFixture).length,1);
  await source.evaluate(element=>{element.focus();const at=element.value.lastIndexOf('{figure')+9;element.setSelectionRange(at,at);});await open();assert.equal(await dialog().getByLabel('Credit',{exact:true}).count(),1);
  await dialog().getByLabel('Incoming records (N)',{exact:true}).fill('8');await dialog().getByRole('button',{name:'Apply',exact:true}).click();
  let contextual=await source.inputValue(),pair=audienceBlocks(contextual)[0],oldPair=audienceBlocks(contextFixture)[0];assert.equal(contextual.slice(pair.start,pair.end),contextFixture.slice(oldPair.start,oldPair.end));
  const outerRaw=parseFigureBlocks(contextual)[0].raw;
  async function atWording(audience){const text=await source.inputValue(),block=audienceBlocks(text)[0],range=block.fields[audience],position=text.indexOf('label:fig:one',range.start)+7;assert.ok(position>range.start&&position<range.end);await source.evaluate((element,at)=>{element.focus();element.setSelectionRange(at,at);},position);return {text,range,raw:text.slice(range.start,range.end)};}
  const beforeReview=await atWording('review'),publicRange=audienceBlocks(beforeReview.text)[0].fields.public,publicLiteral=beforeReview.text.slice(publicRange.start,publicRange.end);
  await open();assert.match(await dialog().getByRole('heading').first().innerText(),/Reviewer wording/);await dialog().locator('.jsfig-details summary').click();assert.equal(await dialog().getByLabel('Credit',{exact:true}).inputValue(),'');
  await dialog().getByLabel('Incoming records (N)',{exact:true}).fill('6');await dialog().getByLabel('Caption',{exact:true}).fill('Reviewed "caption" {with braces}');await dialog().getByRole('button',{name:'Apply',exact:true}).click();
  contextual=await source.inputValue();pair=audienceBlocks(contextual)[0];assert.equal(contextual.slice(pair.fields.public.start,pair.fields.public.end),publicLiteral);assert.equal(parseFigureBlocks(contextual)[0].raw,outerRaw);assert.equal(parseFigureBlocks(selectAudience(contextual,'review'))[0].spec.settings.N,6);assert.equal(parseFigureBlocks(selectAudience(contextual,'public'))[0].spec.settings.N,4);
  const beforePublic=await atWording('public'),reviewRange=audienceBlocks(beforePublic.text)[0].fields.review,reviewLiteral=beforePublic.text.slice(reviewRange.start,reviewRange.end);
  await open();assert.match(await dialog().getByRole('heading').first().innerText(),/Public wording/);await dialog().locator('.jsfig-details summary').click();assert.equal(await dialog().getByLabel('Credit',{exact:true}).inputValue(),'PUBLIC_CREATOR');
  await dialog().getByLabel('Incoming records (N)',{exact:true}).fill('10');await dialog().getByLabel('Caption',{exact:true}).fill('Public only caption');await dialog().getByRole('button',{name:'Apply',exact:true}).click();
  contextual=await source.inputValue();pair=audienceBlocks(contextual)[0];assert.equal(contextual.slice(pair.fields.review.start,pair.fields.review.end),reviewLiteral);assert.equal(parseFigureBlocks(contextual)[0].raw,outerRaw);await save();
  const pairedReview=await download('reviewer-letter');assert.ok(pairedReview.text.includes('Reviewed'));assert.ok(pairedReview.text.includes('OUTER_CREATOR'));assert.ok(!pairedReview.text.includes('PUBLIC_CREATOR'));assert.ok(!pairedReview.text.includes('Public only caption'));
  const publicBeforeInsert=contextual.slice(pair.fields.public.start,pair.fields.public.end);await source.evaluate((element,at)=>{element.focus();element.setSelectionRange(at,at);},pair.fields.review.end-1);await open();assert.match(await dialog().getByRole('heading').first().innerText(),/Reviewer wording/);await dialog().getByLabel('Label',{exact:true}).fill('fig:review-added');await dialog().getByRole('button',{name:'Apply',exact:true}).click();const withInserted=await source.inputValue(),insertedPair=audienceBlocks(withInserted)[0];assert.equal(withInserted.slice(insertedPair.fields.public.start,insertedPair.fields.public.end),publicBeforeInsert);assert.equal(parseFigureBlocks(selectAudience(withInserted,'review')).length,3);assert.equal(parseFigureBlocks(selectAudience(withInserted,'public')).length,2);
  const reviewOnly=contextual.slice(0,pair.fields.review.start)+JSON.stringify(pair.values.review.replace('label:fig:one','label:fig:review-only'))+contextual.slice(pair.fields.review.end);
  await source.fill(reviewOnly);await atEnd();await open();await dialog().getByLabel('Label',{exact:true}).fill('fig:review-only');assert.equal(await dialog().getByRole('button',{name:'Apply',exact:true}).isDisabled(),true);assert.match(await dialog().locator('[role="alert"]').innerText(),/unique label/);await dialog().getByRole('button',{name:'Cancel',exact:true}).click();
  const inside=audienceBlocks(reviewOnly)[0].start+3;await source.evaluate((element,at)=>{element.focus();element.setSelectionRange(at,at);},inside);await figureButton().click();await page.waitForFunction(()=>document.getElementById('message').textContent.includes('inside one public or reviewer wording field'));assert.equal(await dialog().count(),0);assert.equal(await source.inputValue(),reviewOnly);
  const autoFixture=contextFixture.replaceAll('label:fig:one','label:fig:figure-1');await source.fill(autoFixture);await atEnd();await open();assert.equal(await dialog().getByLabel('Label',{exact:true}).inputValue(),'fig:figure-2');assert.equal(await page.locator('#message').isVisible(),false);await dialog().getByRole('button',{name:'Cancel',exact:true}).click();
  const four=Array.from({length:4},(_,index)=>serializeFigureBlock({...FIGURE_DEFAULTS,id:'bounded-'+index,label:'fig:bounded-'+index})).join('\n\n');await source.fill(seed.letter+'\n'+four);await atEnd();await open();assert.equal(await dialog().getByRole('button',{name:'Apply',exact:true}).isDisabled(),true);assert.match(await dialog().locator('[role="alert"]').innerText(),/at most 4/);await dialog().getByRole('button',{name:'Cancel',exact:true}).click();
  const malformed=seed.letter+'\n{figure js:contamination | unknown:1}';await source.fill(malformed);await atEnd();await figureButton().click();await page.locator('#message').waitFor({state:'visible'});assert.equal(await dialog().count(),0);assert.equal(await source.inputValue(),malformed);assert.match(await page.locator('#message').innerText(),/Unknown/);
  await source.fill(seed.letter);await save();
  const reviewer=await download('reviewer-letter');assert.equal(reviewer.name,'letter-review.html');assert.ok(reviewer.text.includes('Reviewer wording'));assert.ok(!reviewer.text.includes('Author wording'));
  const pdf=await download('reviewer-pdf');assert.equal(pdf.name,'letter-review.pdf');assert.ok(pdf.text.startsWith('%PDF-'));assert.equal(pdfInputs.length,1);assert.ok(pdfInputs[0].includes('Reviewer wording'));assert.ok(!pdfInputs[0].includes('Author wording'));
  failPDF=true;await page.locator('#export').click();await page.locator('#export-kind').selectOption('reviewer-pdf');await page.locator('#download-export').click();await page.locator('#export-error').waitFor({state:'visible'});assert.match(await page.locator('#export-error').innerText(),/Download Reviewer letter \(\.html\) and print that copy/);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(`Figure editor checks passed (${engine}): shared Figure grammar, Draft fields, exact parameters, explicit Apply/Save, cancel/reset, mixed images/JS, numbering/references, end figures, thumbnail/hover navigation, original-wording highlights, bounded errors, reviewer exports, accessibility and four widths. PDF transport uses an injected provider.`);
}finally{await context.close();await browser.close();await editor.close();await fs.rm(workspace,{recursive:true,force:true});}
