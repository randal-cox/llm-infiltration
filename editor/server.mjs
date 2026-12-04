import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {openStore,EditorError,revisionNumber} from './store.mjs';
import {zipFiles} from './archive.mjs';
import {compareUnchangedWords} from './word-comparison.mjs';
import {proseFromHTML} from './preview-prose.mjs';
import {previewBridgeHTML} from './preview-bridge.mjs';

const here=path.dirname(fileURLToPath(import.meta.url)),root=path.dirname(here);
const bodyLimit=3*1024*1024;
const editorPolicy="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; frame-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'; frame-ancestors 'none'";
const previewPolicy="default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline' data:; img-src data:; font-src data:; connect-src 'none'; worker-src blob:; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
const jsonSafe=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const digest=text=>createHash('sha256').update(text).digest('hex');
function sameSecret(actual,expected){return typeof actual==='string'&&/^[0-9a-f]{64}$/.test(actual)&&actual.length===expected.length&&timingSafeEqual(Buffer.from(actual),Buffer.from(expected));}
async function requestJSON(request){
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers['content-type']||''))throw new EditorError(415,'Use a JSON request.');
  const chunks=[];let size=0;
  for await(const chunk of request){size+=chunk.length;if(size>bodyLimit)throw new EditorError(413,'This request is too large.');chunks.push(chunk);}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new EditorError(400,'The request could not be read.');}
}
function send(response,status,body,type='application/json; charset=utf-8',headers={}){
  response.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Security-Policy':editorPolicy,...headers});
  response.end(type.startsWith('application/json')?JSON.stringify(body):body);
}
const attach=(response,name,body,type)=>send(response,200,body,type,{'Content-Disposition':`attachment; filename="${name}"`});
function safeRenderError(error){return typeof error?.message==='string'?error.message.slice(0,1600):'This version could not be prepared. Review the document syntax.';}
function previewDocument(html,documentId){
  return previewBridgeHTML(html,documentId);
}

export async function startEditor(options={}){
  const workspace=path.resolve(options.workspace||options.workspacePath||path.join(root,'editor-workspace'));
  const port=options.port??47831;
  if(!Number.isInteger(port)||port<0||port>65535)throw new EditorError(400,'Choose a port between 0 and 65535.');
  const render=options.renderDocuments||((documents)=>import('./renderer.mjs').then(module=>module.renderDocuments(documents)));
  const pdfProvider=options.pdfProvider||{
    capability:()=>import('./pdf.mjs').then(module=>module.pdfCapability()),
    create:html=>import('./pdf.mjs').then(module=>module.createPDF(html))
  };
  let pdf;
  try{
    const capability=await pdfProvider.capability();
    pdf={available:capability?.available===true,engine:'Chrome/Chromium',...(capability?.reason?{reason:String(capability.reason).slice(0,240)}:{})};
  }catch{pdf={available:false,engine:'Chrome/Chromium',reason:'Direct PDF is unavailable. Use Print / Save as PDF.'};}
  const seed=options.seedDocuments||{
    letter:await fs.readFile(path.join(here,'seeds','letter.md'),'utf8'),
    model:await fs.readFile(path.join(here,'seeds','model.md'),'utf8')
  };
  const store=await openStore({directory:workspace,seedDocuments:seed});
  const token=randomBytes(32).toString('hex'),previewToken=randomBytes(32).toString('hex');
  const cache=new Map(),validity=new Map();let lastGood=null,mutations=Promise.resolve(),origin,originalCache=null;
  async function prepare(revision){
    if(cache.has(revision))return cache.get(revision);
    const promise=(async()=>{
      const snapshot=await store.get(revision);
      try{
        const rendered=await render({...snapshot.documents});
        if(!rendered||['letterHTML','modelHTML','simulatorHTML','reviewerHTML'].some(name=>typeof rendered[name]!=='string'))throw new Error('The preview could not be prepared.');
        const result={valid:true,rendered,error:null};validity.set(revision,{valid:true,error:null});return result;
      }catch(error){const result={valid:false,rendered:null,error:safeRenderError(error)};validity.set(revision,{valid:false,error:result.error});return result;}
    })();
    cache.set(revision,promise);
    for(const key of cache.keys()){if(cache.size<=8)break;if(key!==revision&&key!==lastGood&&key!==store.current().revision)cache.delete(key);}
    return promise;
  }
  async function refresh(snapshot){
    const current=await prepare(snapshot.revision);
    if(current.valid)lastGood=snapshot.revision;
    else if(lastGood===null){for(const candidate of await store.history()){if(candidate.revision>=snapshot.revision)continue;if((await prepare(candidate.revision)).valid){lastGood=candidate.revision;break;}}}
    return current;
  }
  async function state(){
    const snapshot=store.current(),current=await refresh(snapshot);
    return {workspaceId:store.workspaceId,revision:snapshot.revision,savedAt:snapshot.savedAt,documents:snapshot.documents,preview:{revision:lastGood,stale:lastGood!==snapshot.revision,error:current.error},pdf};
  }
  function enqueue(task){const result=mutations.then(task);mutations=result.catch(()=>{});return result;}
  await refresh(store.current());
  const assets=options.assetsDir||here,indexPath=options.indexPath||path.join(root,'editor.html');
  const vendorAssets=new Map();
  try{
    const manifest=JSON.parse(await fs.readFile(path.join(root,'vendor','draft-editor','manifest.json'),'utf8'));
    for(const item of manifest.files||[]){
      if(typeof item.file==='string'&&item.file.startsWith('vendor/draft-editor/')&&/\.(?:js|css)$/.test(item.file)&&path.posix.normalize(item.file)===item.file&&!item.file.includes('\\'))vendorAssets.set('/'+item.file,{filename:path.join(root,item.file),hash:item.sha256});
    }
    const provenance=JSON.parse(await fs.readFile(path.join(root,'vendor','manifest.json'),'utf8'));
    vendorAssets.set('/vendor/katex/katex.mjs',{filename:path.join(root,'vendor/katex/katex.mjs'),hash:provenance.sha256['vendor/katex/katex.mjs']});
  }catch(error){if(error.code!=='ENOENT'){await store.close();throw error;}}

  let closing=false,closePromise;const accepted=new Map();
  const server=http.createServer(async(request,response)=>{
    if(closing){send(response,503,{error:'The editor is closing. Reopen it before saving.'});return;}
    let finished;const handling=new Promise(resolve=>{finished=resolve;});accepted.set(handling,response);
    try{
      if(request.headers.host!==new URL(origin).host)throw new EditorError(403,'This editor accepts local requests only.');
      const url=new URL(request.url,origin);
      if(url.origin!==origin)throw new EditorError(403,'This editor accepts local requests only.');
      if(request.method!=='GET'&&request.method!=='POST'&&request.method!=='HEAD')throw new EditorError(405,'That method is not available.');
      if(request.method==='HEAD'){response.writeHead(200,{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});response.end();return;}
      const preview=url.pathname.match(/^\/preview\/(letter|model|simulator)$/);
      if(preview){
        if(request.method!=='GET')throw new EditorError(405,'That method is not available.');
        if(!sameSecret(url.searchParams.get('token'),previewToken))throw new EditorError(403,'This preview link has expired. Reload the editor.');
        const revision=revisionNumber(url.searchParams.get('revision')),result=await prepare(revision);
        if(!result.valid)throw new EditorError(409,'This version has no current preview.');
        const audience=url.searchParams.get('audience')||'public';
        if(audience!=='public'&&audience!=='review')throw new EditorError(400,'Choose the public or review audience.');
        const html=result.rendered[preview[1]==='letter'?(audience==='review'?'reviewerLetterHTML':'letterHTML'):preview[1]==='model'?(audience==='review'?'reviewerModelHTML':'modelHTML'):(audience==='review'?'reviewerHTML':'simulatorHTML')];
        if(typeof html!=='string')throw new EditorError(409,'This reviewer preview is unavailable. Reload the editor.');
        send(response,200,previewDocument(html,preview[1]),'text/html; charset=utf-8',{'Content-Security-Policy':previewPolicy});return;
      }
      if(url.pathname.startsWith('/api/')){
        if(!sameSecret(request.headers['x-editor-token'],token))throw new EditorError(403,'This session has expired. Reload the editor.');
        if(request.method==='POST'){
          if(request.headers.origin!==origin)throw new EditorError(403,'This editor accepts saves from its own window only.');
          const body=await requestJSON(request);
          if(url.pathname==='/api/save'){
            const result=await enqueue(async()=>{const snapshot=await store.save(body.documents,{baseRevision:body.baseRevision});await refresh(snapshot);return state();});send(response,200,result);return;
          }
          if(url.pathname==='/api/restore'){
            const result=await enqueue(async()=>{const snapshot=await store.restore(body.revision,body.baseRevision);await refresh(snapshot);return state();});send(response,200,result);return;
          }
          throw new EditorError(404,'That action was not found.');
        }
        await mutations;
        if(url.pathname==='/api/references'){
          const cache=JSON.parse(await fs.readFile(options.referencesPath||path.join(root,'data','citations.json'),'utf8'));
          if(cache.schema!=='citation-inator.cache.v1'||!Array.isArray(cache.records))throw new EditorError(500,'The reference cache could not be read.');
          send(response,200,cache);return;
        }
        if(url.pathname==='/api/state'){send(response,200,await state());return;}
        if(url.pathname==='/api/original'){
          const documentId=url.searchParams.get('document'),revision=revisionNumber(url.searchParams.get('revision')),audience=url.searchParams.get('audience')||'public';
          if(documentId!=='letter'&&documentId!=='model')throw new EditorError(400,'Choose Letter or Model.');
          if(audience!=='public'&&audience!=='review')throw new EditorError(400,'Choose the public or review audience.');
          const current=await prepare(revision);
          if(!current.valid)throw new EditorError(409,'Save a valid preview before comparing the original wording.');
          // This is deliberately on-demand. Startup, public builds, exports and
          // ordinary saves never open the separately selected local baseline.
          const directory=path.join(workspace,'baselines');let manifest;
          try{const stat=await fs.stat(path.join(directory,'manifest.json'));if(stat.size>64000)throw new Error();manifest=JSON.parse(await fs.readFile(path.join(directory,'manifest.json'),'utf8'));}
          catch(error){if(error.code==='ENOENT')throw new EditorError(404,'No original draft is available in this workspace.');throw new EditorError(409,'The original draft could not be verified.');}
          if(manifest.schema!=='contamination.manuscript-baseline.v1')throw new EditorError(409,'The original draft could not be verified.');
          const documents={};
          for(const name of ['letter','model']){
            const file='initial-assistant-'+name+'.md';let text;
            try{const stat=await fs.stat(path.join(directory,file));if(stat.size>2000000)throw new Error();text=await fs.readFile(path.join(directory,file),'utf8');}
            catch{throw new EditorError(409,'The original draft could not be verified.');}
            if(digest(text)!==manifest.files?.[file]?.sha256)throw new EditorError(409,'The original draft could not be verified.');
            documents[name]=text;
          }
          const key=digest(documents.letter+'\0'+documents.model);
          if(originalCache?.key!==key){let rendered;try{rendered=await render(documents);}catch{throw new EditorError(409,'The original draft could not be rendered for comparison.');}originalCache={key,rendered};}
          const field=documentId==='letter'?(audience==='review'?'reviewerLetterHTML':'letterHTML'):(audience==='review'?'reviewerModelHTML':'modelHTML');
          if(typeof originalCache.rendered[field]!=='string'||typeof current.rendered[field]!=='string')throw new EditorError(409,'This audience preview is unavailable for comparison.');
          const before=proseFromHTML(originalCache.rendered[field]).text,currentText=proseFromHTML(current.rendered[field]).text;
          const comparison=compareUnchangedWords(before,currentText);
          send(response,200,{document:documentId,audience,revision,currentText,...comparison,baseline:{revision:Number.isSafeInteger(manifest.originRevision)?manifest.originRevision:null}});return;
        }
        if(url.pathname==='/api/history'){
          const versions=(await store.history()).map(version=>({...version,valid:validity.get(version.revision)?.valid??null,error:validity.get(version.revision)?.error??null}));send(response,200,{versions});return;
        }
        const version=url.pathname.match(/^\/api\/version\/([1-9]\d{0,11})$/);
        if(version){send(response,200,await store.get(Number(version[1])));return;}
        if(url.pathname==='/api/export'){
          const revision=revisionNumber(url.searchParams.get('revision')),snapshot=store.current(),kind=url.searchParams.get('kind');
          if(revision!==snapshot.revision)throw new EditorError(409,'A newer version is saved. Reload before exporting.',{revision:snapshot.revision});
          if(kind==='letter-md'||kind==='model-md'){const name=kind==='letter-md'?'letter':'model';attach(response,name+'.md',snapshot.documents[name],'text/markdown; charset=utf-8');return;}
          if(kind==='markdown'){attach(response,'manuscripts.zip',zipFiles({'letter.md':snapshot.documents.letter,'model.md':snapshot.documents.model}),'application/zip');return;}
          const prepared=await prepare(revision);
          if(!prepared.valid)throw new EditorError(409,'Fix the preview errors before exporting HTML. Markdown can still be saved.');
          const {rendered}=prepared;
          if(kind==='pdf'||kind==='reviewer-pdf'){
            const fallback=kind==='reviewer-pdf'?'Download Reviewer letter (.html) and print that copy.':'Use Print / Save as PDF.';
            if(!pdf.available)throw new EditorError(503,'Direct PDF is unavailable. '+fallback);
            const html=kind==='reviewer-pdf'?rendered.reviewerLetterHTML:rendered.letterHTML;
            if(typeof html!=='string')throw new EditorError(409,'This reviewer copy is unavailable. Reload the editor.');
            let bytes;try{bytes=await pdfProvider.create(html);}catch{throw new EditorError(503,'Direct PDF could not be created. '+fallback);}
            if(!Buffer.isBuffer(bytes)||bytes.length<5||bytes.subarray(0,5).toString()!=='%PDF-')throw new EditorError(503,'Direct PDF could not be created. '+fallback);
            attach(response,kind==='reviewer-pdf'?'letter-review.pdf':'letter.pdf',bytes,'application/pdf');return;
          }
          if(kind==='letter'){attach(response,'letter.html',rendered.letterHTML,'text/html; charset=utf-8');return;}
          if(kind==='reviewer-letter'){
            if(typeof rendered.reviewerLetterHTML!=='string')throw new EditorError(409,'This reviewer copy is unavailable. Reload the editor.');
            attach(response,'letter-review.html',rendered.reviewerLetterHTML,'text/html; charset=utf-8');return;
          }
          if(kind==='simulator'){attach(response,'simulator.html',rendered.simulatorHTML,'text/html; charset=utf-8');return;}
          if(kind==='reviewer'){attach(response,'simulation.html',rendered.reviewerHTML,'text/html; charset=utf-8');return;}
          if(kind==='bundle'){
            const letterHTML=rendered.letterHTML.replace(/(\shref=)(["'])simulator\.html(#[^"']*)?\2/gi,(_match,attribute,quote,fragment='')=>attribute+quote+'simulation.html'+fragment+quote);
            const receipt={schema:'contamination.editor.export.v1',revision,sourceHashes:snapshot.hashes,artifactHashes:{'letter.html':digest(letterHTML),'simulation.html':digest(rendered.reviewerHTML)},note:'The simulator omits known direct author identifiers; the letter is an authored manuscript.'};
            attach(response,'submission-files.zip',zipFiles({'letter.html':letterHTML,'simulation.html':rendered.reviewerHTML,'build-receipt.json':JSON.stringify(receipt,null,2)+'\n'}),'application/zip');return;
          }
          throw new EditorError(400,'Choose a supported export.');
        }
        throw new EditorError(404,'That action was not found.');
      }
      if(request.method!=='GET')throw new EditorError(405,'That method is not available.');
      if(url.pathname==='/'||url.pathname==='/editor.html'){
        const index=await fs.readFile(indexPath,'utf8');
        if(!index.includes('__EDITOR_CONFIG__'))throw new EditorError(500,'The editor page is incomplete.');
        send(response,200,index.replace('__EDITOR_CONFIG__',()=>jsonSafe({token,previewToken,workspaceId:store.workspaceId})),'text/html; charset=utf-8');return;
      }
      const scientificModules=new Set(['/src/js-figure.mjs','/src/model.mjs','/src/chart-ranges.mjs','/src/audience-text.mjs']);
      if(scientificModules.has(url.pathname)){send(response,200,await fs.readFile(path.join(root,url.pathname.slice(1))),'text/javascript; charset=utf-8');return;}
      const staticFiles={'/diff.mjs':['diff.mjs','text/javascript; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/styles.css':['styles.css','text/css; charset=utf-8']};
      if(staticFiles[url.pathname]){const [filename,type]=staticFiles[url.pathname];send(response,200,await fs.readFile(path.join(assets,filename)),type);return;}
      if(vendorAssets.has(url.pathname)){
        const asset=vendorAssets.get(url.pathname),bytes=await fs.readFile(asset.filename);
        if(digest(bytes)!==asset.hash)throw new EditorError(500,'A bundled editor asset failed its integrity check.');
        send(response,200,bytes,url.pathname.endsWith('.css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8');return;
      }
      throw new EditorError(404,'That page was not found.');
    }catch(error){
      const status=error instanceof EditorError?error.status:500,message=error instanceof EditorError?error.message:'The request could not be completed. Reload to check the saved versions.';
      if(!response.headersSent)send(response,status,{error:message,...(error instanceof EditorError?error.details:{})});else response.end();
    }finally{accepted.delete(handling);finished();}
  });
  server.requestTimeout=15000;server.headersTimeout=10000;
  try{await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});origin=`http://127.0.0.1:${server.address().port}`;}
  catch(error){await store.close();if(error.code==='EADDRINUSE')throw new EditorError(409,'The editor port is in use. Close the other editor or choose another port.');throw error;}
  function close(){
    if(closePromise)return closePromise;closing=true;
    const stopped=new Promise(resolve=>server.close(resolve));
    for(const response of accepted.values())response.shouldKeepAlive=false;
    closePromise=(async()=>{await Promise.all(accepted.keys());await mutations;server.closeIdleConnections();await stopped;await store.close();})();return closePromise;
  }
  return {server,url:origin,token,previewToken,workspaceId:store.workspaceId,close};
}
export const createServer=startEditor;

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2);let workspace,port;
  for(let i=0;i<args.length;i++){
    if(args[i]==='--workspace'&&args[i+1])workspace=args[++i];
    else if(args[i]==='--port'&&args[i+1])port=Number(args[++i]);
    else{console.error('Use --workspace FOLDER and/or --port NUMBER.');process.exit(1);}
  }
  try{
    const editor=await startEditor({workspace,port});console.log(`Writing desk: ${editor.url}/editor.html`);
    const stop=()=>editor.close().then(()=>process.exit(0)).catch(()=>process.exit(1));process.once('SIGINT',stop);process.once('SIGTERM',stop);
  }catch(error){console.error(error instanceof EditorError?error.message:'The editor could not start. Check that the workspace is writable.');process.exitCode=1;}
}
