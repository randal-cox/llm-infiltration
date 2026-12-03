import {prepareLetterFixture} from './fixture-pages.mjs';
import {chromium,firefox,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import http from 'node:http';

const engine=process.env.BROWSER_ENGINE||'chromium';
if(!['chromium','firefox','webkit'].includes(engine))throw new Error('Unknown browser engine');
const root=path.resolve(import.meta.dirname,'..'), out=path.join(root,'test-results','browser',engine);
await fs.mkdir(out,{recursive:true});
const letterFixture=await prepareLetterFixture(out);
const browser=await ({chromium,firefox,webkit})[engine].launch({headless:true,...(engine==='chromium'&&process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
const errors=[], remote=[], context=await browser.newContext({viewport:{width:1360,height:1000},acceptDownloads:true});
const page=await context.newPage();
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))remote.push(r.url());});
const fileURL=pathToFileURL(path.join(root,'simulator.html')).href;
const complete=()=>page.waitForFunction(()=>document.getElementById('status').textContent.includes('Complete.'),{},{timeout:60000});
const slider=async(id,value)=>{await page.locator('#'+id).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));},String(value));};
let server;
try{
  // WebKit's emulated-offline mode rejects file: navigation before page code.
  // Block all HTTP(S) resources instead, then assert none were requested.
  if(engine==='webkit')await context.route(/^https?:\/\//,route=>route.abort('internetdisconnected'));
  else await context.setOffline(true);
  await page.goto(fileURL);await complete();
  assert.equal(await page.locator('#alpha').inputValue(),'0.05');
  const globals=page.getByRole('group',{name:'Parameter controls',exact:true});
  assert.equal(await globals.locator('select').count(),1);assert.equal(await globals.getByRole('button').count(),0);
  const differenceY=(await page.locator('#difference-chart .dygraph-axis-label-y').allTextContents()).map(parseFloat).filter(Number.isFinite);
  assert.ok(Math.max(...differenceY)<=50&&Math.min(...differenceY)>=-50,'Initial difference bounds should fit the −43 to43 pp signal');
  const yTicks=async()=> (await page.locator('#negative-chart .dygraph-axis-label-y').allTextContents()).map(parseFloat).filter(Number.isFinite);
  assert.equal(await page.locator('#scenario').inputValue(),'reversed');
  await page.locator('#scenario').selectOption('neutral');await complete();
  assert.ok(Math.max(...await yTicks())<20,'Rare-event panel should fit its actual results');
  assert.equal(await page.locator('[data-fit-axis]').count(),4);
  await page.getByRole('button',{name:'Fit negative result probability y-axis',exact:true}).click();
  assert.ok(Math.max(...await yTicks())<20);
  const plot=page.locator('#difference-chart');await plot.scrollIntoViewIfNeeded();
  const box=await plot.boundingBox(), area={x:box.x+65,y:box.y+10,w:box.width-80,h:box.height-60};
  await page.mouse.move(area.x+area.w*.2,area.y+area.h*.5);await page.mouse.down();
  await page.mouse.move(area.x+area.w*.7,area.y+area.h*.5,{steps:8});await page.mouse.up();
  const xTicks=async()=> (await page.locator('#difference-chart .dygraph-axis-label-x').allTextContents()).map(parseFloat).filter(Number.isFinite);
  assert.ok(Math.min(...await xTicks())>0&&Math.max(...await xTicks())<100,'Drag should zoom the actual x axis');
  await plot.dblclick({position:{x:box.width/2,y:box.height/2}});
  assert.equal(Math.min(...await xTicks()),0,'Double-click should reset zoom');
  await plot.focus();await page.keyboard.press('+');assert.ok(Math.min(...await xTicks())>0);
  const xBeforeAxisReset=await xTicks(), yBeforeDrag=await plot.locator('.dygraph-axis-label-y').allTextContents();
  const verticalBox=await plot.boundingBox(),vertical={x:verticalBox.x+verticalBox.width*.65,y:verticalBox.y+20,h:verticalBox.height-75};
  await page.mouse.move(vertical.x,vertical.y+vertical.h*.2);await page.mouse.down();
  await page.mouse.move(vertical.x+1,vertical.y+vertical.h*.65,{steps:8});await page.mouse.up();
  assert.notDeepEqual(await plot.locator('.dygraph-axis-label-y').allTextContents(),yBeforeDrag,'Vertical drag must change y bounds');
  await page.getByRole('button',{name:'Fit group difference y-axis',exact:true}).click();
  assert.deepEqual(await plot.locator('.dygraph-axis-label-y').allTextContents(),yBeforeDrag,'Axis button must actually clear vertical zoom');
  assert.deepEqual(await xTicks(),xBeforeAxisReset,'Y reset must preserve x zoom');
  await page.keyboard.press('0');assert.equal(Math.min(...await xTicks()),0);
  await plot.focus();await page.keyboard.press('+');
  await page.getByRole('button',{name:'Fit all charts',exact:true}).click();
  assert.equal(Math.min(...await xTicks()),0);
  for(const axisReset of await page.locator('[data-fit-axis]').all()){await axisReset.focus();await page.keyboard.press('Enter');}
  assert.equal(await page.locator('.plot-scale').count(),0);
  assert.equal(await page.locator('.plot').count(),4);
  assert.ok(await page.locator('canvas').count()>=4);
  assert.ok(await page.locator('math').count()>=10);
  assert.equal(await page.locator('a[href*="letter.html"]').count(),0);
  assert.match(await page.locator('#selection-table').innerText(),/152\.5/);
  assert.equal(await page.locator('#b0').getAttribute('aria-valuetext'),'60.0%');
  assert.equal(await page.locator('#b0').evaluate(el=>getComputedStyle(el).appearance),'none');
  assert.equal(await page.locator('#b0').evaluate(el=>el.style.getPropertyValue('--range-fill')),'60%');
  assert.equal(await page.locator('#plots .export-tools button[title]').count(),4);
  const smallText=await page.evaluate(()=>Array.from(document.querySelectorAll('body *')).filter(el=>el.getClientRects().length&&Array.from(el.childNodes).some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(el).fontSize)<14.66).map(el=>({tag:el.tagName,text:el.textContent.slice(0,50),size:getComputedStyle(el).fontSize})));
  assert.deepEqual(smallText,[],'Visible text must be at least 11pt');
  const before=await page.locator('#selection-table').innerText();
  await slider('f',.5);assert.notEqual(await page.locator('#selection-table').innerText(),before);
  assert.match(await page.locator('#selection-table').innerText(),/116\.2/);
  await page.locator('#scenario').selectOption('reversed');await complete();await slider('f',.5);
  assert.match(await page.locator('#selection-table').innerText(),/0\.0 pp/);
  await slider('de',1);await slider('f',1);await complete();
  assert.match(await page.locator('#selection-table').innerText(),/100\.0%/);
  const screened=await page.locator('#selection-table tbody tr').nth(1).innerText();
  assert.match(screened,/—/);assert.match(screened,/100\.0%/);
  // Actual keyboard operation, including slider focus/value change.
  await page.locator('#f').focus();await page.keyboard.press('Home');assert.equal(await page.locator('#f').inputValue(),'0');
  await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#f').inputValue(),'0.02');
  await page.locator('#scenario').selectOption('reversed');await complete();
  await slider('de',.7);await complete();assert.equal(await page.locator('#scenario').inputValue(),'custom');
  await page.locator('#scenario').selectOption('reversed');await complete();assert.equal(await page.locator('#de').inputValue(),'0.8');
  // Section resets restore only their own controls; keyboard activates quiet icons.
  await slider('b0',.8);await slider('e0',.2);await complete();
  await page.getByRole('button',{name:'Reset human response rates',exact:true}).focus();await page.keyboard.press('Enter');await complete();
  assert.equal(await page.locator('#b0').inputValue(),'0.6');assert.equal(await page.locator('#e0').inputValue(),'0.2');
  await page.getByRole('button',{name:'Reset exogenous response rates',exact:true}).click();await complete();
  assert.equal(await page.locator('#e0').inputValue(),'0.17');
  await slider('de',.4);await slider('db',.2);await page.getByRole('button',{name:'Reset screening',exact:true}).click();await complete();
  assert.equal(await page.locator('#de').inputValue(),'0.8');assert.equal(await page.locator('#db').inputValue(),'0.95');
  await slider('N',100);await slider('share',.3);await page.getByRole('button',{name:'Reset incoming sample',exact:true}).click();await complete();
  assert.equal(await page.locator('#N').inputValue(),'202');assert.equal(await page.locator('#share').inputValue(),'0.5');
  await slider('f',.9);await page.getByRole('button',{name:'Reset selected infiltration',exact:true}).click();
  assert.equal(await page.locator('#f').inputValue(),'0.26');
  await page.locator('#seed').fill('');await page.locator('#seed').blur();
  await page.waitForFunction(()=>document.getElementById('status').classList.contains('error'));
  assert.equal(await page.locator('#seed').getAttribute('aria-invalid'),'true');
  assert.equal(await page.locator('#download-data').isDisabled(),true);
  await page.getByRole('button',{name:'Reset simulation settings',exact:true}).click();await complete();
  assert.equal(await page.locator('#seed').inputValue(),'1992');assert.equal(await page.locator('#seed').getAttribute('aria-invalid'),null);
  await page.getByRole('button',{name:'Model',exact:true}).click();assert.equal(await page.locator('#model').getAttribute('open'),'');
  assert.equal(await page.evaluate(()=>document.activeElement===document.querySelector('#model>summary')),true);
  assert.equal(await page.locator('aside a[href="#model"]').count(),0);
  // A source panel must work even when opening a detached HTML file offline.
  await page.locator('.preset-note>summary').click();
  const cite=page.locator('.citation-cite').first();await cite.click();
  await page.waitForFunction(()=>document.querySelector('citation-inspector').hasAttribute('open'));
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('citation-inspector').getAttribute('open'),null);
  await cite.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('citation-inspector').hasAttribute('open'));
  await page.keyboard.press('Escape');
  const focus=await page.evaluate(()=>document.activeElement?.classList.contains('citation-cite'));assert.ok(focus);
  // Export data then replay the exported settings in a detached copy.
  let [download]=await Promise.all([page.waitForEvent('download'),page.locator('#download-data').click()]);
  const dataPath=path.join(out,'results.json');await download.saveAs(dataPath);
  const results=JSON.parse(await fs.readFile(dataPath,'utf8'));assert.equal(results.points.length,51);assert.equal(results.settings.seed,1992);
  assert.equal(await page.locator('#download-html').count(),0);
  assert.equal(await page.locator('#chart-data-table tbody tr').count(),102);
  for(const heading of await page.locator('thead th').all()){assert.ok((await heading.getAttribute('title')).length>30);assert.equal(await heading.getAttribute('tabindex'),'0');}
  assert.equal(await page.locator('.threshold-note').count(),0);
  await page.locator('#difference-chart').focus();await page.keyboard.press('+');
  for(const format of ['svg','png']){
    const [figure]=await Promise.all([page.waitForEvent('download'),page.locator('#download-'+format).click()]);
    await figure.saveAs(path.join(out,'charts.'+format));
    const image=await context.newPage();await image.goto(pathToFileURL(path.join(out,'charts.'+format)).href);
    if(format==='svg'){
      assert.equal(await image.locator('svg > title').textContent(),'Contamination sensitivity explorer: four charts');
      assert.equal(await image.locator('parsererror').count(),0);
      const metadata=JSON.parse(await image.locator('metadata').textContent());
      assert.deepEqual(metadata.settings,results.settings);
      assert.deepEqual(metadata.ranges.find(r=>r.type==='difference').x,[25,75]);
      assert.deepEqual(metadata.ranges.find(r=>r.type==='pvalue').x,[0,100]);
      assert.ok(await image.locator('path').count()>10);
    }else assert.deepEqual(await image.locator('img').evaluate(el=>[el.naturalWidth,el.naturalHeight]),[2880,2200]);
    if(format==='svg'){
      const encoded=(await fs.readFile(path.join(out,'charts.svg'))).toString('base64');
      await image.goto('about:blank');await image.setContent('<img alt="Four exported contamination charts" style="width:100%" src="data:image/svg+xml;base64,'+encoded+'">');
      await image.locator('img').evaluate(el=>el.decode());
    }
    await image.screenshot({path:path.join(out,'reopened-'+format+'.png')});await image.close();
  }
  // Reviewer copy is generated, detached, anonymous in content, and numerically identical.
  const review=await context.newPage();review.on('pageerror',e=>errors.push(e.message));
  await review.goto(pathToFileURL(path.join(root,'simulator-review.html')).href);
  await review.waitForFunction(()=>document.getElementById('status').textContent.includes('Complete.'),{},{timeout:60000});
  const reviewText=await review.locator('body').innerText();assert.ok(!/Randal|Sagarin|\bCox\b|03580-5/i.test(reviewText));
  const [reviewDownload]=await Promise.all([review.waitForEvent('download'),review.locator('#download-data').click()]);
  const reviewPath=path.join(out,'reviewer-results.json');await reviewDownload.saveAs(reviewPath);
  assert.deepEqual(JSON.parse(await fs.readFile(reviewPath,'utf8')).points,results.points);
  await review.close();
  await page.locator('details').filter({has:page.locator('summary', {hasText:'Reproduce and export a run'})}).evaluate(el=>el.open=true);
  for(const width of [390,768,1280,2560]){
    await page.setViewportSize({width,height:1000});await page.waitForTimeout(100);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Page overflow at ${width}px`);
    const disclosureEdges=await page.locator('#chart-data,#model,#sources,#software-credits').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return [r.x,r.right];}));
    for(const edges of disclosureEdges)assert.deepEqual(edges,disclosureEdges[0],'All disclosures should align');
    for(const body of await page.locator('details[open]>.disclosure').all()){
      assert.ok(await body.evaluate(el=>Math.abs(el.getBoundingClientRect().width-el.parentElement.clientWidth)<2),'Disclosure text must fill its visible container');
    }
    for(const chart of await page.locator('.chart').all()){const box=await chart.boundingBox();assert.ok(box.width>150&&box.height>150);}
    for(const icon of await page.locator('[data-fit-axis]').all()){
      await icon.scrollIntoViewIfNeeded();
      assert.ok(await icon.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return hit===el||el.contains(hit);}),`Axis icon intercepted at ${width}px`);
    }
    await page.screenshot({path:path.join(out,`simulator-${width}.png`),fullPage:true});
  }
  await page.goto(letterFixture.url);
  assert.ok(await page.locator('math').count()>10);assert.ok(await page.locator('.citation-cite').count()>5);
  assert.equal(await page.locator('a[href="simulator.html"]').count(),2);
  await page.screenshot({path:path.join(out,'letter.png'),fullPage:true});
  assert.deepEqual(remote,[],'A standalone page requested remote resources.');
  // Imported fractions are normalized before every displayed/calculated quantity.
  await page.goto(fileURL+'#settings='+encodeURIComponent(JSON.stringify({f:.99,de:1,N:20})));
  await complete();assert.equal(await page.locator('#f').inputValue(),'1');
  assert.match(await page.locator('#selection-title').innerText(),/100\.0%/);
  assert.match(await page.locator('#export-status').innerText(),/rounded/);
  assert.match(await page.locator('#selection-table tbody tr').nth(1).innerText(),/100\.0%/);
  // Hosted path is a separate integration check; no public service is changed.
  await context.setOffline(false);
  if(engine==='webkit')await context.unroute(/^https?:\/\//);
  server=http.createServer(async(req,res)=>{try{const name=new URL(req.url,'http://127.0.0.1').pathname;const body=await fs.readFile(path.join(root,name==='/'?'simulator.html':name.slice(1)));res.setHeader('Content-Type','text/html');res.end(body);}catch{res.statusCode=404;res.end('Not found');}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  await page.goto(`http://127.0.0.1:${server.address().port}/simulator.html`);await complete();
  await page.locator('.preset-note>summary').click();
  await page.locator('.citation-cite').first().click();await page.waitForFunction(()=>document.querySelector('citation-inspector').hasAttribute('open'));
  assert.deepEqual(errors,[],'Browser runtime errors occurred.');
  console.log(engine+' browser checks passed: offline/hosted files, four plots, fitted axes and axis reset buttons, drag/double-click/keyboard zoom, isolated resets, citations/math, exports/replay, generated anonymous parity, 390/768/1280/2560px.');
}finally{if(server)await new Promise(resolve=>server.close(resolve));await browser.close();}
