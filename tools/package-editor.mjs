import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {zipFiles} from '../editor/archive.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
// Explicit allowlist: never recursively copy a checkout or workspace.
const runtime=[
 'LICENSE','editor.html',
 'editor/app.js','editor/styles.css','editor/diff.mjs','editor/word-comparison.mjs','editor/preview-prose.mjs','editor/preview-bridge.mjs','editor/server.mjs','editor/store.mjs','editor/archive.mjs','editor/renderer.mjs','editor/figures.mjs','editor/pdf.mjs','editor/seeds/letter.md','editor/seeds/model.md',
 'tools/build.mjs','tools/build-lib.mjs',
 'src/letter.template.html','src/simulator.template.html','src/styles.css','src/model.mjs','src/chart-ranges.mjs','src/worker.js','src/ui.js','src/figure-export.js','src/math-keyboard.js','src/icon.svg','src/js-figure.mjs','src/audience-text.mjs',
 'data/doi-checks.json','data/citation-curation.json','data/citations.json','vendor/manifest.json','vendor/draft-editor/manifest.json'
];
const instructions=`# Local writing desk

Requires Node.js 22 or newer. No npm installation or network connection is needed.

1. Extract this entire folder into the environment where you will write.
2. In that folder, run: npm start
3. Open http://127.0.0.1:47831/editor.html
4. Keep that terminal running. Stop it with Ctrl+C when finished.

Typing keeps browser crash recovery; Save creates a saved version. Versions can be compared and restored as a new version. The preview and exports reflect saved text. Letter and Model are separate tabs.

The server writes manuscripts/letter.md and manuscripts/model.md, plus immutable versions in manuscripts/history/. Back up the entire manuscripts folder. Browser recovery alone is not a backup. The starting package contains its two selected documents and, only when explicitly selected, an original baseline in manuscripts/baselines/. It does not copy earlier version history.

Export Markdown for later sharing; export Letter HTML, Simulator HTML, Reviewer simulator, or Submission files as needed. The submission ZIP contains letter.html, simulation.html and a build receipt, without raw Markdown or version history. Author-check anonymous output before submission.

Print / PDF uses your browser's print dialog. Direct PDF download is also available when an existing local Chrome/Chromium installation is detected; no browser is bundled. WRITING_DESK_CHROMIUM may name its executable.

Run npm run build to compile letter.html, simulator.html and simulator-review.html from the saved Markdown. Saving or exporting does not publish or push anything.

This is a local tool, not an operating-system isolation boundary. Move it to your chosen isolated environment before confidential writing; agents or other programs permitted to read that environment may still access its files. The tool itself makes no automatic external requests. Following a source link or sharing an export is an explicit action. Files and browser recovery are not encrypted.

Bundled software licenses and exact file hashes are retained. This package has no .git directory, node_modules, manuscript PDF or workspace history. PACKAGE-MANIFEST.json identifies the included files and whether a baseline was selected; it is an inventory, not a signed attestation.
`;
export async function portableFiles({documents,baseline}={}){
 const provenance=JSON.parse(await fs.readFile(path.join(root,'vendor/manifest.json'),'utf8'));
 const names=[...new Set([...runtime,...Object.keys(provenance.sha256)])].sort();
 const entries={};
 for(const name of names){
  if(!/^(?:editor(?:\.html|\/)|tools\/|src\/|data\/|vendor\/|LICENSE$)/.test(name)||name.includes('..')||name.includes('\\'))throw new Error('The package allowlist contains an unexpected path.');
  const bytes=await fs.readFile(path.join(root,name));
  if(provenance.sha256[name]&&hash(bytes)!==provenance.sha256[name])throw new Error('A bundled dependency failed its integrity check.');
  entries[name]=bytes;
 }
 const selected=documents||{letter:await fs.readFile(path.join(root,'editor/seeds/letter.md'),'utf8'),model:await fs.readFile(path.join(root,'editor/seeds/model.md'),'utf8')};
 if(typeof selected.letter!=='string'||typeof selected.model!=='string')throw new Error('Supply both saved documents.');
 entries['manuscripts/letter.md']=selected.letter;entries['manuscripts/model.md']=selected.model;
 if(baseline){
  const names=['initial-assistant-letter.md','initial-assistant-model.md'];
  if(!baseline.manifest||baseline.manifest.schema!=='contamination.manuscript-baseline.v1'||!baseline.documents)throw new Error('Supply a valid selected baseline.');
  for(const name of names){const text=baseline.documents[name];if(typeof text!=='string'||hash(text)!==baseline.manifest.files?.[name]?.sha256)throw new Error('A selected baseline failed its integrity check.');entries['manuscripts/baselines/'+name]=text;}
  entries['manuscripts/baselines/manifest.json']=JSON.stringify(baseline.manifest,null,2)+'\n';
 }
 entries['package.json']=JSON.stringify({name:'contamination-writing-desk',version:'0.1.0',private:true,type:'module',license:'MIT',engines:{node:'>=22'},scripts:{start:'node editor/server.mjs --workspace manuscripts',build:'node tools/build.mjs'}},null,2)+'\n';
 entries['README.md']=instructions;
 entries['.gitignore']='manuscripts/\nletter.html\nletter.pdf\noutput/\n';
 const manifest={schema:'contamination.portable-editor.v1',documents:documents?'explicitly selected current documents':'generic public starter documents',baseline:baseline?'explicitly selected original baseline':'not included',files:Object.fromEntries(Object.entries(entries).sort(([a],[b])=>a.localeCompare(b)).map(([name,bytes])=>[name,{sha256:hash(bytes),bytes:Buffer.byteLength(bytes)}]))};
 entries['PACKAGE-MANIFEST.json']=JSON.stringify(manifest,null,2)+'\n';
 return entries;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=process.argv.slice(2);let includeCurrent=false,includeBaseline=false,workspace=path.join(root,'manuscripts');
 for(let i=0;i<args.length;i++){
  if(args[i]==='--include-current')includeCurrent=true;
  else if(args[i]==='--include-baseline')includeBaseline=true;
  else if(args[i]==='--workspace'&&args[i+1])workspace=path.resolve(args[++i]);
  else throw new Error('Use --include-current, --include-baseline and optionally --workspace FOLDER.');
 }
 if(includeBaseline&&!includeCurrent)throw new Error('Use --include-current when explicitly including the original baseline.');
 let documents;
 if(includeCurrent){
  // Prefer the durable snapshot rather than mirrors during a save. Verify its
  // contents and revision again before packaging a live workspace.
  const pointerFile=path.join(workspace,'current.json');
  const pointer=await fs.readFile(pointerFile,'utf8').catch(error=>{if(error.code==='ENOENT')return null;throw error;});
  if(pointer){
   const revision=JSON.parse(pointer).revision;
   if(!Number.isSafeInteger(revision)||revision<1)throw new Error('The saved workspace pointer is invalid.');
   const snapshot=JSON.parse(await fs.readFile(path.join(workspace,'history',String(revision).padStart(12,'0')+'.json'),'utf8'));
   documents=snapshot.documents;
   if(!documents||snapshot.revision!==revision||hash(documents.letter)!==snapshot.hashes?.letter||hash(documents.model)!==snapshot.hashes?.model)throw new Error('A saved document failed its integrity check.');
   if(await fs.readFile(pointerFile,'utf8')!==pointer)throw new Error('The saved version changed. Try packaging again.');
  }else documents={letter:await fs.readFile(path.join(workspace,'letter.md'),'utf8'),model:await fs.readFile(path.join(workspace,'model.md'),'utf8')};
 }
 let baseline;
 if(includeBaseline){
  const directory=path.join(workspace,'baselines'),manifest=JSON.parse(await fs.readFile(path.join(directory,'manifest.json'),'utf8')),selected={};
  for(const name of ['initial-assistant-letter.md','initial-assistant-model.md'])selected[name]=await fs.readFile(path.join(directory,name),'utf8');
  baseline={manifest,documents:selected};
 }
 const files=await portableFiles({documents,baseline}),directory=path.join(root,'dist');await fs.mkdir(directory,{recursive:true});
 const name=includeCurrent?'writing-desk-current-documents.zip':'writing-desk-starter.zip',target=path.join(directory,name);
 await fs.writeFile(target,zipFiles(files),{mode:0o600});
 console.log('Created dist/'+name+' ('+Object.keys(files).length+' files). '+(includeCurrent?'Contains the selected saved documents; keep this archive private.':'Contains generic public starters.'));
}
