import {chromium,firefox,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {startEditor} from '../editor/server.mjs';
import {serializeFigureBlock} from '../src/js-figure.mjs';
const engine=process.env.BROWSER_ENGINE||'chromium',engines={chromium,firefox,webkit};assert.ok(engines[engine]);
const folder=await fs.mkdtemp(path.join(os.tmpdir(),'figure-keyboard-')),output=path.resolve('test-results/figure-keyboard',engine);await fs.mkdir(output,{recursive:true});
const caption=Array.from({length:38},(_,i)=>'Caption passage '+i+' explains this figure.').join(' ');assert.ok(caption.length<=2000);
const seed={letter:'# Public keyboard fixture\n\nSee {ref fig:long}.\n\n'+serializeFigureBlock({label:'fig:long',caption,settings:{N:4,reps:100}}),model:'# Public model'};
const editor=await startEditor({workspace:folder,port:0,seedDocuments:seed});
let browser;const errors=[],external=[],checks=[];
try{
 browser=await engines[engine].launch({headless:true,...(engine==='chromium'&&process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});const context=await browser.newContext();await context.route(/^https?:\/\//,route=>{if(!route.request().url().startsWith(editor.url+'/')){external.push(route.request().url());return route.abort();}return route.continue();});const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
 for(const width of [390,1280]){
  await page.setViewportSize({width,height:900});await page.goto(editor.url+'/editor.html');await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');const frame=page.frames().find(frame=>frame.url().includes('/preview/letter?')),ref=frame.locator('.figure-ref'),peek=frame.locator('.figure-hover-preview');await ref.focus();await peek.waitFor({state:'visible'});
  const before=await peek.evaluate(element=>({top:element.scrollTop,maximum:element.scrollHeight-element.clientHeight,y:scrollY}));assert.ok(before.maximum>0,'Fixture must overflow the focus preview.');
  const description=await ref.getAttribute('aria-describedby');assert.ok(description);assert.equal(await frame.locator('[id="'+description+'"]').innerText(),caption+' Solid blue line is no screening for exogenous answers, dashed red line is with screening.');
  await ref.press('PageDown');await page.waitForTimeout(50);const down=await peek.evaluate(element=>({top:element.scrollTop,y:scrollY}));assert.ok(down.top>before.top);assert.equal(down.y,before.y,'PageDown must scroll the preview rather than its manuscript.');
  await ref.press('End');const end=await peek.evaluate(element=>({top:element.scrollTop,maximum:element.scrollHeight-element.clientHeight,y:scrollY}));assert.ok(Math.abs(end.top-end.maximum)<=1);assert.equal(end.y,before.y);
  await ref.press('Home');assert.equal(await peek.evaluate(element=>element.scrollTop),0);await ref.press('Escape');await peek.waitFor({state:'hidden'});assert.equal(await ref.evaluate(element=>element===document.activeElement),true);
  await ref.press('Enter');assert.ok(await frame.locator('[id="fig:long"]').evaluate(element=>element.getBoundingClientRect().bottom>0&&element.getBoundingClientRect().top<innerHeight));checks.push({width,before,down,end});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await fs.writeFile(path.join(output,'result.json'),JSON.stringify({engine,browser:browser.version(),checks,errors,external},null,2)+'\n');console.log('Long-caption keyboard preview checks passed ('+engine+').');
}finally{await browser?.close();await editor.close();await fs.rm(folder,{recursive:true,force:true});}
