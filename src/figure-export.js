// Product-owned vector figure. PNG rasterizes these same SVG bytes.
import {boundedTicks,pAxisLabel} from './chart-ranges.mjs';
export function figureSVG({settings,plots,idPrefix='export',alt=''}) {
  const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const text=(x,y,s,extra='')=>`<text x="${x}" y="${y}" ${extra}>${esc(s)}</text>`;
  const line=(x1,y1,x2,y2,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}/>`;
  const settingsText=Object.entries(settings).map(([k,v])=>`${k}=${v}`).join('; ');
  const single=plots.length===1,width=single?760:1440,height=single?690:1100;
  const prefix=String(idPrefix).replace(/[^a-zA-Z0-9_-]/g,'-');
  const title=single?plots[0].title:'Contamination sensitivity explorer: four charts';
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${prefix}-title ${prefix}-description"><title id="${prefix}-title">${esc(title)}</title><desc id="${prefix}-description">${alt?esc(alt)+' ':''}${single?esc(plots[0].title):'Population difference, Fisher p-value sampling percentiles, and directional rejection probabilities'}. ${esc(settingsText)}. Blue solid: no screening. Plum dashed: screening.</desc><metadata>${esc(JSON.stringify({version:'0.0.0',settings,ranges:plots.map(p=>({type:p.type,x:p.x,y:p.y}))}))}</metadata><rect width="${width}" height="${height}" fill="white"/><g font-family="Arial, sans-serif" font-size="15" fill="#26343e">`;
  svg+=text(30,33,'Contamination sensitivity explorer','font-size="23" font-weight="bold"');
  svg+=line(31,57,61,57,'stroke="#1766a3" stroke-width="2"')+text(70,62,'No screening')+line(210,57,240,57,'stroke="#913f71" stroke-width="2" stroke-dasharray="7 4"')+text(249,62,'Screening');
  plots.forEach((p,i)=>{
    const ox=30+(i%2)*710,oy=92+Math.floor(i/2)*450, a={x:ox+83,y:oy+76,w:585,h:292};
    const X=x=>a.x+(x-p.x[0])/(p.x[1]-p.x[0])*a.w;
    const Y=v=>a.y+a.h-(p.type==='pvalue'?(Math.log10(Math.max(1e-12,v))-Math.log10(p.y[0]))/(Math.log10(p.y[1])-Math.log10(p.y[0])):(v-p.y[0])/(p.y[1]-p.y[0]))*a.h;
    const fmt=v=>p.type==='pvalue'?pAxisLabel(v):p.type==='difference'?`${Number(v.toFixed(1))} pp`:`${Number((v*100).toFixed(1))}%`;
    svg+=text(ox,oy+18,p.title,'font-size="18" font-weight="bold"');
    const captions=p.type==='difference'?['Population contrast: men minus women. Zero means equal rates.']:p.type==='pvalue'?['Median; ribbon: 10th–90th sampling percentiles (testable samples).','Log scale; values below 1e-12 drawn at the lower edge.']:['Significant in this direction / all samples.','Ribbon: pointwise 95% Wilson Monte Carlo interval.'];
    captions.forEach((s,j)=>svg+=text(ox,oy+41+j*18,s,'font-size="15" fill="#566775"'));
    svg+=`<defs><clipPath id="${prefix}-clip-${i}"><rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}"/></clipPath></defs>`;
    svg+=`<g clip-path="url(#${prefix}-clip-${i})">`;
    if(p.type==='pvalue')for(const [lo,hi,color] of [[.01,.05,'#f7f1df'],[.001,.01,'#eaf2f7'],[1e-12,.001,'#edf5ef']])svg+=`<rect x="${a.x}" y="${Y(hi)}" width="${a.w}" height="${Y(lo)-Y(hi)}" fill="${color}"/>`;
    const ticks=p.type==='pvalue'?Array.from({length:5},(_,j)=>10**(Math.log10(p.y[0])+j/4*(Math.log10(p.y[1])-Math.log10(p.y[0])))):boundedTicks(...p.y,p.type).map(t=>t.v);
    for(const v of ticks)svg+=line(a.x,Y(v),a.x+a.w,Y(v),'stroke="#e8edf1"');
    for(const v of p.type==='pvalue'?[.05,.01,.001]:p.type==='difference'?[0]:[.8])if(v>=p.y[0]&&v<=p.y[1])svg+=line(a.x,Y(v),a.x+a.w,Y(v),'stroke="#8998a4" stroke-dasharray="3 4"')+text(a.x+a.w-5,Y(v)-4,p.type==='difference'?'0':p.type==='pvalue'?String(v):'80%','text-anchor="end" font-size="15"');
    svg+=line(X(settings.f*100),a.y,X(settings.f*100),a.y+a.h,'stroke="#6a7781" stroke-dasharray="2 3"');
    for(let m=0;m<2;m++){
      const color=m?'#913f71':'#1766a3';let segment=[];
      const flush=()=>{
        if(!segment.length)return;
        const path=values=>'M'+values.map(([x,y])=>`${X(x).toFixed(3)},${Y(y).toFixed(3)}`).join(' L');
        if(p.type!=='difference')svg+=`<path d="${path(segment.map(r=>[r[0],r[1][0]]).concat(segment.toReversed().map(r=>[r[0],r[1][2]])))} Z" fill="${color}" fill-opacity=".1"/>`;
        svg+=`<path d="${path(segment.map(r=>[r[0],p.type==='difference'?r[1]:r[1][1]]))}" fill="none" stroke="${color}" stroke-width="2" ${m?'stroke-dasharray="7 4"':''}/>`;segment=[];
      };
      for(const row of p.data){const value=row[m+1];if(value===null||(Array.isArray(value)&&value.some(v=>v===null)))flush();else segment.push([row[0],value]);}flush();
    }
    svg+='</g>';
    svg+=line(a.x,a.y,a.x,a.y+a.h,'stroke="#b6c2cc"')+line(a.x,a.y+a.h,a.x+a.w,a.y+a.h,'stroke="#b6c2cc"');
    for(const v of ticks)svg+=text(a.x-8,Y(v)+5,fmt(v),'text-anchor="end" font-size="15"');
    for(let j=0;j<=5;j++){const v=p.x[0]+j/5*(p.x[1]-p.x[0]);svg+=text(X(v),a.y+a.h+22,`${Number(v.toFixed(1))}%`,'text-anchor="middle" font-size="15"');}
    svg+=text(a.x+a.w/2,a.y+a.h+48,'Incoming exogenous records (%)','text-anchor="middle"');
    const cy=a.y+a.h/2;svg+=text(ox+14,cy,p.type==='difference'?'Men − women (pp)':p.type==='pvalue'?'Two-sided p-value':'Probability',`text-anchor="middle" transform="rotate(-90 ${ox+14} ${cy})"`);
  });
  if(single){
    const words=('Settings: '+settingsText).split('; '),lines=[''];
    for(const word of words){if((lines.at(-1)+'; '+word).length>85)lines.push(word);else lines[lines.length-1]+=(lines.at(-1)?'; ':'')+word;}
    lines.forEach((s,i)=>{svg+=text(30,535+i*22,s,'font-size="15"');});
    svg+=text(30,615,'Fixed incoming N; equal infiltration by group; source-only screening.','font-size="15"');
    svg+=text(30,637,'Default human rates and N: Buss et al. (1992). Default allocation is assumed.','font-size="15"');
    svg+=text(30,659,'doi:10.1111/j.1467-9280.1992.tb00038.x','font-size="15"');
  }else{
    svg+=text(30,1022,`Settings: ${settingsText}`,'font-size="15"');
    svg+=text(30,1045,'Illustrative model. Fixed incoming N; equal infiltration by group; source-only screening. Fisher significance: p < α.','font-size="15"');
    svg+=text(30,1067,'Human defaults: Buss et al. (1992), doi:10.1111/j.1467-9280.1992.tb00038.x. Default equal group allocation is assumed.','font-size="15"');
  }
  return svg+'</g></svg>';
}
