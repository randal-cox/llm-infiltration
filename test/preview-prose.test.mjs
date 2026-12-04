import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {collectProseDOM, proseFromHTML} from '../editor/preview-prose.mjs';
import {previewBridgeHTML} from '../editor/preview-bridge.mjs';
import {renderDocuments} from '../editor/renderer.mjs';

const synthetic = `<!doctype html><html><head><script>const sample='<article class="letter"><p>Not prose.</p></article>';</script></head><body>
<nav><p>Outside.</p></nav><main class="letter"><h1>Heading &amp; &#x1f9ea;</h1>
<p>First <em>nested <b>words</b></em> &lt;&gt; &quot;&#39;&nbsp;&#233;. <span hidden>Gone</span><span class="di-math"><span class="katex">Math</span></span><span data-citation-part="cluster">(<a data-citation-part="cite">Citation</a>)</span><a class="figure-ref" href="#fig:one">Figure 1</a><a href="#eq:one">1</a><span class="figure-thumb">Thumbnail</span><span class="figure-preview">Preview</span>tail.</p>
<p>Repeated paragraph words.</p><p>Repeated paragraph words.</p>
<ul><li>One <em>item</em><ul><li>Nested item</li></ul>tail</li><li><p>Separate paragraph.</p><p>Another paragraph.</p></li></ul>
<p>Before<code>excluded</code>after <span aria-hidden="true">Gone</span><span inert>Gone</span><span style="color:red; display: none !important">Gone</span><button>Click</button><span role="button">Control</span>end.</p>
<p title="An attribute > value">Unicode: naïve e&#x301; 🧪 &#128; &amp;copy;.</p>
<div class="di-equation"><p>Equation number.</p></div><figure><h2>Figure heading.</h2><figcaption>Caption.</figcaption><p>Chart data.</p></figure>
<section class="document-figures"><p>End figures.</p></section><section data-citation-part="endnotes"><h2>References</h2><ol><li>Source record.</li></ol></section>
<section class="figure-captions"><h2>Figure captions</h2><ol><li>Figure 1. Print-only caption text.</li></ol></section>
<p hidden>Hidden block.</p><div style="visibility: hidden"><p>Hidden ancestor.</p></div><pre><p>Code.</p></pre><template><p>Template.</p></template>
</main><article class="letter"><p>Second root excluded.</p></article></body></html>`;
const expected = 'Heading & 🧪\n\nFirst nested words <> "\'\u00a0é. tail.\n\nRepeated paragraph words.\n\nRepeated paragraph words.\n\nOne item\n\nNested item\n\ntail\n\nSeparate paragraph.\n\nAnother paragraph.\n\nBeforeafter end.\n\nUnicode: naïve e\u0301 🧪 € &copy;.';

test('canonical prose preserves exact inline text, Unicode and repeated blocks while excluding generated content', () => {
  const result = proseFromHTML(synthetic);
  assert.equal(result.text, expected);
  assert.equal(result.blocks.length, 11);
  for (const block of result.blocks) assert.equal(result.text.slice(block.start, block.end), block.text);
  assert.equal(result.blocks.filter(block => block.text === 'Repeated paragraph words.').length, 2);
  assert.deepEqual(proseFromHTML('<p>No letter root.</p>'), {text: '', blocks: []});
  assert.throws(() => proseFromHTML(null), TypeError);
});

test('HTML preprocessing and nested block boundaries use browser string offsets', () => {
  const result = proseFromHTML('<article class="letter"><p>A\r\n<em>B</em>\rC&#13;D\0 🧪</p><ul><li> \n<p>Nested</p> \n</li></ul></article>');
  assert.equal(result.text, 'A\nB\nC\rD� 🧪\n\nNested');
  assert.equal(result.blocks[1].start, 'A\nB\nC\rD� 🧪\n\n'.length);
  assert.equal(proseFromHTML('<article class="letter" hidden><p>Hidden root.</p></article>').text, '');
});

async function renderedFixture() {
  const fixture = await fs.readFile(new URL('./fixtures/letter.md', import.meta.url), 'utf8');
  return (await renderDocuments({letter:fixture+'\n\nBefore display math.\n\n$$a=b$$ {#eq:adjacent}\nA paragraph immediately after an equation remains readable.\n',model:'# Synthetic model\n\nAssumptions.'})).letterHTML;
}

test('production-rendered public fixture omits compiled citations, endnotes, equation labels and math', async () => {
  const html = await renderedFixture();
  assert.match(html, /data-citation-part="cluster"/);
  assert.match(html, /data-citation-part="endnotes"/);
  const prose = proseFromHTML(html).text;
  assert.ok(prose.includes('A paragraph immediately after an equation remains readable.'));
  assert.ok(!/<p>\s*<div\b/u.test(html),'Display math must not create invalid block-inside-paragraph markup.');
  assert.ok(prose.includes('Equation  has a numbered reference.'));
  assert.ok(prose.includes('public citation records: , , , , , and .'));
  for (const generated of ['References', 'r_{b0}', '10.1111', '1992']) assert.ok(!prose.includes(generated));
});

test('bridge accepts only known documents and is injected before the closing body', () => {
  const original = '<html><body><article class="letter"><p>Test prose.</p></article></body></html>';
  const result = previewBridgeHTML(original, 'letter');
  assert.match(result, /data-writing-desk-scroll/);
  assert.ok(result.indexOf('data-writing-desk-scroll') < result.indexOf('</body>'));
  assert.ok(!original.includes('data-writing-desk-scroll'));
  assert.throws(() => previewBridgeHTML(original, '</script>'), TypeError);
});

const browserEnabled = process.env.PREVIEW_BROWSER_TESTS === '1';
test('real browser agrees with server extraction and operates authenticated reversible preview commands', {skip: browserEnabled ? false : 'Run PREVIEW_BROWSER_TESTS=1 for synthetic browser checks.'}, async () => {
  const {chromium, firefox, webkit} = await import('playwright');
  const engine = process.env.BROWSER_ENGINE || 'chromium';
  const browser = await ({chromium, firefox, webkit})[engine].launch({headless: true, ...(engine === 'chromium' && process.env.BROWSER_EXECUTABLE ? {executablePath: process.env.BROWSER_EXECUTABLE} : {})});
  try {
    const page = await browser.newPage();
    const rendered = await renderedFixture();
    for (const html of [synthetic, rendered]) {
      await page.setContent(html);
      await page.addScriptTag({content: 'window.testCollectProse = ' + collectProseDOM.toString()});
      const collected = await page.evaluate(() => {
        const result = window.testCollectProse(document);
        return {text: result.text, blocks: result.blocks.map(({start,end,text}) => ({start,end,text})), pieces: result.nodes.map(piece => ({start:piece.start,end:piece.end,text:piece.node.nodeValue}))};
      });
      assert.deepEqual({text:collected.text, blocks:collected.blocks}, proseFromHTML(html));
      for (const piece of collected.pieces) assert.equal(collected.text.slice(piece.start, piece.end), piece.text);
    }
    const inner = '<!doctype html><html><body><nav class="letter-nav"><button>Print</button><a href="simulator.html">Explorer</a></nav><article class="letter"><h1>Heading</h1><p id="first">Alpha <em>βeta</em> and 🧪 words.</p><p id="middle" style="margin-top:900px">A middle paragraph.</p><p id="last" style="margin-top:900px">The final prose paragraph.</p><section class="document-figures"><figure id="fig:target" style="height:400px;margin-top:1000px"><p>Excluded figure words.</p></figure><figure style="height:4000px"><p>More excluded figure words.</p></figure></section></article><script>window.setWritingDeskFigureThumbnails=enabled=>document.documentElement.dataset.thumbnails=String(enabled)</script></body></html>';
    await page.setContent('<!doctype html><script>window.received=[];addEventListener("message",event=>received.push(event.data));</script><iframe id="preview" sandbox="allow-scripts"></iframe>');
    await page.locator('iframe').evaluate((frame, html) => {frame.srcdoc = html;}, previewBridgeHTML(inner, 'letter'));
    const frame = page.frames().find(frame => frame.parentFrame());
    await frame.locator('#first').waitFor();
    assert.equal(await frame.locator('.letter-nav').count(), 0);
    const nonce = '12345678-abcd-4321-abcd-123456789abc';
    const command = async (type, data = {}) => page.evaluate(({type,nonce,data}) => document.getElementById('preview').contentWindow.postMessage({type,document:'letter',nonce,...data}, '*'), {type,nonce,data});
    const originalCommand = async data => {
      const count = await page.evaluate(() => received.filter(message => message.type === 'writing-desk-preview-original-status').length);
      await command('writing-desk-preview-original', data);
      await page.waitForFunction(count => received.filter(message => message.type === 'writing-desk-preview-original-status').length > count, count);
      return page.evaluate(() => received.filter(message => message.type === 'writing-desk-preview-original-status').at(-1));
    };
    await command('writing-desk-preview-thumbnails', {enabled:true});
    assert.equal(await frame.locator('html').getAttribute('data-thumbnails'), null);
    await command('writing-desk-preview-restore', {y:0});
    await page.waitForFunction(() => received.some(message => message.type === 'writing-desk-preview-ready'));
    assert.equal(await page.evaluate(() => received.find(message => message.type === 'writing-desk-preview-ready').sameDocument), false);
    await command('writing-desk-preview-thumbnails', {enabled:true});
    await frame.waitForFunction(() => document.documentElement.dataset.thumbnails === 'true');
    const currentText = proseFromHTML(inner).text;
    const start = currentText.indexOf('Alpha'), end = currentText.indexOf(' words.') + ' words.'.length;
    assert.equal((await originalCommand({enabled:true,currentText,ranges:[{start,end}]})).count, 3);
    await frame.locator('mark.original-wording').first().waitFor();
    assert.deepEqual(await frame.locator('mark.original-wording').allTextContents(), ['Alpha ', 'βeta', ' and 🧪 words.']);
    assert.equal(await frame.locator('em').textContent(), 'βeta');
    await frame.addScriptTag({content:'window.testCollectProse = ' + collectProseDOM.toString()});
    assert.equal(await frame.evaluate(() => testCollectProse(document).text), currentText);
    assert.equal((await originalCommand({enabled:true,currentText:'Wrong current text.',ranges:[{start:0,end:3}]})).ok, false);
    await frame.waitForFunction(() => document.querySelectorAll('mark.original-wording').length === 0);
    await page.waitForFunction(() => received.some(message => message.type === 'writing-desk-preview-original-status' && message.ok === false));
    for (const ranges of [[{start:5,end:4}],[{start:0,end:10},{start:5,end:12}],[{start:-1,end:2}],[{start:0,end:currentText.length+1}],[{start:currentText.indexOf('🧪')+1,end:currentText.indexOf('🧪')+2}]]) {
      assert.equal((await originalCommand({enabled:true,currentText,ranges})).ok, false);
      assert.equal(await frame.locator('mark.original-wording').count(), 0);
    }
    await originalCommand({enabled:true,currentText,ranges:[{start,end}]});
    await frame.locator('mark.original-wording').first().waitFor();
    await originalCommand({enabled:false});
    await frame.waitForFunction(() => document.querySelectorAll('mark.original-wording').length === 0);
    assert.equal(await frame.evaluate(() => testCollectProse(document).text), currentText);
    await command('writing-desk-preview-align', {needle:'A **middle** paragraph.'});
    await frame.waitForFunction(() => {const rect=document.getElementById('middle').getBoundingClientRect();return Math.abs((rect.top+rect.bottom)/2-innerHeight/2)<2;});
    await command('writing-desk-preview-align', {needle:'No match anywhere',ratio:1});
    await frame.waitForFunction(() => {const rect=document.getElementById('last').getBoundingClientRect();return Math.abs((rect.top+rect.bottom)/2-innerHeight/2)<2;});
    assert.ok(await frame.evaluate(() => scrollY < document.querySelector('figure').offsetTop));
    await command('writing-desk-preview-align', {figure:'fig:target',needle:'A middle paragraph.',ratio:0});
    await frame.waitForFunction(() => {const rect=document.getElementById('fig:target').getBoundingClientRect();return Math.abs((rect.top+rect.bottom)/2-innerHeight/2)<2;});
    await command('writing-desk-preview-align', {figure:'fig:missing',needle:'A middle paragraph.',ratio:1});
    await frame.waitForFunction(() => {const rect=document.getElementById('middle').getBoundingClientRect();return Math.abs((rect.top+rect.bottom)/2-innerHeight/2)<2;});
    const settleScroll = () => frame.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const reverseMessages = () => page.evaluate(() => received.filter(message => message.type === 'writing-desk-preview-scroll-anchor'));
    await settleScroll();
    assert.deepEqual(await reverseMessages(), [], 'Restore and alignment must not reverse-synchronize.');
    await frame.evaluate(() => {dispatchEvent(new WheelEvent('wheel',{deltaY:20}));scrollBy(0,20);});
    await settleScroll();
    assert.deepEqual(await reverseMessages(), [], 'A synthetic wheel event must not authorize reverse synchronization.');
    await frame.evaluate(() => {window.trustedWheels=[];addEventListener('wheel',event=>trustedWheels.push(event.isTrusted));});
    await frame.locator('#middle').hover();
    const wheelStart = await frame.evaluate(() => scrollY);
    await page.mouse.wheel(0,20);
    await frame.waitForFunction(y => scrollY > y, wheelStart);
    await page.waitForFunction(() => received.some(message => message.type === 'writing-desk-preview-scroll-anchor' && message.text === 'A middle paragraph.'));
    const reverse = await reverseMessages();
    assert.equal(await frame.evaluate(() => trustedWheels.includes(true)), true);
    assert.deepEqual(reverse.at(-1), {type:'writing-desk-preview-scroll-anchor',document:'letter',nonce,text:'A middle paragraph.',ratio:2/3});
    const beforeAlign = reverse.length;
    await command('writing-desk-preview-align', {needle:'The final prose paragraph.'});
    await frame.waitForFunction(() => {const rect=document.getElementById('last').getBoundingClientRect();return Math.abs((rect.top+rect.bottom)/2-innerHeight/2)<2;});
    await settleScroll();
    assert.equal((await reverseMessages()).length, beforeAlign, 'Alignment must clear even fresh wheel intent.');
    await frame.locator('#last').hover();
    await page.mouse.wheel(0,20);
    await page.waitForFunction(count => received.filter(message => message.type === 'writing-desk-preview-scroll-anchor').length > count, beforeAlign);
    await settleScroll();
    const beforeRestore = (await reverseMessages()).length;
    const retainedY = await frame.evaluate(() => scrollY);
    const readyCount = await page.evaluate(() => received.filter(message => message.type === 'writing-desk-preview-ready').length);
    await command('writing-desk-preview-restore', {y:0});
    await page.waitForFunction(count => received.filter(message => message.type === 'writing-desk-preview-ready').length > count, readyCount);
    assert.equal(await page.evaluate(() => received.filter(message => message.type === 'writing-desk-preview-ready').at(-1).sameDocument), true);
    assert.equal(await frame.evaluate(() => scrollY), retainedY, 'Repeated handshake must preserve the living document position.');
    await frame.evaluate(() => scrollTo(0,0));
    await frame.waitForFunction(() => scrollY === 0);
    await settleScroll();
    assert.equal((await reverseMessages()).length, beforeRestore, 'Restore must clear even fresh wheel intent.');
    await command('writing-desk-preview-align', {needle:'A middle paragraph.'});
    await frame.waitForFunction(() => {const rect=document.getElementById('middle').getBoundingClientRect();return Math.abs((rect.top+rect.bottom)/2-innerHeight/2)<2;});
    await frame.locator('#middle').hover();
    await page.mouse.wheel(0,20);
    await page.waitForFunction(count => received.filter(message => message.type === 'writing-desk-preview-scroll-anchor').length > count, beforeRestore);
    await frame.evaluate(() => new Promise(resolve => setTimeout(resolve,220)));
    const afterExpiry = (await reverseMessages()).length;
    await frame.evaluate(() => scrollBy(0,20));
    await settleScroll();
    assert.equal((await reverseMessages()).length, afterExpiry, 'Old wheel intent must expire.');
    await command('writing-desk-preview-align', {figure:'fig:target'});
    await frame.waitForFunction(() => {const rect=document.getElementById('fig:target').getBoundingClientRect();return Math.abs((rect.top+rect.bottom)/2-innerHeight/2)<2;});
    await frame.locator('[id="fig:target"]').hover();
    await page.mouse.wheel(0,20);
    await settleScroll();
    assert.equal((await reverseMessages()).length, afterExpiry, 'Scrolling excluded end figures must not reverse-synchronize prose.');
    await frame.locator('#last').dblclick();
    await page.waitForFunction(() => received.some(message => message.type === 'writing-desk-preview-anchor' && message.text === 'The final prose paragraph.'));
  } finally {await browser.close();}
});
