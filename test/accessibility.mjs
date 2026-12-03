import {prepareLetterFixture} from './fixture-pages.mjs';
import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

// Axe finds a subset of accessibility failures. These structural/keyboard checks
// complement it; neither this suite nor an ARIA snapshot is a screen reader.
const engines={chromium,firefox,webkit},engine=process.env.BROWSER_ENGINE||'chromium';
assert.ok(engines[engine],`Unsupported BROWSER_ENGINE: ${engine}`);
const root=path.resolve(import.meta.dirname,'..');
const out=path.join(root,'test-results','accessibility',engine);
await fs.mkdir(out,{recursive:true});
const letterFixture=await prepareLetterFixture(out);
const browser=await engines[engine].launch({headless:true,...(engine==='chromium'&&process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
const context=await browser.newContext({viewport:{width:1280,height:1000}});
if(engine==='webkit')await context.route(/^https?:\/\//,route=>route.abort('internetdisconnected'));
else await context.setOffline(true);
const page=await context.newPage(),errors=[],network=[],audits=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'];
const hashes=Object.fromEntries(await Promise.all(['simulator.html','simulator-review.html','letter.html'].map(async file=>[file,createHash('sha256').update(await fs.readFile(file==='letter.html'?letterFixture.filename:path.join(root,file))).digest('hex')])));
const complete=()=>page.waitForFunction(()=>document.getElementById('status').textContent.includes('Complete.'),{},{timeout:60000});
const record=(name)=>checks.push(name);
// Native macOS WebKit uses Option+Tab to include hyperlinks when its default
// keyboard-navigation preference is off. Test that real shortcut, not forced DOM focus.
const tabKey=engine==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab';
const backTabKey=tabKey==='Alt+Tab'?'Alt+Shift+Tab':'Shift+Tab';
async function resize(width,height){
  await page.setViewportSize({width,height});
  // A viewport change intentionally dismisses citation panels through a media
  // listener. Let that queued transition settle before a new keyboard opening.
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}
async function open(file){await page.goto(file==='letter.html'?letterFixture.url:pathToFileURL(path.join(root,file)).href);if(file!=='letter.html')await complete();}
let axeVersion;
async function audit(name){
  const result=await new AxeBuilder({page}).withTags(tags).analyze();
  axeVersion=result.testEngine.version;
  await fs.writeFile(path.join(out,`${name}.json`),JSON.stringify(result,null,2));
  audits.push({name,violations:result.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)})),incomplete:result.incomplete.map(v=>({id:v.id,nodes:v.nodes.length})),passes:result.passes.length});
}
async function openSources(){
  if(await page.locator('.preset-note').getAttribute('open')===null){await page.locator('.preset-note>summary').focus();await page.keyboard.press('Enter');}
  const cite=page.locator('.preset-note .citation-cite');await cite.focus();
  assert.equal(await cite.evaluate(el=>document.activeElement===el),true,'Citation trigger must own keyboard focus before activation');
  await cite.press('Enter');
  await page.waitForFunction(()=>document.querySelector('citation-inspector').hasAttribute('open'));
  const panel=page.locator('citation-inspector dialog[part~="panel"]');
  assert.equal(await panel.isVisible(),true);
  assert.equal(await panel.getAttribute('aria-labelledby'),'panel-name');
  assert.ok((await page.locator('citation-inspector #panel-name').innerText()).trim());
  return {cite,panel};
}
async function closeSources(cite){
  await page.locator('citation-inspector #panel-name').focus();await page.keyboard.press('Escape');
  assert.equal(await page.locator('citation-inspector').getAttribute('open'),null);
  assert.equal(await cite.evaluate(el=>document.activeElement===el),true,'Citation dismissal must restore focus');
}
async function semanticControls(){
  assert.equal(await page.getByRole('main').count(),1);
  assert.equal(await page.getByRole('complementary',{name:'Simulation controls'}).count(),1);
  assert.equal(await page.getByRole('heading',{level:1}).count(),1);
  const ranges=page.locator('input[type="range"]');assert.equal(await ranges.count(),9);
  for(const range of await ranges.all()){
    assert.ok((await range.getAttribute('aria-valuetext'))?.trim(),'A probability/count range needs a spoken value');
    const description=await range.getAttribute('aria-describedby');assert.ok(description);
    assert.ok(await page.locator('#'+description).textContent());
    assert.match(await range.ariaSnapshot(),/slider/); // Semantic slider, not an unnamed drawing.
  }
  for(const name of ['Copy settings link','Download data as JSON','Download charts as PNG','Download charts as SVG']){
    const button=page.getByRole('button',{name,exact:true});assert.equal(await button.count(),1);assert.ok(await button.getAttribute('title'));
  }
  record('named landmarks, controls, range values/descriptions and export buttons');
}
async function tableAlternatives(){
  await page.locator('#chart-data>summary').focus();await page.keyboard.press('Space');
  assert.equal(await page.locator('#chart-data').getAttribute('open'),'');
  assert.equal(await page.locator('#chart-data-table tbody tr').count(),102);
  assert.match(await page.locator('#chart-data-table caption').innerText(),/Wilson/);
  for(const header of await page.locator('thead th').all()){
    assert.equal(await header.getAttribute('scope'),'col');
    assert.ok((await header.getAttribute('title'))?.length>30);
    assert.equal(await header.getAttribute('aria-description'),await header.getAttribute('title'));
    await header.focus();assert.equal(await header.evaluate(el=>document.activeElement===el),true);
  }
  for(const chart of await page.locator('.chart').all()){
    assert.equal(await chart.getAttribute('role'),'group');assert.ok(await chart.getAttribute('aria-label'));
    assert.equal(await chart.getAttribute('aria-describedby'),'zoom-help');
  }
  record('102-row numeric chart alternative, sampling/interval captions and focusable explanatory headers');
}
async function contrastSupplements(){
  // Axe cannot infer select text behind its decorative background-image or
  // symbol-only reset glyph contrast. Check computed palette pairs separately.
  const pairs=await page.evaluate(()=>{
    const selectors=['#scenario','.section-reset','.axis-reset','.control-head label','#status'];
    return selectors.map(selector=>{const el=document.querySelector(selector),style=getComputedStyle(el);let node=el,bg='rgb(255, 255, 255)';while(node){const color=getComputedStyle(node).backgroundColor;if(color!=='rgba(0, 0, 0, 0)'&&color!=='transparent'){bg=color;break;}node=node.parentElement;}return {selector,foreground:style.color,background:bg};});
  });
  const luminance=color=>{
    const [r,g,b]=color.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
    return .2126*r+.7152*g+.0722*b;
  };
  for(const pair of pairs){const values=[luminance(pair.foreground),luminance(pair.background)].sort((a,b)=>a-b);pair.ratio=(values[1]+.05)/(values[0]+.05);assert.ok(pair.ratio>=4.5,`${pair.selector} contrast ${pair.ratio} is below 4.5:1`);}
  await fs.writeFile(path.join(out,'computed-control-contrast.json'),JSON.stringify(pairs,null,2));
  record('computed foreground/background contrast for gradient-backed select text, reset glyphs, label and status');
}
let failure;
try{
  await open('simulator.html');
  await audit('simulator-initial');await semanticControls();await contrastSupplements();
  // Follow the real sequential keyboard entry route instead of only focusing controls.
  await page.keyboard.press(tabKey);
  assert.equal(await page.evaluate(()=>document.activeElement?.classList.contains('skip')),true);
  await page.keyboard.press('Enter');await page.keyboard.press(tabKey);
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'reset-zoom');
  record('skip link reaches chart controls in sequential keyboard navigation');
  await page.locator('#b0').focus();await page.keyboard.press('ArrowRight');await complete();
  assert.equal(await page.locator('#b0').getAttribute('aria-valuetext'),'61.0%');
  await page.getByRole('button',{name:'Reset human response rates',exact:true}).focus();await page.keyboard.press('Enter');await complete();
  assert.equal(await page.locator('#b0').getAttribute('aria-valuetext'),'60.0%');
  record('native range keyboard increment, spoken percentage and section reset');
  await page.getByRole('button',{name:'Model',exact:true}).focus();await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>document.activeElement===document.querySelector('#model>summary')),true);
  await tableAlternatives();await audit('simulator-model-and-data');
  await page.locator('#seed').fill('');await page.locator('#seed').blur();
  await page.waitForFunction(()=>document.getElementById('status').classList.contains('error'));
  assert.equal(await page.locator('#seed').getAttribute('aria-invalid'),'true');
  assert.match(await page.locator('#status').innerText(),/seed/i);
  assert.equal(await page.locator('#status').getAttribute('role'),'status');
  assert.equal(await page.locator('#download-data').isDisabled(),true);
  await audit('simulator-invalid-input');record('invalid seed is exposed and announced through status, while stale downloads are blocked');
  await page.getByRole('button',{name:'Reset simulation settings',exact:true}).click();await complete();
  const desktopSources=await openSources();await audit('simulator-citation-desktop');await closeSources(desktopSources.cite);
  record('desktop citation has a name, opens by keyboard, closes with Escape and returns focus');
  await resize(390,844);
  let mobileSources=await openSources();
  const dismiss=page.getByRole('button',{name:'Dismiss',exact:true});const dismissBox=await dismiss.boundingBox();
  assert.ok(dismissBox&&dismissBox.width>=24&&dismissBox.height>=24,'Visible citation dismissal must have a usable pointer target');
  assert.equal(await dismiss.evaluate(el=>{const r=el.getBoundingClientRect(),root=el.getRootNode(),hit=root.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return hit===el||el.contains(hit);}),true,'Dismissal target must not be clipped or intercepted');
  await dismiss.click();assert.equal(await page.locator('citation-inspector').getAttribute('open'),null);
  assert.equal(await mobileSources.cite.evaluate(el=>document.activeElement===el),true);
  record('visible narrow citation dismissal has a real pointer target and returns focus');
  mobileSources=await openSources();
  assert.equal(await mobileSources.panel.evaluate(el=>el.matches(':modal')),true,'Narrow citation panel must be modal');
  await page.locator('#scenario').focus();
  assert.equal(await page.locator('#scenario').evaluate(el=>document.activeElement===el),false,'Background controls must be inert under a native modal');
  for(const key of [...Array(12).fill(tabKey),...Array(12).fill(backTabKey)]){
    await page.keyboard.press(key);
    // Native dialogs may yield to browser chrome (represented by body focus).
    // They must never yield to an interactive control in the underlying page.
    assert.equal(await mobileSources.panel.evaluate(el=>{const doc=el.ownerDocument,inside=el.getRootNode().activeElement;return el.contains(inside)||(!inside&&[doc.body,doc.documentElement].includes(doc.activeElement));}),true,'Modal keyboard navigation reached an underlying page control');
  }
  await audit('simulator-citation-mobile');await closeSources(mobileSources.cite);
  for(const region of await page.locator('.di-equation,.di-equation>.katex').all()){
    if(!await region.evaluate(el=>el.scrollWidth>el.clientWidth+1&&el.clientWidth>0))continue;
    await region.focus();assert.equal(await region.evaluate(el=>document.activeElement===el),true,'An overflowing equation must have a real keyboard target');
    const before=await region.evaluate(el=>el.scrollLeft);await region.press('ArrowRight');
    await page.waitForFunction(el=>el.scrollLeft>0,await region.elementHandle(),{timeout:3000});
    assert.ok(await region.evaluate((el,before)=>el.scrollLeft>before,before),'ArrowRight must scroll the focused equation');
  }
  record('overflowing equation region receives focus and scrolls through native ArrowRight input');
  await audit('simulator-mobile');record('mobile native modal prevents background control focus; Tab/Shift+Tab stay in panel or browser chrome and Escape returns to citation');
  await resize(1280,1000);await open('simulator-review.html');
  await semanticControls();await audit('reviewer-initial');
  await page.getByRole('button',{name:'Model',exact:true}).click();await tableAlternatives();await audit('reviewer-model-and-data');
  await open('letter.html');await audit('letter-initial');assert.equal(await page.getByRole('main').count(),1,'Letter needs a main landmark');
  assert.equal(await page.getByRole('heading',{level:1}).count(),1);assert.ok(await page.locator('math').count()>10);
  const letterCite=page.locator('.citation-cite').first();await letterCite.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('citation-inspector').hasAttribute('open'));
  await audit('letter-citation');await closeSources(letterCite);record('letter main landmark, native mathematics and keyboard citation return');
  assert.deepEqual(errors,[],'Accessibility flows raised browser errors');assert.deepEqual(network,[],'Detached accessibility flows requested remote resources');
  const violations=audits.flatMap(a=>a.violations.map(v=>({state:a.name,...v})));
  assert.deepEqual(violations,[],'Axe reported accessibility violations; see test-results/accessibility receipts');
}catch(error){failure=error;}
finally{
  const summary={engine,keyboardTraversal:tabKey,browserVersion:browser.version(),axeVersion,tags,hashes,checks,audits,errors,network,passed:!failure,failure:failure?{message:failure.message}:null};
  await fs.writeFile(path.join(out,'summary.json'),JSON.stringify(summary,null,2));
  await browser.close();
}
if(failure)throw failure;
console.log(`Accessibility checks passed (${engine}): ${audits.length} axe states, keyboard entry/ranges/tables/citation focus, computed control contrast; no screen-reader or physical-device claim.`);
