import {prepareLetterFixture} from './fixture-pages.mjs';
import {chromium,firefox,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const engine=process.env.BROWSER_ENGINE||'chromium';
assert.ok(['chromium','firefox','webkit'].includes(engine));
const root=path.resolve(import.meta.dirname,'..'),out=path.join(root,'test-results','math-layout',engine);
await fs.mkdir(out,{recursive:true});
const letterFixture=await prepareLetterFixture(out);
const browser=await ({chromium,firefox,webkit})[engine].launch({headless:true,...(engine==='chromium'&&process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
const receipts=[];
try{
  const page=await browser.newPage();
  for(const name of ['letter','simulator','simulator-review']){
    for(const width of [390,768,1280,2560]){
      await page.setViewportSize({width,height:1000});
      await page.goto(name==='letter'?letterFixture.url:pathToFileURL(path.join(root,name+'.html')).href);
      if(name!=='letter')await page.locator('#model').evaluate(el=>el.open=true);
      const geometry=await page.locator('.di-equation').evaluateAll(rows=>rows.map(row=>{
        const math=row.querySelector('math'),number=row.querySelector('.di-eq-number'),body=row.querySelector('.katex');
        const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right};};
        return {id:row.id,row:rect(row),math:rect(math),number:rect(number),body:rect(body),numberFont:parseFloat(getComputedStyle(number).fontSize),scrollWidth:body.scrollWidth,clientWidth:body.clientWidth};
      }));
      assert.ok(geometry.length>=2);
      for(const item of geometry){
        assert.ok(Math.abs(item.number.y+item.number.height/2-item.body.y-item.body.height/2)<2,`${name}/${width}/${item.id}: number left equation row`);
        assert.ok(item.number.x>=item.body.right-1,`${name}/${width}/${item.id}: number overlaps equation`);
        assert.ok(item.number.right<=item.row.right+1,`${name}/${width}/${item.id}: number outside row`);
        assert.ok(Math.abs(item.body.x+item.body.width/2-item.row.x-item.row.width/2)<1,`${name}/${width}/${item.id}: equation not centered`);
        assert.ok(item.numberFont>=14.66);
        assert.ok(item.math.x>=item.body.x-1,`${name}/${width}/${item.id}: equation starts outside scrollable body`);
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${name}/${width}: page overflow`);
      // Any long equation must scroll within its own body while its number stays put.
      const long=page.locator('.di-equation>.katex').filter({has:page.locator('math')});
      for(const body of await long.all()){
        const moved=await body.evaluate(el=>{el.scrollLeft=el.scrollWidth;return {left:el.scrollLeft,range:el.scrollWidth-el.clientWidth};});
        assert.ok(moved.range<2||moved.left>0,'Overflowing equation cannot be horizontally inspected');
      }
      receipts.push({page:name,width,equations:geometry});
      if(width===390||width===1280){
        await page.locator('.di-equation').first().scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(out,`${name}-${width}.png`)});
      }
    }
  }
}finally{await browser.close();}
await fs.writeFile(path.join(out,'geometry.json'),JSON.stringify({engine,receipts},null,2));
console.log(`Equation layout passed (${engine}): letter and both simulators at 390/768/1280/2560px; centered equations, same-row numbers, bounded scroll.`);
