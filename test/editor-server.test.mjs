import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {openStore} from '../editor/store.mjs';
import {startEditor} from '../editor/server.mjs';
import {zipFiles,crc32} from '../editor/archive.mjs';

const seed={letter:'# Public letter fixture',model:'# Public model fixture'};
const hash=text=>createHash('sha256').update(text).digest('hex');
async function folder(t){const directory=await fs.mkdtemp(path.join(os.tmpdir(),'contamination-editor-test-'));t.after(()=>fs.rm(directory,{recursive:true,force:true}));return directory;}
function unpack(bytes){
  const result=spawnSync(process.env.PYTHON||'python3',['-c','import io,json,sys,zipfile; z=zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())); print(json.dumps({n:z.read(n).decode("utf-8") for n in z.namelist()}))'],{input:bytes,maxBuffer:4*1024*1024});
  assert.equal(result.status,0,result.stderr?.toString());return JSON.parse(result.stdout.toString());
}
async function fixture(t,overrides={}){
  const directory=await fs.mkdtemp(path.join(os.tmpdir(),'contamination-editor-test-')),assets=path.join(directory,'assets');await fs.mkdir(assets);
  const indexPath=path.join(directory,'editor.html');await fs.writeFile(indexPath,'<!doctype html><script id="editor-config" type="application/json">__EDITOR_CONFIG__</script>');await fs.writeFile(path.join(assets,'app.js'),'window.ready=true;');await fs.writeFile(path.join(assets,'styles.css'),'body{color:black}');
  const renderDocuments=async documents=>{
    if(documents.letter.includes('INVALID'))throw new Error('An equation is incomplete.');
    return {letterHTML:'<!doctype html><nav class="letter-nav"><a href="simulator.html">Simulator</a><a href="simulator.html#settings=fixture">Scenario</a></nav><h1>'+documents.letter+'</h1>',reviewerLetterHTML:'<!doctype html><h1>REVIEW_LETTER_VARIANT</h1>',modelHTML:'<!doctype html><h1>'+documents.model+'</h1>',simulatorHTML:'<!doctype html><p>'+documents.model+'</p>',reviewerHTML:'<!doctype html><p>'+documents.model.replaceAll('AUTHOR_MARKER','')+'</p>'};
  };
  const workspacePath=path.join(directory,'workspace'),editor=await startEditor({workspacePath,port:0,seedDocuments:seed,renderDocuments,assetsDir:assets,indexPath,...overrides});t.after(async()=>{await editor.close();await fs.rm(directory,{recursive:true,force:true});});
  const request=async(route,{method='GET',body,headers={}}={})=>fetch(editor.url+route,{method,headers:{'X-Editor-Token':editor.token,...(method==='POST'?{'Content-Type':'application/json',Origin:editor.url}:{}),...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});
  return {directory,workspacePath,editor,request};
}

test('editor store keeps immutable versions, materialized Markdown and recoverable restores',async t=>{
  const directory=await folder(t);let store=await openStore({directory,seedDocuments:seed});
  const first=store.current();assert.equal(first.revision,1);assert.deepEqual(first.documents,seed);
  const second=await store.save({letter:'Revised letter',model:'Revised model'},{baseRevision:1});assert.equal(second.revision,2);assert.equal(second.parentRevision,1);
  assert.equal(await fs.readFile(path.join(directory,'letter.md'),'utf8'),'Revised letter');
  const restored=await store.restore(1,2);assert.equal(restored.revision,3);assert.equal(restored.restoredFrom,1);assert.deepEqual(restored.documents,seed);
  assert.equal((await store.get(2)).documents.letter,'Revised letter');assert.deepEqual((await store.history()).map(v=>v.revision),[3,2,1]);
  await store.close();store=await openStore({directory,seedDocuments:{letter:'NEW SEED MUST NOT REPLACE',model:'new'}});assert.equal(store.current().revision,3);assert.deepEqual(store.current().documents,seed);await store.close();
});

test('editor store preserves external Markdown edits and prevents a stale editor overwrite',async t=>{
  const directory=await folder(t);let store=await openStore({directory,seedDocuments:seed});
  await fs.writeFile(path.join(directory,'letter.md'),'Externally revised letter');
  await assert.rejects(store.save({letter:'Stale browser draft',model:seed.model},{baseRevision:1}),error=>error.status===409&&error.details.revision===2);
  assert.equal(store.current().documents.letter,'Externally revised letter');assert.equal((await store.get(1)).documents.letter,seed.letter);
  await store.close();await fs.writeFile(path.join(directory,'model.md'),'External model after close');store=await openStore({directory,seedDocuments:seed});assert.equal(store.current().revision,3);assert.equal(store.current().documents.model,'External model after close');await store.close();
});

test('editor store repairs interrupted mirrors without replacing a newer durable snapshot',async t=>{
  const directory=await folder(t);let store=await openStore({directory,seedDocuments:seed});
  const first=store.current();const latest=await store.save({letter:'Latest letter',model:'Latest model'},{baseRevision:1});await store.close();
  await fs.writeFile(path.join(directory,'letter.md'),seed.letter);await fs.writeFile(path.join(directory,'model.md'),seed.model);
  await fs.writeFile(path.join(directory,'materialized.json'),JSON.stringify({revision:1,hashes:first.hashes}));
  store=await openStore({directory,seedDocuments:seed});assert.equal(store.current().revision,2);assert.deepEqual(store.current().documents,latest.documents);assert.equal(await fs.readFile(path.join(directory,'letter.md'),'utf8'),'Latest letter');await store.close();
});

test('editor store locks writers, reclaims a dead-process lock and rejects corrupted snapshots',async t=>{
  const directory=await folder(t);let store=await openStore({directory,seedDocuments:seed});
  await assert.rejects(openStore({directory,seedDocuments:seed}),error=>error.status===409);await store.close();
  await fs.writeFile(path.join(directory,'.editor.lock'),JSON.stringify({pid:99999999,instance:randomUUID()}));store=await openStore({directory,seedDocuments:seed});await store.close();
  const snapshot=path.join(directory,'history','000000000001.json'),value=JSON.parse(await fs.readFile(snapshot,'utf8'));value.documents.letter='Tampered';await fs.writeFile(snapshot,JSON.stringify(value));
  await assert.rejects(openStore({directory,seedDocuments:seed}),error=>error.status===500&&/integrity/.test(error.message));assert.equal(JSON.parse(await fs.readFile(snapshot,'utf8')).documents.letter,'Tampered');
});

test('editor APIs require session secrets, exact local Host and same-origin saves',async t=>{
  const {editor,request}=await fixture(t);
  assert.equal((await fetch(editor.url+'/api/state')).status,403);
  assert.equal((await request('/api/state',{headers:{'X-Editor-Token':'é'.repeat(64)}})).status,403);
  assert.equal((await request('/api/save',{method:'POST',body:{baseRevision:1,documents:seed},headers:{Origin:'https://unrelated.example'}})).status,403);
  const foreign=await new Promise((resolve,reject)=>{const req=http.request(editor.url+'/api/state',{headers:{Host:'unrelated.example','X-Editor-Token':editor.token}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});assert.equal(foreign,403);
  assert.equal((await request('/api/state',{headers:{'X-Editor-Token':'wrong'}})).status,403);
  assert.equal((await request('/api/save',{method:'POST',body:{baseRevision:1,documents:seed},headers:{'Content-Type':'text/plain'}})).status,415);
  assert.equal((await request('/../server.mjs')).status,404);assert.equal((await request('/%2e%2e/server.mjs')).status,404);
  const index=await fetch(editor.url+'/editor.html');assert.equal(index.status,200);const indexText=await index.text();assert.ok(indexText.includes(editor.token));assert.ok(!indexText.includes(seed.letter));assert.match(index.headers.get('content-security-policy'),/connect-src 'self'/);assert.equal(index.headers.get('access-control-allow-origin'),null);
  assert.equal((await fetch(editor.url+'/preview/letter?revision=1&token=wrong')).status,403);
  assert.equal((await fetch(editor.url+'/preview/simulator?revision=1&token=wrong')).status,403);
  const simulatorPreview=await fetch(editor.url+'/preview/simulator?revision=1&token='+editor.previewToken);assert.equal(simulatorPreview.status,200);assert.ok((await simulatorPreview.text()).includes(seed.model));
  const reviewPreview=await fetch(editor.url+'/preview/letter?revision=1&audience=review&token='+editor.previewToken);assert.equal(reviewPreview.status,200);assert.ok((await reviewPreview.text()).includes('REVIEW_LETTER_VARIANT'));
  assert.equal((await fetch(editor.url+'/preview/letter?revision=1&audience=unknown&token='+editor.previewToken)).status,400);
  const references=await request('/api/references');assert.equal(references.status,200);assert.equal((await references.json()).schema,'citation-inator.cache.v1');
  const asset=await fetch(editor.url+'/vendor/draft-editor/src/editor/editor.js');assert.equal(asset.status,200);assert.match(asset.headers.get('content-type'),/javascript/);
  assert.equal((await fetch(editor.url+'/vendor/draft-editor/LICENSE')).status,404);assert.equal((await fetch(editor.url+'/vendor/draft-editor/../../editor/server.mjs')).status,404);
});

test('invalid drafts stay saved while stale HTML exports are blocked and Markdown remains available',async t=>{
  const {request,editor}=await fixture(t);const invalid={letter:'INVALID private draft',model:'Model retained'};
  const saved=await request('/api/save',{method:'POST',body:{baseRevision:1,documents:invalid}});assert.equal(saved.status,200);const state=await saved.json();assert.equal(state.revision,2);assert.deepEqual(state.documents,invalid);assert.deepEqual(state.preview,{revision:1,stale:true,error:'An equation is incomplete.'});
  assert.equal((await request('/api/export?kind=letter&revision=2')).status,409);
  const markdown=await request('/api/export?kind=letter-md&revision=2');assert.equal(await markdown.text(),invalid.letter);
  assert.equal((await request('/api/export?kind=markdown&revision=1')).status,409);
  const sourceZip=await request('/api/export?kind=markdown&revision=2');assert.deepEqual(unpack(Buffer.from(await sourceZip.arrayBuffer())),{'letter.md':invalid.letter,'model.md':invalid.model});
  const preview=await fetch(editor.url+'/preview/letter?revision=1&token='+editor.previewToken);assert.equal(preview.status,200);assert.match(preview.headers.get('content-security-policy'),/connect-src 'none'/);assert.ok(!(await preview.text()).includes(invalid.letter));
  assert.equal((await fetch(editor.url+'/preview/letter?revision=2&token='+editor.previewToken)).status,409);
});

test('concurrent browser saves conflict instead of silently replacing a newer version',async t=>{
  const {request}=await fixture(t);const bodies=['First browser','Other browser'].map(letter=>({baseRevision:1,documents:{letter,model:seed.model}}));
  const results=await Promise.all(bodies.map(body=>request('/api/save',{method:'POST',body})));assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  const current=await (await request('/api/state')).json();assert.equal(current.revision,2);assert.ok(bodies.some(body=>body.documents.letter===current.documents.letter));
  const history=await (await request('/api/history')).json();assert.equal(history.versions.length,2);
  const restore=await request('/api/restore',{method:'POST',body:{baseRevision:2,revision:1}});const restored=await restore.json();assert.equal(restored.revision,3);assert.deepEqual(restored.documents,seed);
});

test('submission exports omit raw Markdown and preserve reviewer HTML plus verifiable hashes',async t=>{
  const {request}=await fixture(t);const documents={letter:'Authored letter',model:'AUTHOR_MARKER model notes'};
  const saved=await (await request('/api/save',{method:'POST',body:{baseRevision:1,documents}})).json();assert.equal(saved.preview.stale,false);
  const attachment=await request('/api/export?kind=bundle&revision=2');assert.equal(attachment.status,200);assert.match(attachment.headers.get('content-disposition'),/submission-files\.zip/);
  const files=unpack(Buffer.from(await attachment.arrayBuffer()));assert.deepEqual(Object.keys(files).sort(),['build-receipt.json','letter.html','simulation.html']);assert.ok(!files['simulation.html'].includes('AUTHOR_MARKER'));
  const receipt=JSON.parse(files['build-receipt.json']);assert.equal(receipt.sourceHashes.model,hash(documents.model));assert.equal(receipt.artifactHashes['simulation.html'],hash(files['simulation.html']));assert.equal(receipt.artifactHashes['letter.html'],hash(files['letter.html']));assert.ok(!JSON.stringify(receipt).includes('AUTHOR_MARKER'));
  const companionLinks=[...files['letter.html'].matchAll(/href="([^"]+)"/g)].map(match=>match[1]);assert.deepEqual(companionLinks,['simulation.html','simulation.html#settings=fixture']);for(const href of companionLinks)assert.ok(Object.hasOwn(files,href.split('#')[0]));
  assert.match(await (await request('/api/export?kind=letter&revision=2')).text(),/href="simulator\.html"/);
  const reviewer=await request('/api/export?kind=reviewer&revision=2');assert.match(reviewer.headers.get('content-disposition'),/simulation\.html/);
});

test('archive output is standard, deterministic UTF-8 ZIP and rejects unsafe paths',()=>{
  assert.equal(crc32(Buffer.from('123456789')),0xcbf43926);
  const files={'letter.md':'Unicode: Δ and naïve','notes/model.md':'A second file'};const first=zipFiles(files);assert.deepEqual(first,zipFiles(files));assert.deepEqual(unpack(first),files);
  for(const name of ['../private','/absolute','a/../private','a\\b','a//b'])assert.throws(()=>zipFiles({[name]:'text'}));
});


test('preview bridge binds one parent nonce, validates commands and never enters exports',async t=>{
  const {request,editor}=await fixture(t);
  const preview=await fetch(editor.url+'/preview/letter?revision=1&token='+editor.previewToken),html=await preview.text();
  const bridge=html.match(/<script data-writing-desk-scroll>([\s\S]*?)<\/script>/)?.[1];assert.ok(bridge);
  for(const privateValue of [seed.letter,seed.model,editor.token,editor.previewToken])assert.ok(!bridge.includes(privateValue));
  const handlers={},frames=[],messages=[],restores=[],thumbnails=[],parent={postMessage:(message,target)=>messages.push({message,target})},window={scrollY:314,scrollTo:(x,y)=>restores.push([x,y]),setWritingDeskFigureThumbnails:enabled=>thumbnails.push(enabled)};let removedNavigation=false;
  vm.runInNewContext(bridge,{window,parent,document:{childNodes:[],querySelectorAll:selector=>selector==='.letter-nav'?[{remove:()=>{removedNavigation=true;}}]:[],addEventListener:()=>{}},addEventListener:(name,handler)=>{handlers[name]=handler;},requestAnimationFrame:handler=>frames.push(handler)});assert.equal(removedNavigation,true);
  handlers.scroll();assert.equal(frames.length,0);assert.deepEqual(messages,[]);
  for(const event of [{source:{},data:{type:'writing-desk-preview-restore',document:'letter',y:20}},{source:parent,data:{type:'writing-desk-preview-restore',document:'model',y:20}},{source:parent,data:{type:'writing-desk-preview-restore',document:'letter',y:Infinity}},{source:parent,data:{type:'writing-desk-preview-restore',document:'letter',y:-1}},{source:parent,data:{type:'writing-desk-preview-restore',document:'letter',y:10000001}}])handlers.message(event);
  assert.deepEqual(restores,[]);handlers.message({source:parent,data:{type:'writing-desk-preview-restore',document:'letter',y:640}});assert.deepEqual(restores,[]);
  const nonce='12345678-abcd-4321-abcd-123456789abc';
  handlers.message({source:parent,data:{type:'writing-desk-preview-restore',document:'letter',y:800,nonce}});assert.deepEqual(restores,[[0,800]]);assert.deepEqual(JSON.parse(JSON.stringify(messages.at(-1))),{message:{type:'writing-desk-preview-ready',document:'letter',nonce,sameDocument:false},target:'*'});
  handlers.scroll();handlers.scroll();assert.equal(frames.length,1);frames.shift()();
  assert.deepEqual(JSON.parse(JSON.stringify(messages.at(-1))),{message:{type:'writing-desk-preview-scroll',document:'letter',nonce,y:314},target:'*'});
  const messageCount=messages.length;
  for(const otherNonce of ['<invalid>','aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee'])handlers.message({source:parent,data:{type:'writing-desk-preview-restore',document:'letter',y:900,nonce:otherNonce}});
  assert.equal(messages.length,messageCount);assert.deepEqual(restores,[[0,800]]);
  handlers.message({source:parent,data:{type:'writing-desk-preview-restore',document:'letter',y:900,nonce}});
  assert.deepEqual(restores,[[0,800]],'Repeated handshake must preserve hash-anchor position.');
  assert.deepEqual(JSON.parse(JSON.stringify(messages.at(-1))),{message:{type:'writing-desk-preview-ready',document:'letter',nonce,sameDocument:true},target:'*'});
  for(const event of [{source:{},data:{type:'writing-desk-preview-thumbnails',document:'letter',nonce,enabled:true}},{source:parent,data:{type:'writing-desk-preview-thumbnails',document:'model',nonce,enabled:true}},{source:parent,data:{type:'writing-desk-preview-thumbnails',document:'letter',nonce:'wrong',enabled:true}},{source:parent,data:{type:'writing-desk-preview-thumbnails',document:'letter',nonce,enabled:'true'}}])handlers.message(event);
  assert.deepEqual(thumbnails,[]);handlers.message({source:parent,data:{type:'writing-desk-preview-thumbnails',document:'letter',nonce,enabled:true}});assert.deepEqual(thumbnails,[true]);
  const links=[{href:'simulator.html',navigation:true},{href:'simulation.html#settings=fixture'},{href:'#eq-one'},{href:'https://doi.org/10.0000/example'}].map(link=>({...link,textContent:'Readable label',getAttribute(){return this.href;},closest(){return this.navigation;},remove(){this.removed=true;},replaceWith(value){this.replacement=value;}}));
  vm.runInNewContext(bridge,{window:parent,parent,URL,location:{href:editor.url+'/preview/letter?revision=1'},document:{querySelectorAll:selector=>selector==='a[href]'?links:[],createTextNode:text=>({text})}});
  assert.equal(links[0].removed,true);assert.equal(links[1].replacement.text,'Readable label');for(const link of links.slice(2)){assert.equal(link.removed,undefined);assert.equal(link.replacement,undefined);}
  const modelPreview=await fetch(editor.url+'/preview/model?revision=1&token='+editor.previewToken);assert.match(await modelPreview.text(),/\)\("model", /);
  for(const kind of ['letter','simulator','reviewer'])assert.ok(!(await (await request('/api/export?kind='+kind+'&revision=1')).text()).includes('data-writing-desk-scroll'));
  const bundle=unpack(Buffer.from(await (await request('/api/export?kind=bundle&revision=1')).arrayBuffer()));for(const name of ['letter.html','simulation.html'])assert.ok(!bundle[name].includes('data-writing-desk-scroll'));
});


test('direct PDF capability is optional, current-version guarded and fails without exposing private content',async t=>{
  const received=[];const provider={capability:async()=>({available:true,engine:'Chrome/Chromium'}),create:async html=>{received.push(html);return Buffer.from('%PDF-1.7\nfixture');}};
  const {request}=await fixture(t,{pdfProvider:provider});const state=await (await request('/api/state')).json();assert.equal(state.pdf.available,true);
  const exported=await request('/api/export?kind=pdf&revision=1');assert.equal(exported.status,200);assert.equal(exported.headers.get('content-type'),'application/pdf');assert.match(exported.headers.get('content-disposition'),/letter\.pdf/);assert.ok((await exported.text()).startsWith('%PDF-'));assert.equal(received.length,1);assert.ok(!received[0].includes('data-writing-desk-scroll'));
  const reviewPDF=await request('/api/export?kind=reviewer-pdf&revision=1');assert.equal(reviewPDF.status,200);assert.match(reviewPDF.headers.get('content-disposition'),/letter-review\.pdf/);assert.ok(received[1].includes('REVIEW_LETTER_VARIANT'));
  const reviewHTML=await request('/api/export?kind=reviewer-letter&revision=1');assert.equal(reviewHTML.status,200);assert.match(reviewHTML.headers.get('content-disposition'),/letter-review\.html/);assert.ok((await reviewHTML.text()).includes('REVIEW_LETTER_VARIANT'));
  await request('/api/save',{method:'POST',body:{baseRevision:1,documents:{letter:'INVALID',model:'model'}}});for(const kind of ['pdf','reviewer-pdf','reviewer-letter']){assert.equal((await request('/api/export?kind='+kind+'&revision=1')).status,409);assert.equal((await request('/api/export?kind='+kind+'&revision=2')).status,409);}assert.equal(received.length,2);
  const unavailable=await fixture(t,{pdfProvider:{capability:async()=>({available:false,reason:'No local browser'}),create:async()=>{throw Error('must not run');}}});assert.equal((await (await unavailable.request('/api/state')).json()).pdf.available,false);assert.equal((await unavailable.request('/api/export?kind=pdf&revision=1')).status,503);
  const failure=await fixture(t,{pdfProvider:{capability:async()=>({available:true}),create:async()=>{throw Error('PRIVATE SOURCE MUST NOT APPEAR');}}});const failed=await failure.request('/api/export?kind=pdf&revision=1');assert.equal(failed.status,503);assert.ok(!(await failed.text()).includes('PRIVATE SOURCE'));
});


test('stale-lock recovery cannot let a delayed second caller unlink the new owner', {timeout:5000}, async t=>{
  const directory=await fs.realpath(await folder(t)),lockPath=path.join(directory,'.editor.lock');
  await fs.writeFile(lockPath,JSON.stringify({pid:99999999,instance:randomUUID()}));
  let firstArrival,secondArrival,releaseFirst,releaseSecond;
  const arrivedFirst=new Promise(resolve=>firstArrival=resolve),arrivedSecond=new Promise(resolve=>secondArrival=resolve);
  const firstGate=new Promise(resolve=>releaseFirst=resolve),secondGate=new Promise(resolve=>releaseSecond=resolve);
  const original=fs.unlink.bind(fs);let unlinks=0;
  const mocked=t.mock.method(fs,'unlink',async filename=>{
    if(filename===lockPath){unlinks++;if(unlinks===1){firstArrival();await firstGate;}else if(unlinks===2){secondArrival();await secondGate;}}
    return original(filename);
  });
  const opened=[];t.after(async()=>{releaseFirst();releaseSecond();mocked.mock.restore();for(const store of opened)await store.close();});
  const first=openStore({directory,seedDocuments:seed}).then(store=>{opened.push(store);return {store};},error=>({error}));
  await arrivedFirst;
  const second=openStore({directory,seedDocuments:seed}).then(store=>{opened.push(store);return {store};},error=>({error}));
  const next=await Promise.race([second.then(result=>({kind:'settled',result})),arrivedSecond.then(()=>({kind:'second-unlink'}))]);
  releaseFirst();const a=await first;
  // The old implementation reached this second gate and then deleted a's lock.
  if(next.kind==='second-unlink')releaseSecond();
  const b=await second;
  assert.ok(a.store);assert.equal(b.error?.status,409);assert.equal(unlinks,1);
  const owner=JSON.parse(await fs.readFile(lockPath,'utf8'));assert.equal(owner.pid,process.pid);
  await assert.rejects(openStore({directory,seedDocuments:seed}),error=>error.status===409);
});

test('an interrupted recovery fails closed without deleting its stale lock',async t=>{
  const directory=await folder(t),instance=randomUUID(),lockPath=path.join(directory,'.editor.lock'),marker='.editor.recovery-'+instance+'.json';
  const stale=JSON.stringify({pid:99999999,instance});await fs.writeFile(lockPath,stale);await fs.writeFile(path.join(directory,marker),JSON.stringify({pid:99999998,instance:randomUUID()}));
  await assert.rejects(openStore({directory,seedDocuments:seed}),error=>error.status===409&&error.message.includes(marker));
  assert.equal(await fs.readFile(lockPath,'utf8'),stale);await fs.access(path.join(directory,marker));
});

test('store closing drains accepted writes and rejects later writes before releasing ownership',async t=>{
  const directory=await folder(t);let store=await openStore({directory,seedDocuments:seed});
  const pending=store.save({letter:'Accepted before close',model:seed.model},{baseRevision:1});const closing=store.close();
  await assert.rejects(store.save({letter:'Too late',model:seed.model},{baseRevision:2}),error=>error.status===503);
  assert.equal((await pending).revision,2);await closing;
  store=await openStore({directory,seedDocuments:seed});assert.equal(store.current().documents.letter,'Accepted before close');assert.equal(store.current().revision,2);await store.close();
});

test('server closing waits for an accepted partial-body save and returns its saved response', {timeout:5000},async t=>{
  let request;t.after(()=>request?.destroy());
  const {editor,workspacePath}=await fixture(t),documents={letter:'Accepted HTTP save',model:seed.model},body=JSON.stringify({baseRevision:1,documents});
  let entered;const accepted=new Promise(resolve=>{entered=resolve;});editor.server.once('request',()=>entered());
  const response=new Promise(resolve=>{
    request=http.request(editor.url+'/api/save',{method:'POST',headers:{'X-Editor-Token':editor.token,Origin:editor.url,'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},reply=>{
      const chunks=[];reply.on('data',chunk=>chunks.push(chunk));reply.on('end',()=>resolve({status:reply.statusCode,body:Buffer.concat(chunks).toString('utf8')}));
    });request.on('error',error=>resolve({error}));request.write(body.slice(0,20));
  });
  await accepted;const closing=editor.close();assert.equal(editor.close(),closing);
  await assert.rejects(openStore({directory:workspacePath,seedDocuments:seed}),error=>error.status===409);
  request.end(body.slice(20));const result=await response;await closing;
  assert.equal(result.status,200,result.error?.message);assert.equal(JSON.parse(result.body).revision,2);
  const store=await openStore({directory:workspacePath,seedDocuments:seed});assert.deepEqual(store.current().documents,documents);await store.close();
});

test('original wording is an authenticated on-demand comparison and returns current ranges without baseline prose',async t=>{
  const escape=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const renderDocuments=async documents=>({letterHTML:'<article class="letter"><p>'+escape(documents.letter)+'</p></article>',modelHTML:'<main class="letter"><p>'+escape(documents.model)+'</p></main>',simulatorHTML:'<p>Simulator fixture</p>',reviewerHTML:'<p>Reviewer fixture</p>'});
  const current={letter:'The quick red fox rested near the old oak tree.',model:'The model retains two independent response groups.'};
  const {request,editor,workspacePath}=await fixture(t,{seedDocuments:current,renderDocuments});
  assert.equal((await request('/api/original?document=letter&revision=1',{headers:{'X-Editor-Token':'wrong'}})).status,403);
  assert.equal((await request('/api/original?document=unknown&revision=1')).status,400);
  assert.equal((await request('/api/original?document=letter&revision=1')).status,404);
  assert.equal((await request('/api/state')).status,200);
  const baseline={letter:'BASELINE_ONLY_SENTINEL. The quick brown fox rested near the old oak tree.',model:current.model},directory=path.join(workspacePath,'baselines');
  await fs.mkdir(directory);
  const files={};
  for(const name of ['letter','model']){const filename='initial-assistant-'+name+'.md';await fs.writeFile(path.join(directory,filename),baseline[name]);files[filename]={sha256:hash(baseline[name])};}
  await fs.writeFile(path.join(directory,'manifest.json'),JSON.stringify({schema:'contamination.manuscript-baseline.v1',originRevision:1,files}));
  const response=await request('/api/original?document=letter&revision=1');assert.equal(response.status,200);const body=await response.json();
  assert.equal(body.currentText,current.letter);assert.equal(body.baseline.revision,1);assert.equal(body.document,'letter');assert.equal(body.limited,false);
  assert.ok(!JSON.stringify(body).includes('BASELINE_ONLY_SENTINEL'));assert.ok(!JSON.stringify(body).includes('brown'));
  const marked=body.ranges.map(range=>body.currentText.slice(range.start,range.end)).join('|');assert.match(marked,/fox rested near the old oak tree/);assert.ok(!marked.includes('red'));
  const model=await (await request('/api/original?document=model&revision=1')).json();assert.equal(model.currentText,current.model);assert.equal(model.matchedWords,7);
  const exported=await (await request('/api/export?kind=letter&revision=1')).text();assert.ok(!exported.includes('original-wording'));assert.ok(!exported.includes('BASELINE_ONLY_SENTINEL'));
  await fs.writeFile(path.join(directory,'initial-assistant-letter.md'),'UNVERIFIED REPLACEMENT');assert.equal((await request('/api/original?document=letter&revision=1')).status,409);
});
