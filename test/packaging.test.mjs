import {fixtureArtifacts} from './fixture-pages.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);

test('vendored dependency bytes match the reviewed provenance manifest',async()=>{
  const manifest=JSON.parse(await fs.readFile(new URL('vendor/manifest.json',root),'utf8'));
  for(const [name,expected] of Object.entries(manifest.sha256)){
    const bytes=await fs.readFile(new URL(name,root));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),expected,`${name} changed without provenance review`);
  }
});
test('both standalone distributions retain permission notices and simulator does not point to letter',async()=>{
  for(const name of ['simulator.html','letter.html','simulator-review.html']){
    const html=name==='letter.html'?(await fixtureArtifacts()).letterHTML:await fs.readFile(new URL(name,root),'utf8');
    assert.ok(html.includes('Permission is hereby granted'),'Missing MIT permission notice');
    assert.ok(html.includes('2026 draft.inator contributors'),'Missing draft attribution');
    assert.ok(html.includes('Khan Academy'),'Missing formula-renderer notice');
    if(name==='simulator.html')assert.ok(!/letter\.html/i.test(html),'Simulator must stand independently from letter');
  }
});
test('reviewer artifact removes direct identities and shares identical calculation and UI code',async()=>{
  const ordinary=await fs.readFile(new URL('simulator.html',root),'utf8');
  const reviewer=await fs.readFile(new URL('simulator-review.html',root),'utf8');
  assert.ok(!/(randal|sagarin|\bcox\b|03580-5|0009-0002-3427-7190|0000-0002-1419-9335)/i.test(reviewer));
  assert.ok(reviewer.includes('10.1111/j.1467-9280.1992.tb00038.x'),'Reviewer version must retain Buss attribution');
  const worker=html=>html.match(/<script id="simulation-worker" type="text\/plain">([\s\S]*?)<\/script>/)[1];
  assert.equal(worker(ordinary),worker(reviewer),'Reviewer calculations drifted');
  const app=html=>html.match(/<script>(\/\/ Independent incoming records[\s\S]*?)<\/script>/)[1];
  assert.equal(app(ordinary),app(reviewer),'Reviewer controls drifted');
});
