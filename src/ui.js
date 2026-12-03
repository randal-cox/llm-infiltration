(()=>{
  const $=id=>document.getElementById(id), keys=Object.keys(DEFAULTS);
  const initial={...DEFAULTS};
  let settingsError='';
  try {
    if(location.hash.length>8192) throw new RangeError('Settings link is too long.');
    const saved=normalizeSettings(JSON.parse($('saved-settings').textContent));
    const hash=location.hash.startsWith('#settings=') ? JSON.parse(decodeURIComponent(location.hash.slice(10))) : {};
    const incoming=normalizeSettings(hash);
    // A partial link overrides only its supplied, already validated keys.
    const merged=normalizeSettings({...saved.settings,...Object.fromEntries(Object.keys(hash).map(key=>[key,hash[key]]))});
    Object.assign(initial,merged.settings);
    if(saved.adjusted||incoming.adjusted||merged.adjusted)settingsError='Some saved values were rounded to slider steps; the charts and table use the rounded settings.';
  } catch { Object.assign(initial,DEFAULTS); settingsError='The saved settings are invalid. Defaults are shown.'; }
  let params={...initial}, worker=null, workerURL=null, timer=null, points=[], complete=false;
  const graphs={}, fraction=x=>x===null?'—':`${(x*100).toFixed(1)}%`, pp=x=>x===null?'—':`${(x*100).toFixed(1)} pp`;
  const pFormat=x=>x===null?'—':x>=.001?x.toFixed(3):x.toExponential(2);
  const allText=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const downloads=(name,content,type)=>{
    const url=URL.createObjectURL(new Blob([content],{type})), a=document.createElement('a');
    a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  function setExportReady(ready){for(const id of ['download-data','download-png','download-svg'])$(id).disabled=!ready;}
  function styleRange(input){if(input.type==="range")input.style.setProperty("--range-fill",String(100*(Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min)))+"%");}
  function syncControls(){
    for(const key of keys){ const input=$(key); input.value=params[key]; styleRange(input); if(input.type==='range')input.setAttribute('aria-valuetext',key==='N'?String(params.N):fraction(params[key])); input.removeAttribute('aria-invalid');if($(`${key}-value`)) $(`${key}-value`).textContent=key==='N'?String(params.N):fraction(params[key]); }
    setScenarioLabel();
  }
  function setScenarioLabel(){
    const unchanged=keys.filter(k=>!['e0','e1'].includes(k)).every(k=>params[k]===DEFAULTS[k]);
    $('scenario').value=!unchanged?'custom':params.e0===.5&&params.e1===.5?'neutral':params.e0===.02&&params.e1===.02?'floor':params.e0===params.b1&&params.e1===params.b0?'reversed':params.e0===params.b0&&params.e1===params.b1?'faithful':'custom';
    presetHelp();
  }
  function presetHelp(){
    const descriptions={neutral:'Exogenous records choose the response 50% of the time in both groups.',floor:'Exogenous records choose the response 2% of the time in both groups.',reversed:'Exogenous response rates are the human rates with the group labels exchanged.',faithful:'Exogenous response rates match the human rates in each group.',custom:'Settings differ from the supplied examples. Selecting an example restores its complete settings.'};
    const description=descriptions[$('scenario').value];$('preset-description').textContent=description;$('preset-help-toggle').title=description+' Open for source and default assumptions.';
  }
  function saveHash(){
    try { validate(params);history.replaceState(null,'',`#settings=${encodeURIComponent(JSON.stringify(params))}`); } catch { /* Invalid edits and restricted file viewers do not replace a valid settings link. */ }
  }
  function underlay(type){return (ctx,area,g)=>{
    ctx.save();ctx.beginPath();ctx.rect(area.x,area.y,area.w,area.h);ctx.clip();
    if(type==='pvalue') {
      for(const [low,high,color] of [[.01,.05,'#f7f1df'],[.001,.01,'#eaf2f7'],[1e-12,.001,'#edf5ef']]) {
        const y1=g.toDomYCoord(high), y2=g.toDomYCoord(low);ctx.fillStyle=color;ctx.fillRect(area.x,y1,area.w,y2-y1);
      }
    }
    const thresholds=type==='pvalue'?[.05,.01,.001]:type==='difference'?[0]:[.8];
    for(const y of thresholds) {
      const py=g.toDomYCoord(y);if(py<area.y||py>area.y+area.h)continue;ctx.save();ctx.strokeStyle='#8998a4';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(area.x,py);ctx.lineTo(area.x+area.w,py);ctx.stroke();ctx.restore();
      ctx.fillStyle='#566775';ctx.font='15px system-ui';ctx.fillText(type==='difference'?'0':type==='pvalue'?String(y):'80%',area.x+area.w-42,py-4);
    }
    const x=g.toDomXCoord(params.f*100);ctx.save();ctx.strokeStyle='#6a7781';ctx.setLineDash([2,3]);ctx.beginPath();ctx.moveTo(x,area.y);ctx.lineTo(x,area.y+area.h);ctx.stroke();ctx.restore();
    ctx.restore();
  };}
  function fittedRange(type,data){
    return plotRange(type,data.map(row=>row.slice(1)));
  }
  function legend(data){
    if(data.x===undefined) return '';
    return `<b>${Number(data.x).toFixed(0)}% infiltration</b> `+data.series.filter(s=>s.y!==null&&s.y!==undefined).map(s=>`<span style="color:${s.color}">${allText(s.label)}: ${allText(s.yHTML)}</span>`).join(' ');
  }
  function createGraph(type,custom=false){
    const formatter=type==='difference'?v=>`${Number(v).toFixed(1)} pp`:type==='pvalue'?pFormat:v=>`${(v*100).toFixed(1)}%`;
    const label=type==='difference'?'Men − women (pp)':type==='pvalue'?'Two-sided p-value':'Probability';
    const fitName={difference:'group difference',pvalue:'p-value',positive:'positive result probability',negative:'negative result probability'}[type];
    const options={labels:['Infiltration','No screening','Screening'],xlabel:'Incoming exogenous records (%)',ylabel:`${label} <button type="button" class="axis-reset" data-fit-axis="${type}" aria-label="Fit ${fitName} y-axis" title="Fit this chart’s vertical range to all results; preserve horizontal zoom">↺</button>`,yLabelWidth:38,colors:['#1766a3','#913f71'],series:{Screening:{strokePattern:[7,4]}},strokeWidth:2,highlightCircleSize:3,drawPoints:false,includeZero:type!=='pvalue',rightGap:12,dateWindow:[0,100],valueRange:plotRange(type),logscale:type==='pvalue',customBars:custom,fillAlpha:.10,legend:'onmouseover',labelsDiv:$(`${type}-legend`),legendFormatter:legend,axes:{x:{valueFormatter:v=>`${v}%`,axisLabelFormatter:v=>`${v}%`},y:{valueFormatter:formatter,axisLabelFormatter:type==='pvalue'?pAxisLabel:formatter,axisLabelWidth:type==='pvalue'?68:72,...(type!=='pvalue'?{ticker:(min,max)=>boundedTicks(min,max,type)}:{})}},underlayCallback:underlay(type),gridLineColor:'#e8edf1',axisLineColor:'#b6c2cc',xRangePad:0,connectSeparatedPoints:false};
    graphs[type]=new Dygraph($(`${type}-chart`),custom?[[0,[null,null,null],[null,null,null]],[100,[null,null,null],[null,null,null]]]:[[0,null,null],[100,null,null]],options);
    const chart=$(`${type}-chart`);chart.tabIndex=0;chart.setAttribute('aria-describedby','zoom-help');
    chart.addEventListener('keydown',event=>{
      if(event.key==='0'){graphs[type].resetZoom();event.preventDefault();}
      if(['+','=','-','−'].includes(event.key)){
        const [lo,hi]=graphs[type].xAxisRange(),center=(lo+hi)/2,half=(hi-lo)*(['+','='].includes(event.key)?.25:1);
        graphs[type].updateOptions({dateWindow:[Math.max(0,center-half),Math.min(100,center+half)]});event.preventDefault();
      }
    });
  }
  for(const type of ['difference','pvalue','positive','negative']) createGraph(type,type!=='difference');
  function differenceData(){return Array.from({length:51},(_,i)=>[i*2,...[false,true].map(screen=>{const delta=mixture(params,i/50,screen).delta;return delta===null?null:delta*100;})]);}
  function simulatedData(type){return Array.from({length:51},(_,i)=>{
    const point=points[i];return [i*2,...[0,1].map(mode=>{if(!point)return [null,null,null];const values=point.results[mode][type==='pvalue'?'p':type];return type==='pvalue'?values.map(v=>v===null?null:Math.max(1e-12,v)):values;})];
  });}
  function renderDifference(){
    const data=differenceData();
    graphs.difference.updateOptions({file:data,valueRange:fittedRange('difference',data)});
    const delta=params.b0-params.b1;
    $('positive-title').textContent=`Significant result: men > women${delta>0?' (human direction)':delta<0?' (reversed)':''}`;
    $('negative-title').textContent=`Significant result: women > men${delta<0?' (human direction)':delta>0?' (reversed)':''}`;
  }
  function renderSimulated(){
    for(const type of ['pvalue','positive','negative']) {
      const data=simulatedData(type);
      graphs[type].updateOptions({file:data,valueRange:fittedRange(type,data)});
    }
    renderSelection();
    if(complete)renderChartTable();
  }
  function renderChartTable(){
    const interval=(a,format)=>a.map(format).join(' / ');
    $('chart-data-table').innerHTML='<table><caption>Values at every infiltration level. Triplets: lower / central / upper. P-values: 10th / median / 90th percentile. Directional probabilities: Wilson 95% lower / estimate / upper.</caption><thead><tr><th scope="col">Infiltration</th><th scope="col">Analysis</th><th scope="col">Difference</th><th scope="col">Fisher p</th><th scope="col">Significant men &gt; women</th><th scope="col">Significant women &gt; men</th><th scope="col">Untestable</th></tr></thead><tbody>'+points.flatMap(point=>point.results.map((r,mode)=>'<tr><th scope="row">'+fraction(point.f)+'</th><td>'+(mode?'Screening':'No screening')+'</td><td>'+pp(mixture(params,point.f,!!mode).delta)+'</td><td>'+interval(r.p,pFormat)+'</td><td>'+interval(r.positive,fraction)+'</td><td>'+interval(r.negative,fraction)+'</td><td>'+fraction(r.untestable)+'</td></tr>')).join('')+'</tbody></table>';
    describeColumns('chart-data-table',[
      'Proportion of incoming records that are exogenous, before screening.',analysisHelp,differenceHelp,
      '10th percentile / median / 90th percentile of two-sided Fisher p-values across testable samples. These are sampling percentiles, not confidence limits.',
      directionHelp('men')+' Triplet: lower 95% Wilson limit / estimate / upper limit for Monte Carlo error.',
      directionHelp('women')+' Triplet: lower 95% Wilson limit / estimate / upper limit for Monte Carlo error.',untestableHelp
    ]);
  }
  function describeColumns(id,descriptions){
    document.querySelectorAll(`#${id} thead th`).forEach((th,i)=>{
      th.title=descriptions[i];th.setAttribute('aria-description',descriptions[i]);th.tabIndex=0;
    });
  }
  const analysisHelp='No screening uses all incoming records. Screening removes records flagged as exogenous.';
  const differenceHelp='Population response-rate difference, men minus women, in percentage points under the indicated analysis. This is not an individual sample estimate.';
  const untestableHelp='Fraction of all simulated samples with no retained records in at least one group. Excluded from p-value summaries; counted as no significant result in directional probabilities.';
  const directionHelp=direction=>`Fraction of all simulated samples with Fisher p < the selected significance threshold and a higher observed response rate for ${direction}. Untestable samples count as no significant result.`;
  function renderSelection(){
    $('selection-title').textContent=`At ${fraction(params.f)} incoming infiltration`;
    const i=Math.round(params.f*50), point=points[i];
    const rows=[false,true].map((screen,mode)=>{
      const m=mixture(params,params.f,screen), r=point?.results[mode];
      const expectedRecords=(Math.round((m.m0+m.m1)*10+1e-8)/10).toFixed(1);
      return `<tr><th scope="row">${screen?'Screening':'No screening'}</th><td>${fraction(m.c)}</td><td>${expectedRecords}</td><td>${pp(m.delta)}</td><td>${r?pFormat(r.p[1]):'…'}</td><td>${r?fraction(r.positive[1]):'…'}</td><td>${r?fraction(r.negative[1]):'…'}</td><td>${r?fraction(r.untestable):'…'}</td></tr>`;
    });
    $('selection-table').innerHTML='<table><thead><tr><th scope="col">Analysis</th><th scope="col">Retained contamination</th><th scope="col">Expected records</th><th scope="col">Difference</th><th scope="col">Median p</th><th scope="col">Significant +</th><th scope="col">Significant −</th><th scope="col">Untestable</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>';
    $('selection-note').textContent=`Incoming groups: ${Math.round(params.N*params.share)} men, ${params.N-Math.round(params.N*params.share)} women. ${params.b0===params.b1?'The human contrast is zero; either significant direction would misrepresent the human null.':params.b0>params.b1?'The human contrast is positive (men > women).':'The human contrast is negative (women > men).'} ${point?'P-value summaries exclude untestable samples.':''}`;
    describeColumns('selection-table',[
      analysisHelp,'Expected exogenous fraction among retained records. Undefined when no records can be retained.',
      'Expected retained sample size across both groups. Actual retained counts vary between simulated samples.',differenceHelp,
      'Median two-sided Fisher exact p-value across testable simulated samples. Samples with an empty group are excluded.',
      directionHelp('men'),directionHelp('women'),untestableHelp
    ]);
    const crossings=[];
    if(complete) for(const [mode,name] of [[0,'No screening'],[1,'Screening']]) {
      for(const threshold of [.05,.01,.001]) {
        const list=[];
        for(let j=1;j<points.length;j++) {
          const a=points[j-1]?.results[mode].p[1], b=points[j]?.results[mode].p[1];
          if(a!==null&&b!==null&&a!==undefined&&b!==undefined&&(a<threshold)!==(b<threshold)) list.push(`${(j-1)*2}–${j*2}% (${b<threshold?'below':'above'})`);
        }
        if(list.length) crossings.push(`${name}, median p = ${threshold}: ${list.join(', ')}.`);
      }
    }
    $('crossings').textContent=crossings.join(' ') || (complete?'No median p-value crossings of .05, .01, or .001 on this grid.':'');
  }
  function terminate(){if(worker) worker.terminate();if(workerURL)URL.revokeObjectURL(workerURL);worker=null;workerURL=null;}
  function run(){
    clearTimeout(timer); terminate(); complete=false;points=[];setExportReady(false);$('chart-data-table').textContent='Calculating…';
    try { validate(params); } catch(error) {$('status').textContent=error.message;$('status').classList.add('error');return;}
    $('status').classList.remove('error');$('status').textContent='Calculating 0 / 51…';
    saveHash();renderDifference();renderSimulated();
    try {
      workerURL=URL.createObjectURL(new Blob([$('simulation-worker').textContent],{type:'text/javascript'}));worker=new Worker(workerURL);
      worker.onmessage=event=>{
        const msg=event.data;
        if(msg.type==='point') {points[msg.index]=msg.point;if(msg.index%5===0||msg.index===50){renderSimulated();$('status').textContent=`Calculating ${msg.index+1} / 51…`;}}
        if(msg.type==='done') {complete=true;renderSimulated();setExportReady(true);$('status').textContent=`${params.reps.toLocaleString()} × 51 · Complete.`;terminate();}
        if(msg.type==='error') fail(msg.message);
      };
      worker.onerror=event=>fail(event.message||'The simulation stopped. Reset the settings to try again.');
      worker.postMessage(params);
    }catch(error){fail(`The simulation could not start: ${error.message}`);}
  }
  function fail(message){$('status').textContent=message;$('status').classList.add('error');terminate();}
  function changed(key){
    const raw=$(key).value;styleRange($(key));
    params[key]=raw.trim()===''?NaN:Number(raw);
    if(!Number.isFinite(params[key]))$(key).setAttribute('aria-invalid','true');
    else $(key).removeAttribute('aria-invalid');
    if($(key).type==='range')$(key).setAttribute('aria-valuetext',key==='N'?String(params.N):fraction(params[key]));
    if($(`${key}-value`)) $(`${key}-value`).textContent=key==='N'?String(params.N):fraction(params[key]);
    $('export-status').textContent='';setScenarioLabel();
    if(key==='f') {saveHash();renderSelection();Object.values(graphs).forEach(g=>g.updateOptions({}));return;}
    complete=false;setExportReady(false);$('status').textContent='Updating…';
    terminate();points=[];renderDifference();renderSimulated();
    clearTimeout(timer);timer=setTimeout(run,180);
  }
  for(const key of keys) $(key).addEventListener($(key).type==='range'?'input':'change',()=>changed(key));
  $('reset-zoom').addEventListener('click',()=>{Object.values(graphs).forEach(g=>g.resetZoom());renderDifference();renderSimulated();Object.values(graphs).forEach(g=>g.updateOptions({dateWindow:[0,100]}));});
  // Dygraphs recreates label elements on redraw; delegate instead of binding a
  // single generation of buttons. resetZoom clears its private zoom override,
  // then the public options API restores the reader's current x window.
  $('plots').addEventListener('click',event=>{
    const button=event.target.closest('[data-fit-axis]');if(!button)return;
    event.stopPropagation();const type=button.dataset.fitAxis,data=type==='difference'?differenceData():simulatedData(type),xWindow=graphs[type].xAxisRange(),restoreFocus=document.activeElement===button;
    graphs[type].resetZoom();graphs[type].updateOptions({dateWindow:xWindow,valueRange:fittedRange(type,data)});
    if(restoreFocus)document.querySelector(`[data-fit-axis="${type}"]`).focus({preventScroll:true});
  });
  $('scenario').addEventListener('change',()=>{
    const presets={neutral:[.5,.5],floor:[.02,.02],reversed:[DEFAULTS.b1,DEFAULTS.b0],faithful:[DEFAULTS.b0,DEFAULTS.b1]};
    const values=presets[$('scenario').value];if(!values)return;params={...DEFAULTS,e0:values[0],e1:values[1]};syncControls();run();
  });
  document.querySelectorAll('[data-reset]').forEach(button=>button.addEventListener('click',()=>{
    const section=button.dataset.reset.split(',');
    for(const key of section){params[key]=DEFAULTS[key];$(key).removeAttribute('aria-invalid');}
    syncControls();$('export-status').textContent='';
    if(section.length===1&&section[0]==='f'){saveHash();renderSelection();Object.values(graphs).forEach(g=>g.updateOptions({}));}
    else run();
  }));
  $('download-data').addEventListener('click',()=>downloads('contamination-results.json',JSON.stringify({version:'0.0.0',settings:params,method:'Two-sided probability-ordering Fisher test; seeded Monte Carlo; p quantiles .1/.5/.9; directional Wilson 95% intervals; untestable trials count as non-rejection.',points},null,2),'application/json'));
  for(const format of ['svg','png']) $(`download-${format}`).addEventListener('click',async()=>{
    if(!complete)return;
    try {
      const svg=figureSVG({settings:{...params},plots:Object.entries(graphs).map(([type,g])=>({type,title:$(`${type}-chart`).closest('figure').querySelector('h2').textContent,data:type==='difference'?differenceData():simulatedData(type),x:g.xAxisRange(),y:g.yAxisRange()}))});
      if(format==='svg')downloads('contamination-charts.svg',svg,'image/svg+xml');
      else {
        const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
        try {
          const img=new Image();img.src=url;await img.decode();
          const canvas=document.createElement('canvas');canvas.width=2880;canvas.height=2200;
          canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
          const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
          if(!blob)throw new Error('Image creation failed.');downloads('contamination-charts.png',blob,'image/png');
        }finally{URL.revokeObjectURL(url);}
      }
      $('export-status').textContent=`${format.toUpperCase()} downloaded.`;
    }catch(error){$('export-status').textContent=`Could not export the figure: ${error.message} Try SVG or download the data.`;}
  });
  $('copy-link').addEventListener('click',async()=>{
    try { validate(params); } catch(error) { $('export-status').textContent=error.message;return; }
    saveHash();try{await navigator.clipboard.writeText(location.href);$('export-status').textContent=location.protocol==='file:'?'Local settings link copied. This file must be available at the same path to open it.':'Settings link copied.';}catch{$('export-status').textContent='Copy the settings link from your browser’s address bar.';}
  });
  for(const control of document.querySelectorAll('.control')){
    control.addEventListener('keydown',event=>{if(event.key==='Escape')control.dataset.helpDismissed='';});
    control.addEventListener('mouseleave',()=>delete control.dataset.helpDismissed);
    control.addEventListener('focusout',event=>{if(!control.contains(event.relatedTarget))delete control.dataset.helpDismissed;});
  }
  $('open-model').addEventListener('click',()=>{$('model').open=true;$('model').scrollIntoView({block:'start'});$('model').querySelector('summary').focus({preventScroll:true});});
  window.addEventListener('beforeunload',terminate);
  syncControls();run();if(settingsError)$('export-status').textContent=settingsError;
})();
