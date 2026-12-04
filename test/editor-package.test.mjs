import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {portableFiles} from '../tools/package-editor.mjs';

test('portable package uses an allowlist, generic defaults and complete dependency hashes',async()=>{
 const files=await portableFiles(),names=Object.keys(files),manifest=JSON.parse(files['PACKAGE-MANIFEST.json']);
 assert.ok(!names.some(name=>/^(?:\.git\/|test\/|node_modules\/|editor-workspace\/)|\/history\/|\.pdf$|current\.json$/.test(name)));
 assert.ok(!files['manuscripts/letter.md'].includes('Our recent study'));
 assert.ok(files['editor/server.mjs']);assert.ok(files['vendor/cite/LICENSE']);assert.ok(files['vendor/draft-editor/LICENSE']);
 const pkg=JSON.parse(files['package.json']);assert.ok(!pkg.dependencies);assert.ok(!pkg.devDependencies);
 for(const [name,record] of Object.entries(manifest.files))assert.equal(createHash('sha256').update(files[name]).digest('hex'),record.sha256,name);
 const custom=await portableFiles({documents:{letter:'# EXPLICIT_CURRENT_FIXTURE',model:'# Explicit model'}});
 assert.equal(custom['manuscripts/letter.md'],'# EXPLICIT_CURRENT_FIXTURE');
 assert.ok(!Object.values(files).some(value=>String(value).includes('EXPLICIT_CURRENT_FIXTURE')));
});

test('selected original baseline is explicit, hash checked and separate from version history',async()=>{
 const documents={'initial-assistant-letter.md':'Original public fixture','initial-assistant-model.md':'Original model fixture'},digest=value=>createHash('sha256').update(value).digest('hex');
 const manifest={schema:'contamination.manuscript-baseline.v1',label:'Initial assistant draft',originRevision:1,files:Object.fromEntries(Object.entries(documents).map(([name,text])=>[name,{sha256:digest(text)}]))};
 const plain=await portableFiles();assert.ok(!Object.keys(plain).some(name=>name.includes('/baselines/')));
 const selected=await portableFiles({baseline:{manifest,documents}});
 assert.equal(selected['manuscripts/baselines/initial-assistant-letter.md'],documents['initial-assistant-letter.md']);
 assert.ok(!Object.keys(selected).some(name=>name.includes('/history/')));
 await assert.rejects(portableFiles({baseline:{manifest,documents:{...documents,'initial-assistant-letter.md':'Changed'}}}),/integrity/);
});

test('extracted portable package runs and exports without node_modules or the checkout',async t=>{
 const directory=await fs.mkdtemp(path.join(os.tmpdir(),'writing-desk-portable-test-'));t.after(()=>fs.rm(directory,{recursive:true,force:true}));
 const files=await portableFiles();
 for(const [name,bytes] of Object.entries(files)){const target=path.join(directory,name);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,bytes);}
 const child=spawn(process.execPath,['editor/server.mjs','--workspace','manuscripts','--port','0'],{cwd:directory,stdio:['ignore','pipe','pipe']});
 t.after(async()=>{if(child.exitCode===null){child.kill('SIGTERM');await once(child,'exit');}});
 let stderr='';child.stderr.on('data',bytes=>{stderr+=bytes;});
 const url=await new Promise((resolve,reject)=>{let output='';const timeout=setTimeout(()=>reject(new Error('Portable startup timed out: '+stderr)),15000);child.once('exit',code=>{clearTimeout(timeout);reject(new Error('Portable startup exited '+code+': '+stderr));});child.stdout.on('data',bytes=>{output+=bytes;const match=output.match(/Writing desk: (http:\/\/127\.0\.0\.1:\d+)\/editor.html/);if(match){clearTimeout(timeout);resolve(match[1]);}});});
 const index=await (await fetch(url+'/editor.html')).text(),config=JSON.parse(index.match(/<script id="editor-config" type="application\/json">([\s\S]*?)<\/script>/)[1]);
 const state=await (await fetch(url+'/api/state',{headers:{'X-Editor-Token':config.token}})).json();assert.equal(state.preview.stale,false);
 const saved=await fetch(url+'/api/save',{method:'POST',headers:{'X-Editor-Token':config.token,Origin:url,'Content-Type':'application/json'},body:JSON.stringify({baseRevision:state.revision,documents:{...state.documents,letter:state.documents.letter+'\n\nPortable saved fixture.'}})});
 assert.equal(saved.status,200);const latest=await saved.json();assert.equal(latest.revision,state.revision+1);
 for(const kind of ['letter','simulator','reviewer']){
  const response=await fetch(url+'/api/export?kind='+kind+'&revision='+latest.revision,{headers:{'X-Editor-Token':config.token}});assert.equal(response.status,200);assert.match(await response.text(),/^<!doctype html>/i);
 }
 assert.match(await fs.readFile(path.join(directory,'manuscripts/letter.md'),'utf8'),/Portable saved fixture/);
});
