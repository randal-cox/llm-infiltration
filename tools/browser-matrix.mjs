import {spawnSync} from 'node:child_process';
const engines=process.env.BROWSER_ENGINE?[process.env.BROWSER_ENGINE]:['chromium','firefox','webkit'];
let failed=false;
for(const engine of engines){
  if(!['chromium','firefox','webkit'].includes(engine))throw new Error('Unknown browser engine');
  for(const script of ['test/browser.mjs','test/equation-layout.mjs','test/accessibility.mjs','test/editor-browser.mjs','test/editor-figure-browser.mjs']){
    const env={...process.env,BROWSER_ENGINE:engine};if(engine!=='chromium')delete env.BROWSER_EXECUTABLE;
    console.log(`Checking ${engine}: ${script}`);
    const result=spawnSync(process.execPath,[script],{env,stdio:'inherit',timeout:240000});
    if(result.error)console.error(result.error.message);
    if(result.status!==0)failed=true;
  }
}
if(failed)process.exitCode=1;
