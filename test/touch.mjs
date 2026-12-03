import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=path.resolve(import.meta.dirname,'..'),only=process.env.BROWSER_ENGINE;
const engines={chromium,webkit},summaries=[];
for(const engine of only?[only]:Object.keys(engines)){
  if(!engines[engine])throw new Error('Touch checks support Chromium and WebKit; Firefox does not emulate mobile contexts.');
  const browser=await engines[engine].launch({headless:true,...(engine==='chromium'&&process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
  try{for(const [name,profile] of [['phone',devices['iPhone 13']],['tablet',devices['iPad Mini']]]){
    const context=await browser.newContext({...profile,acceptDownloads:true});
    const out=path.join(root,'test-results','touch',engine,name);await fs.mkdir(out,{recursive:true});
    const page=await context.newPage(),errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    await context.route(/^https?:\/\//,r=>r.abort('internetdisconnected'));
    const complete=()=>page.waitForFunction(()=>document.getElementById('status').textContent.includes('Complete.'));
    await page.goto(pathToFileURL(path.join(root,'simulator.html')).href);await complete();
    const capabilities=await page.evaluate(()=>({maxTouchPoints:navigator.maxTouchPoints,coarse:matchMedia('(pointer: coarse)').matches}));
    if(engine==='chromium'){assert.ok(capabilities.maxTouchPoints>0);assert.equal(capabilities.coarse,true);}
    await page.evaluate(()=>{window.touchEvidence=[];for(const type of ['touchstart','touchend'])document.addEventListener(type,e=>window.touchEvidence.push({type:e.type,trusted:e.isTrusted}),{passive:true});});
    assert.equal(await page.locator('#scenario').inputValue(),'reversed');
    const fraction=page.locator('#f');await fraction.scrollIntoViewIfNeeded();const box=await fraction.boundingBox();
    await page.touchscreen.tap(box.x+box.width*.75,box.y+box.height/2);
    assert.ok(Number(await fraction.inputValue())>.6,'A trusted touch tap must change the native slider');
    assert.ok(await page.evaluate(()=>touchEvidence.some(e=>e.type==='touchstart'&&e.trusted)&&touchEvidence.some(e=>e.type==='touchend'&&e.trusted)),'Expected trusted browser touch events');
    assert.equal(await page.locator('#scenario').inputValue(),'custom');
    await page.getByRole('button',{name:'Reset selected infiltration',exact:true}).tap();assert.equal(await fraction.inputValue(),'0.26');
    let drag='not available through the WebKit automation API';
    if(engine==='chromium'){
      await fraction.scrollIntoViewIfNeeded();const r=await fraction.boundingBox(),session=await context.newCDPSession(page);
      const point=x=>({x:r.x+r.width*x,y:r.y+r.height/2,id:1});
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(.27)]});
      for(const x of [.35,.45,.55,.65,.75])await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(x)]});
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      assert.ok(Number(await fraction.inputValue())>.6,'A trusted touch drag must change the native slider');drag='trusted Chromium protocol touch drag passed';
      await page.getByRole('button',{name:'Reset selected infiltration',exact:true}).tap();
      const chart=page.locator('#difference-chart');await chart.scrollIntoViewIfNeeded();const c=await chart.boundingBox(),left=c.x+80,width=c.width-95,y=c.y+c.height*.5;
      const pair=half=>[{x:left+width*(.5-half),y,id:1},{x:left+width*(.5+half),y,id:2}];
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pair(.1)});
      for(const half of [.15,.2,.25,.3])await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pair(half)});
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      const ticks=(await chart.locator('.dygraph-axis-label-x').allTextContents()).map(parseFloat).filter(Number.isFinite);
      assert.ok(Math.min(...ticks)>0&&Math.max(...ticks)<100,'A trusted two-finger spread must zoom the chart');
      await page.getByRole('button',{name:'Fit all charts',exact:true}).tap();
      assert.equal(Math.min(...(await chart.locator('.dygraph-axis-label-x').allTextContents()).map(parseFloat).filter(Number.isFinite)),0);
      drag+='; two-finger chart zoom and touch Fit all passed';await session.detach();
    }
    await page.locator('.preset-note>summary').tap();assert.equal(await page.locator('.preset-note').getAttribute('open'),'');
    await page.locator('.preset-note .citation-cite').tap();await page.waitForFunction(()=>document.querySelector('citation-inspector').hasAttribute('open'));
    const panel=page.locator('citation-inspector dialog[part~="panel"]');
    if(await panel.evaluate(el=>el.matches(':modal')))await page.locator('citation-inspector').getByRole('button',{name:'Dismiss',exact:true}).tap();
    else await page.locator('h1').tap();
    assert.equal(await page.locator('citation-inspector').getAttribute('open'),null);
    await page.getByRole('button',{name:'Model',exact:true}).tap();assert.equal(await page.locator('#model').getAttribute('open'),'');
    await page.locator('#chart-data>summary').tap();assert.equal(await page.locator('#chart-data-table tbody tr').count(),102);
    // Real touch on the table wrapper supports horizontal inspection without page overflow.
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Touch layout overflows viewport');
    for(const selector of ['#reset-zoom','#download-data','#download-png','#download-svg','#open-model','.axis-reset','.section-reset']){
      for(const target of await page.locator(selector).all()){const rect=await target.boundingBox();assert.ok(rect.width>=24&&rect.height>=24,selector+' target is smaller than24px');}
    }
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#download-svg').tap()]);
    await download.saveAs(path.join(out,'charts.svg'));assert.match(await fs.readFile(path.join(out,'charts.svg'),'utf8'),/<svg/);
    await page.locator('.chart-help>summary').tap();assert.equal(await page.locator('.chart-help').getAttribute('open'),'');
    // The expanded 102-row table can exceed WebKit's raster limit at phone DPR.
    // Keep a viewport receipt; all table/interaction assertions above still run.
    await page.screenshot({path:path.join(out,'touch.png')});
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
    summaries.push({engine,version:browser.version(),profile:name,passed:true,capabilities,drag,limits:'Emulated touch profiles and trusted browser events; no physical iPhone/iPad hardware claim.'});
    await context.close();
  }}finally{await browser.close();}
}
await fs.mkdir(path.join(root,'test-results','touch'),{recursive:true});
await fs.writeFile(path.join(root,'test-results','touch','summary.json'),JSON.stringify(summaries,null,2));
console.log('Touch checks passed: '+summaries.map(s=>s.engine+'/'+s.profile).join(', '));
