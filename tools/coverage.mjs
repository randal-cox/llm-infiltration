import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const measured=['src/model.mjs','src/chart-ranges.mjs'];

// Node's test runner loads this export as a second reporter. The first reporter
// keeps normal assertion failures visible; this one writes a machine-readable
// record using project-relative names rather than private local paths.
export default async function* coverageReporter(events){
  for await(const event of events){
    if(event.type!=='test:coverage')continue;
    const summary=event.data.summary;
    const files=[];
    for(const file of summary.files){
      const relative=path.relative(root,file.path).split(path.sep).join('/');
      if(!measured.includes(relative))continue;
      files.push({...file,path:relative,sha256:createHash('sha256').update(await fs.readFile(file.path)).digest('hex')});
    }
    const inventory=(await fs.readdir(path.join(root,'src'))).filter(name=>/\.(?:mjs|js)$/.test(name)).map(name=>'src/'+name);
    yield JSON.stringify({
      schema:'contamination.core-coverage.v1',engine:'Node test runner / V8',nodeVersion:process.version,
      scope:'Numerical model and chart-range modules exercised by their assertion-based tests.',
      measuredFiles:measured,unmeasuredProductionFiles:inventory.filter(name=>!measured.includes(name)),
      files,totals:summary.totals,thresholds:summary.thresholds
    },null,2)+'\n';
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  const destination=path.join(root,'test-results','coverage','core.json');
  await fs.mkdir(path.dirname(destination),{recursive:true});
  const result=spawnSync(process.execPath,[
    '--test','--experimental-test-coverage',
    ...measured.map(file=>'--test-coverage-include='+file),
    '--test-coverage-lines=95','--test-coverage-functions=95','--test-coverage-branches=90',
    '--test-reporter=spec','--test-reporter='+fileURLToPath(import.meta.url),
    '--test-reporter-destination=stdout','--test-reporter-destination='+destination,
    'test/model.test.mjs','test/chart-ranges.test.mjs'
  ],{cwd:root,stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)process.exitCode=result.status??1;
  else{
    const report=JSON.parse(await fs.readFile(destination,'utf8'));
    for(const name of measured)if(!report.files.some(file=>file.path===name))throw new Error(`Coverage omitted ${name}.`);
    console.log('Coverage report: test-results/coverage/core.json');
  }
}
