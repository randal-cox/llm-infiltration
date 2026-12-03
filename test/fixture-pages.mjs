// Automated checks never load the author's local-only manuscript.
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {renderDocuments} from '../editor/renderer.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));let fixture;
export async function fixtureArtifacts(){
  fixture??=Promise.all([fs.readFile(path.join(root,'test/fixtures/letter.md'),'utf8'),fs.readFile(path.join(root,'editor/seeds/model.md'),'utf8')]).then(([letter,model])=>renderDocuments({letter,model}));
  return fixture;
}
export async function prepareLetterFixture(directory){
  const {letterHTML}=await fixtureArtifacts();await fs.mkdir(directory,{recursive:true});const filename=path.join(directory,'letter-fixture.html');await fs.writeFile(filename,letterHTML);return {filename,url:pathToFileURL(filename).href,html:letterHTML};
}
