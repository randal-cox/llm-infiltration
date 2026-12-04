import {chromium,firefox,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {startEditor} from '../editor/server.mjs';

const engine=process.env.BROWSER_ENGINE||'chromium',engines={chromium,firefox,webkit};
assert.ok(engines[engine]);
const output=path.resolve(import.meta.dirname,'../test-results/editor-sync',engine);
await fs.mkdir(output,{recursive:true});
const started=new Date().toISOString(),reportPath=path.join(output,started.replace(/[:.]/gu,'-')+'.json');
const ordinary='The distinct opening identifies this synthetic passage. Its unchanged wording should remain visible while the writer moves the caret through the source. Paragraph navigation follows this passage rather than a document-wide scroll fraction.';
const paragraphs=Array.from({length:32},(_,index)=>`Unique${index+1} passage${index+1} anchor${index+1}. ${index===15?ordinary.repeat(30):ordinary}`);
const seed={letter:'# Source and preview synchronization fixture\n\n'+paragraphs.join('\n\n'),model:'# Synthetic assumptions\n\nTwo independent groups.'};
const report={engine,started,sourceSHA256:createHash('sha256').update(seed.letter).digest('hex'),checks:[],errors:[],external:[],outcome:'running'};
const workspace=await fs.mkdtemp(path.join(os.tmpdir(),'writing-desk-sync-'));
let editor,browser,context;
try{
  editor=await startEditor({workspacePath:workspace,port:0,seedDocuments:seed});
  browser=await engines[engine].launch({headless:true,...(engine==='chromium'&&process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
  context=await browser.newContext({viewport:{width:1280,height:900}});
  context.on('page',page=>page.on('pageerror',error=>report.errors.push(error.message)));
  await context.route(/^https?:\/\//u,route=>{if(!route.request().url().startsWith(editor.url+'/')){report.external.push(route.request().url());return route.abort();}return route.continue();});
  const page=await context.newPage(),source=page.locator('#letter-editor');
  await page.goto(editor.url+'/editor.html');
  await page.waitForFunction(()=>document.getElementById('preview-state').textContent==='Current');
  const preview=page.frames().find(frame=>frame.url().includes('/preview/letter?'));
  await preview.evaluate(()=>{window.syncCommands=[];addEventListener('message',event=>{if(event.data?.type==='writing-desk-preview-align')syncCommands.push({needle:event.data.needle,ratio:event.data.ratio});});});
  await source.evaluate(element=>{window.sourceEvents=[];for(const type of ['keydown','keyup','scroll','wheel','pointerdown'])element.addEventListener(type,event=>sourceEvents.push({type,trusted:event.isTrusted,selection:element.selectionStart,scrollTop:element.scrollTop}));});
  const geometry=number=>preview.locator('article.letter p').filter({hasText:`Unique${number} passage${number} anchor${number}.`}).evaluate(element=>{const rect=element.getBoundingClientRect();return {top:rect.top,bottom:rect.bottom,height:innerHeight,visible:rect.bottom>0&&rect.top<innerHeight};});
  async function caret(number){
    await source.evaluate((element,number)=>{element.focus();const at=element.value.indexOf(`Unique${number} passage${number} anchor${number}.`);element.setSelectionRange(at,at);element.scrollTop=0;},number);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(750);
    const result={case:'native-caret-scroll',paragraph:number,...await geometry(number),source:await source.evaluate(element=>({selection:element.selectionStart,scrollTop:element.scrollTop})),commands:await preview.evaluate(()=>syncCommands.splice(0)),events:await page.evaluate(()=>sourceEvents.splice(0))};
    report.checks.push(result);return result;
  }
  for(const number of [7,22,28,16])await caret(number);
  await caret(1);
  await source.hover();
  const beforeWheel={source:await source.evaluate(element=>element.scrollTop),preview:await preview.evaluate(()=>scrollY),selection:await source.evaluate(element=>element.selectionStart)};
  // Firefox bounds one wheel's displacement to roughly a page. Move far enough
  // for proportional block alignment to leave its legitimate top-page clamp.
  for(let step=0;step<4&&await source.evaluate(element=>element.scrollTop)<1200;step++){
    await page.mouse.wheel(0,750);await page.waitForTimeout(100);
  }
  await page.waitForTimeout(350);
  const afterWheel={source:await source.evaluate(element=>element.scrollTop),preview:await preview.evaluate(()=>scrollY),selection:await source.evaluate(element=>element.selectionStart)};
  report.checks.push({case:'deliberate-source-wheel',before:beforeWheel,after:afterWheel,commands:await preview.evaluate(()=>syncCommands.splice(0)),events:await page.evaluate(()=>sourceEvents.splice(0)),ok:afterWheel.source>beforeWheel.source&&afterWheel.preview>beforeWheel.preview+10&&afterWheel.selection===beforeWheel.selection});
  // A real caret key immediately after a deliberate wheel must reclaim passage
  // matching, even while the preceding wheel's scroll-intent window is fresh.
  await page.mouse.wheel(0,35);
  await caret(22);
  const target=preview.locator('article.letter p').filter({hasText:'Unique22 passage22 anchor22.'});
  await target.hover();
  const beforeReverse=await source.evaluate(element=>({selection:element.selectionStart,end:element.selectionEnd,focused:document.activeElement===element,scrollTop:element.scrollTop}));
  const commandsBefore=await preview.evaluate(()=>syncCommands.length);
  await page.mouse.wheel(0,45);await page.waitForTimeout(350);
  const afterReverse=await source.evaluate(element=>({selection:element.selectionStart,end:element.selectionEnd,focused:document.activeElement===element,scrollTop:element.scrollTop}));
  const reverseCommands=await preview.evaluate(count=>syncCommands.slice(count),commandsBefore);
  report.checks.push({case:'preview-wheel-preserves-caret-and-focus',before:beforeReverse,after:afterReverse,commands:reverseCommands,ok:afterReverse.selection===beforeReverse.selection&&afterReverse.end===beforeReverse.end&&afterReverse.focused===beforeReverse.focused&&Math.abs(afterReverse.scrollTop-beforeReverse.scrollTop)>1&&reverseCommands.length===0});
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.external,[]);
  const failed=report.checks.filter(check=>check.case==='native-caret-scroll'?!check.visible:!check.ok);
  assert.deepEqual(failed,[],'Source/preview synchronization failed; synthetic evidence: '+reportPath);
  report.outcome='passed';
  console.log(`Source/preview synchronization passed (${engine}): native offscreen caret moves, tall prose, deliberate source wheel and reverse scroll without caret/focus changes.`);
}catch(error){report.outcome='failed';report.failure=error.stack||String(error);throw error;}
finally{
  await fs.writeFile(reportPath,JSON.stringify(report,null,2)+'\n');
  await context?.close();await browser?.close();await editor?.close();await fs.rm(workspace,{recursive:true,force:true});
}
