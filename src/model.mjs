// Independent incoming records; fixed group allocation; source-only screening.
export const DEFAULTS = Object.freeze({ b0: .60, b1: .17, e0: .17, e1: .60, de: .80, db: .95, N: 202, share: .50, f: .26, alpha: .05, reps: 500, seed: 1992 });

// The interactive controls use fixed steps. Normalize imported settings before
// labels, theoretical values, grid lookup, persistence, or export can use them.
export function normalizeSettings(input={}) {
  if(!input || typeof input!=='object' || Array.isArray(input)) throw new TypeError('Settings must be a parameter object.');
  for(const [key,value] of Object.entries(input)) {
    if(!Object.hasOwn(DEFAULTS,key) || typeof value!=='number' || !Number.isFinite(value)) throw new TypeError('Settings accept only named numeric parameters.');
  }
  const p=validate({...DEFAULTS,...input}), normalized={...p};
  for(const key of ['b0','b1','e0','e1','de','db','share']) normalized[key]=Math.round(p[key]*100)/100;
  normalized.f=Math.round(p.f*50)/50;
  normalized.N=Math.round(p.N/2)*2;
  if(normalized.N<20 || normalized.share<.1 || normalized.share>.9 || ![500,2000,5000].includes(normalized.reps)) throw new RangeError('Settings are outside the available controls.');
  validate(normalized);
  return {settings:normalized,adjusted:Object.keys(p).some(key=>p[key]!==normalized[key])};
}

export function validate(p) {
  for (const key of ['b0','b1','e0','e1','de','db','share','f'])
    if (!Number.isFinite(p[key]) || p[key] < 0 || p[key] > 1) throw new RangeError(`${key} must be between 0 and 1.`);
  if (!Number.isInteger(p.N) || p.N < 4 || p.N > 2000) throw new RangeError('N must be an integer from 4 to 2000.');
  const n0 = Math.round(p.N * p.share);
  if (n0 < 1 || n0 >= p.N) throw new RangeError('Both incoming groups need at least one record.');
  if (![.001,.01,.05,.1].includes(p.alpha)) throw new RangeError('Choose a supported significance threshold.');
  if (!Number.isInteger(p.reps) || p.reps < 100 || p.reps > 5000) throw new RangeError('Use 100–5000 samples per point.');
  if (!Number.isInteger(p.seed) || p.seed < 0 || p.seed > 4294967295) throw new RangeError('Seed must be an unsigned 32-bit integer.');
  return p;
}

export function mixture(p, f=p.f, screened=true) {
  const human = (1-f) * (screened ? p.db : 1);
  const exogenous = f * (screened ? 1-p.de : 1);
  const k = human + exogenous;
  const n0 = Math.round(p.N*p.share), n1 = p.N-n0;
  if (k===0) return { k, c:null, q0:null, q1:null, delta:null, or:null, m0:0, m1:0 };
  const q0=(human*p.b0+exogenous*p.e0)/k, q1=(human*p.b1+exogenous*p.e1)/k;
  const numerator=q0*(1-q1), denominator=q1*(1-q0);
  return { k, c:exogenous/k, q0, q1, delta:q0-q1, or:denominator===0 ? (numerator===0 ? null : Infinity) : numerator/denominator, m0:n0*k, m1:n1*k };
}

export function logFactorials(n) {
  const out = new Float64Array(n+1);
  for(let i=2;i<=n;i++) out[i]=out[i-1]+Math.log(i);
  return out;
}

// Probability-ordering two-sided Fisher test (not doubled one-sided tails).
// Return null when one group is absent: there is then no group comparison.
export function fisher(x0,n0,x1,n1,lf=logFactorials(n0+n1)) {
  if (![x0,n0,x1,n1].every(Number.isInteger) || x0<0 || x1<0 || n0<x0 || n1<x1) throw new RangeError('Invalid 2×2 counts.');
  if (!n0 || !n1) return null;
  const s=x0+x1, N=n0+n1, lo=Math.max(0,s-n1), hi=Math.min(n0,s);
  if(lo===hi) return 1;
  const choose=(n,k)=>lf[n]-lf[k]-lf[n-k];
  const constant=choose(N,s);
  const logP=a=>choose(n0,a)+choose(n1,s-a)-constant;
  const observed=logP(x0);
  let sum=0;
  for(let a=lo;a<=hi;a++) {
    const v=logP(a);
    // Relative tolerance handles symmetric tables after floating-point subtraction.
    if(v<=observed+1e-10) sum+=Math.exp(v);
  }
  return Math.min(1,Math.max(Number.MIN_VALUE,sum));
}

export function randomGenerator(seed) {
  let state=seed>>>0;
  return ()=>{
    state=(state+0x6D2B79F5)>>>0;
    let t=state;
    t=Math.imul(t^(t>>>15),t|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}

export function wilson(successes,total) {
  const z=1.959963984540054, z2=z*z, phat=successes/total, d=1+z2/total;
  const mid=(phat+z2/(2*total))/d;
  const half=z*Math.sqrt(phat*(1-phat)/total+z2/(4*total*total))/d;
  return [successes===0?0:Math.max(0,mid-half),phat,successes===total?1:Math.min(1,mid+half)];
}
export function quantile(sorted,q) {
  if(!sorted.length) return null;
  const i=(sorted.length-1)*q, low=Math.floor(i), high=Math.ceil(i);
  return sorted[low]+(sorted[high]-sorted[low])*(i-low);
}

export function simulatePoint(p,f,cache=new Map()) {
  validate(p);
  if(!Number.isFinite(f) || f<0 || f>1) throw new RangeError('Infiltration must be between 0 and 1.');
  // Common random numbers across f: same seed, same three draws per record.
  // Unscreened and screened analyses use the same generated incoming sample.
  const rng=randomGenerator(p.seed), n0=Math.round(p.N*p.share), sizes=[n0,p.N-n0];
  const lf=logFactorials(p.N), stats=[0,1].map(()=>({ps:[],positive:0,negative:0,untestable:0}));
  const test=(x0,m0,x1,m1)=>{
    const key=`${x0},${m0},${x1},${m1}`;
    if(cache.has(key)) return cache.get(key);
    const result=fisher(x0,m0,x1,m1,lf);
    if(cache.size>60000) cache.clear();
    cache.set(key,result); return result;
  };
  for(let trial=0;trial<p.reps;trial++) {
    const x=[0,0], kept=[0,0], keptX=[0,0];
    for(let g=0;g<2;g++) for(let i=0;i<sizes[g];i++) {
      const external=rng()<f, outcome=rng()<(external?p[`e${g}`]:p[`b${g}`]);
      const retain=rng()<(external?1-p.de:p.db);
      x[g]+=Number(outcome);
      if(retain) { kept[g]++; keptX[g]+=Number(outcome); }
    }
    for(let mode=0;mode<2;mode++) {
      const ns=mode?kept:sizes, xs=mode?keptX:x, item=stats[mode];
      const pv=test(xs[0],ns[0],xs[1],ns[1]);
      if(pv===null) { item.untestable++; continue; }
      item.ps.push(pv);
      if(pv<p.alpha) {
        const sign=xs[0]*ns[1]-xs[1]*ns[0];
        if(sign>0) item.positive++; else if(sign<0) item.negative++;
      }
    }
  }
  return { f, results:stats.map(item=>{
    item.ps.sort((a,b)=>a-b);
    return { p:[.1,.5,.9].map(q=>quantile(item.ps,q)), positive:wilson(item.positive,p.reps), negative:wilson(item.negative,p.reps), untestable:item.untestable/p.reps };
  }) };
}
