import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const model=await import(process.env.MODEL_UNDER_TEST?pathToFileURL(process.env.MODEL_UNDER_TEST).href:'../src/model.mjs');
const {DEFAULTS,mixture,fisher,simulatePoint,randomGenerator,validate,normalizeSettings,wilson,quantile}=model;
const reference=JSON.parse(await fs.readFile(new URL('reference.json',import.meta.url),'utf8'));
const close=(a,b,tol=1e-11)=>assert.ok(Math.abs(a-b)<=tol,`${a} differs from ${b}`);

test('Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables',()=>{
  for(const {counts,p} of reference.fisher){
    const observed=fisher(...counts);
    close(observed,p,Math.max(1e-300,p*1e-9));
  }
  close(fisher(6,8,1,5),.10256410256410256);
});
test('Fisher invariances: swap groups or complement outcomes',()=>{
  for(const {counts:[a,n0,b,n1]} of reference.fisher.filter((_,i)=>i%13===0)){
    const p=fisher(a,n0,b,n1);
    close(p,fisher(b,n1,a,n0));close(p,fisher(n0-a,n0,n1-b,n1));
  }
});
test('absent groups are untestable; constant outcomes with two groups have p=1',()=>{
  assert.equal(fisher(0,0,2,3),null);
  assert.equal(fisher(0,3,0,4),1);assert.equal(fisher(3,3,4,4),1);
  assert.throws(()=>fisher(4,3,0,4),RangeError);
});
test('closed-form purity, sample retention, attenuation, cancellation, and preserved contrast',()=>{
  const p={...DEFAULTS,e0:.5,e1:.5,f:.5};
  const no=mixture(p,.5,false), yes=mixture(p,.5,true);
  close(no.delta,.215);close(no.c,.5);close(yes.c,.1/.575);close(yes.delta,.43*(1-.1/.575));close(yes.m0+yes.m1,116.15);
  close(mixture({...p,e0:.17,e1:.6},.5,false).delta,0);
  assert.ok(mixture({...p,e0:.17,e1:.6},.75,false).delta<0);
  close(mixture({...p,e0:.6,e1:.17},.9,true).delta,.43);
});
test('empty-retention and odds boundaries stay explicit',()=>{
  const none=mixture({...DEFAULTS,db:0,de:1});
  assert.equal(none.delta,null);assert.equal(none.q0,null);assert.equal(none.c,null);assert.equal(none.or,null);
  assert.equal(mixture({...DEFAULTS,b0:1,b1:0},0,false).or,Infinity);
  assert.equal(mixture({...DEFAULTS,b0:0,b1:1},0,false).or,0);
  assert.equal(mixture({...DEFAULTS,b0:0,b1:0},0,false).or,null);
});
test('Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities',()=>{
  for(const scenario of reference.sampling){
    const p={...DEFAULTS,...scenario.settings,reps:5000,seed:814};
    const actual=simulatePoint(p,p.f);
    for(let mode=0;mode<2;mode++)for(const metric of ['positive','negative','untestable']){
      const expected=scenario.results[mode][metric], value=metric==='untestable'?actual.results[mode][metric]:actual.results[mode][metric][1];
      close(value,expected,5*Math.sqrt(expected*(1-expected)/p.reps)+.002);
    }
  }
});
test('all-rejected trials are excluded from p quantiles but included as non-rejections',()=>{
  const r=simulatePoint({...DEFAULTS,N:20,reps:100,db:0,de:1},.5).results[1];
  assert.deepEqual(r.p,[null,null,null]);assert.equal(r.untestable,1);assert.equal(r.positive[1],0);assert.equal(r.negative[1],0);
});
test('seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone',()=>{
  const p={...DEFAULTS,N:20,reps:100,db:1,de:0};
  const a=simulatePoint(p,.42),b=simulatePoint(p,.42);
  assert.deepEqual(a,b);assert.deepEqual(a.results[0],a.results[1]);
  const rng=randomGenerator(1992);assert.notEqual(rng(),rng());
});
test('evicting an oversized Fisher cache preserves seeded simulation results',()=>{
  const p={...DEFAULTS,N:20,reps:100};
  const uncached=simulatePoint(p,.42);
  const cache=new Map(Array.from({length:60001},(_,i)=>['unused-'+i,0]));
  assert.deepEqual(simulatePoint(p,.42,cache),uncached);
  assert.ok(cache.size>0&&cache.size<=60000);
});
test('validation rejects nonfinite, impossible group allocation, and invalid sample controls',()=>{
  for(const bad of [{N:NaN},{N:1},{b0:-1},{b1:2},{de:NaN},{share:0},{share:1},{seed:-1},{seed:1.5},{reps:0},{alpha:.02}])assert.throws(()=>validate({...DEFAULTS,...bad}));
});
test('imported controls normalize onto one grid and accept only numeric named fields',()=>{
  const result=normalizeSettings({f:.99,b0:.123,N:203});
  assert.equal(result.settings.f,1);assert.equal(result.settings.b0,.12);assert.equal(result.settings.N,204);assert.equal(result.adjusted,true);
  assert.throws(()=>normalizeSettings({extra:'untrusted content'}));
  assert.throws(()=>normalizeSettings({seed:'1992'}));
  assert.throws(()=>normalizeSettings([]));assert.throws(()=>normalizeSettings({share:.01}));
  assert.deepEqual(normalizeSettings(DEFAULTS).settings,DEFAULTS);
  assert.throws(()=>simulatePoint({...DEFAULTS,reps:100},-1));
});
test('p-value quantiles preserve ordered sampling bounds and known interpolation',()=>{
  assert.equal(quantile([], .5),null);
  close(quantile([0,.1,.5,1],.5),.3);
  close(quantile([0,.1,.5,1],.1),.03);
  for(const settings of [{...DEFAULTS,N:20,share:.2,reps:1000},{...DEFAULTS,N:20,de:.9,db:.2,reps:1000}]){
    for(const result of simulatePoint(settings,.4).results){
      const [lo,mid,hi]=result.p;
      assert.ok(lo!==null&&0<=lo&&lo<=mid&&mid<=hi&&hi<=1);
    }
  }
});
test('Wilson uncertainty agrees with fixed reference endpoints and narrows with sample count',()=>{
  for(const [successes,total,low,high] of [[0,100,0,.03699349820698568],[50,100,.4038315303659957,.5961684696340044],[100,100,.9630065017930143,1]]){
    const ci=wilson(successes,total);close(ci[0],low);close(ci[2],high);close(ci[1],successes/total);
    assert.ok(ci[0]<=ci[1]&&ci[1]<=ci[2]);
  }
  const small=wilson(50,100), large=wilson(500,1000);
  assert.ok(large[2]-large[0]<small[2]-small[0]);
});
