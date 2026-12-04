import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {renderDocuments} from '../editor/renderer.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),checkOnly=process.argv.includes('--check'),publicOnly=process.argv.includes('--public')||checkOnly;
const reviewerLetter=process.argv.includes('--reviewer-letter');
if(reviewerLetter&&publicOnly)throw new Error('Reviewer letters are local exports. Use --reviewer-letter without --public or --check.');
const model=await fs.readFile(path.join(root,'manuscripts/model.md'),'utf8');
// Public/CI builds deliberately never open the local manuscript.
const letter=await fs.readFile(path.join(root,publicOnly?'editor/seeds/letter.md':'manuscripts/letter.md'),'utf8').catch(error=>{if(error.code==='ENOENT')return fs.readFile(path.join(root,'editor/seeds/letter.md'),'utf8');throw error;});
const rendered=await renderDocuments({letter,model});
const artifacts={'data/citations.json':rendered.citationJSON,'simulator.html':rendered.simulatorHTML,'simulator-review.html':rendered.reviewerHTML,...(publicOnly?{}:{'letter.html':rendered.letterHTML}),...(reviewerLetter?{'letter-review.html':rendered.reviewerLetterHTML}:{})};
for(const [name,text] of Object.entries(artifacts)){
 const target=path.join(root,name);
 if(checkOnly){if(await fs.readFile(target,'utf8').catch(()=>null)!==text)throw new Error(name+' is stale. Run npm run build:public and review the change.');}
 else await fs.writeFile(target,text);
 console.log(name+': '+Buffer.byteLength(text).toLocaleString()+' bytes, '+(checkOnly?'current':'built')+'.');
}
