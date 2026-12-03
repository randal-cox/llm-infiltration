import test from 'node:test';
import assert from 'node:assert/strict';
import {plotRange,boundedTicks,pAxisLabel} from '../src/chart-ranges.mjs';
test('p-value axis labels remove padding and fractional mantissas',()=>{
  assert.equal(pAxisLabel(1),'1');assert.equal(pAxisLabel(.02),'0.02');assert.equal(pAxisLabel(.0004),'4e-4');assert.equal(pAxisLabel(9e-11),'9e-11');
});
test('initial fitted difference bounds contain actual signals without wasting the unused half-domain',()=>{
  const [lo,hi]=plotRange('difference',[[43,0],[20,30]]);
  assert.ok(lo<0&&lo>-5&&hi>43&&hi<50);
  const negative=plotRange('difference',[-43,0]);assert.ok(negative[0]<-43&&negative[1]>0&&negative[1]<5);
  const reversed=plotRange('difference',[-43,43]);assert.ok(reversed[0]<-43&&reversed[1]>43);
});
test('probability fits include entire uncertainty ribbons and never label negative probabilities',()=>{
  const range=plotRange('negative',[[0,.001,.01],[0,.01,.025]]);
  assert.ok(range[0]<0&&range[1]>.025&&range[1]<.04);
  assert.ok(boundedTicks(...range,'negative').every(t=>t.v>=0&&t.v<=1));
  assert.ok(plotRange('positive',[0,1])[1]>1);
});
test('logarithmic fits, flat data, missing data, and full-domain requests stay finite and nondegenerate',()=>{
  for(const [kind,values] of [['difference',[0,0]],['pvalue',[1,1]],['pvalue',[0,1e-40]],['negative',[null,NaN]],['positive',[]]]){
    const [lo,hi]=plotRange(kind,values);assert.ok(Number.isFinite(lo)&&Number.isFinite(hi)&&lo<hi);if(kind==='pvalue')assert.ok(lo>0);
  }
  assert.ok(plotRange('difference',[0,43],'full')[0]<=-100);
  const fitted=plotRange('pvalue',[.01,.5]);assert.ok(fitted[0]>.0001&&fitted[1]>=.5);
});
