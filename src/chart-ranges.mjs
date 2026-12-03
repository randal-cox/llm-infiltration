// Presentation bounds only; these never change the underlying statistics.
export function pAxisLabel(value) {
  return value>=.001?Number(value.toPrecision(1)).toString():value.toExponential(0);
}
export function plotRange(kind,values=[],mode='fit') {
  const xs=values.flat(Infinity).filter(x=>typeof x==='number'&&Number.isFinite(x));
  if(kind==='pvalue') {
    if(mode==='full'||!xs.length)return [1e-12,1.12];
    const lo=Math.max(1e-12,Math.min(...xs)),hi=Math.min(1,Math.max(...xs));
    let a=Math.floor(Math.log10(lo)),b=Math.ceil(Math.log10(Math.max(hi,1e-12)));
    if(b-a<1)a=b-1;
    return [Math.max(1e-12,10**a)/1.1,Math.min(1,10**b)*1.1];
  }
  const probability=kind==='positive'||kind==='negative';
  if(mode==='full'||!xs.length)return probability?[-.04,1.04]:[-108,108];
  // The meaningful null remains visible, but unused halves of the domain do not.
  const lo=Math.min(0,...xs),hi=Math.max(0,...xs),span=Math.max(hi-lo,probability?.01:2);
  return [lo-span*.07,hi+span*.07];
}

export function boundedTicks(min,max,kind) {
  const probability=kind==='positive'||kind==='negative';
  const low=Math.max(probability?0:-100,min),high=Math.min(probability?1:100,max),raw=(high-low)/4;
  if(!(raw>0))return [{v:low,label:probability?`${(low*100).toFixed(1)}%`:`${low.toFixed(1)} pp`}];
  const unit=10**Math.floor(Math.log10(raw)),step=([1,2,2.5,5,10].find(x=>x*unit>=raw)||10)*unit,ticks=[];
  for(let v=Math.ceil(low/step)*step;v<=high+step*1e-8;v+=step){
    const clean=Math.abs(v)<step*1e-8?0:v;
    ticks.push({v:clean,label:probability?`${(clean*100).toFixed(step<.001?2:1)}%`:`${clean.toFixed(1)} pp`});
  }
  return ticks;
}
