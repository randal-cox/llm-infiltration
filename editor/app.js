(()=>{
  'use strict';
  const $=id=>document.getElementById(id),names={letter:'Letter',model:'Model & assumptions'};
  const config=JSON.parse($('editor-config').textContent),docs={letter:'',model:''},widgets={},previewScroll={letter:0,model:0};
  let browserDraftId;
  try{browserDraftId=sessionStorage.getItem('writing-desk-window')||crypto.randomUUID();sessionStorage.setItem('writing-desk-window',browserDraftId);}catch{browserDraftId=crypto.randomUUID();}
  let saved=null,active='letter',flight=null,conflict=false,recovery=null,ready=false,saveError='',previewKey='',selectedVersion=null,lastExport=null,recoveryCurrent=false;
  let previewListening=false,previewFailed=false,previewNonce='',previewTimer=null;
  let originalOn=false,anonymousOn=false,thumbnailsOn=false,originalRequest=0,alignTimer=null,originalMeta=null,suppressSourceAlignUntil=0;
  const originalComparisons=new Map();
  const sourceScrollIntents=new Map();
  function previewCommand(type,values={}){if(previewListening)$('preview-frame').contentWindow.postMessage({type,document:active,nonce:previewNonce,...values},'*');}
  function originalStatus(text='',error=false){write('original-state',text);$('original-state').hidden=!text;$('original-state').dataset.error=String(error);}
  async function showOriginal(){
    const request=++originalRequest;
    if(!originalOn){originalMeta=null;originalStatus();previewCommand('writing-desk-preview-original',{enabled:false});return;}
    if(!previewListening||!saved?.preview?.revision)return;
    const id=active,revision=saved.preview.revision,audience=anonymousOn?'review':'public',key=id+':'+revision+':'+audience;originalStatus('Comparing…');
    try{
      let result=originalComparisons.get(key);
      if(!result){result=await json('/api/original?document='+id+'&revision='+revision+'&audience='+audience);originalComparisons.set(key,result);while(originalComparisons.size>4)originalComparisons.delete(originalComparisons.keys().next().value);}
      if(request!==originalRequest||!originalOn||id!==active||revision!==saved.preview.revision||audience!==(anonymousOn?'review':'public')||!previewListening)return;
      originalMeta=result;
      previewCommand('writing-desk-preview-original',{enabled:true,currentText:result.currentText,ranges:result.ranges});
    }catch(error){if(request===originalRequest&&originalOn){originalMeta=null;originalStatus(error.message,true);}}
  }
  function previewOptions(){previewCommand('writing-desk-preview-thumbnails',{enabled:thumbnailsOn});showOriginal();}
  function alignPreview(id,fromScroll=false){
    clearTimeout(alignTimer);if(id!==active||performance.now()<suppressSourceAlignUntil)return;
    alignTimer=setTimeout(()=>{
      if(!previewListening||id!==active||performance.now()<suppressSourceAlignUntil)return;
      const source=$(`${id}-editor`),text=source.value,at=source.selectionStart;
      const previous=text.lastIndexOf('\n\n',at-1),start=previous<0?0:previous+2,end=text.indexOf('\n\n',at),paragraph=text.slice(start,end<0?text.length:end);
      const figure=paragraph.match(/\blabel:\s*"?(fig:[a-z0-9_-]+)/u)?.[1];
      const needle=fromScroll?'':paragraph.replace(/\{(?:cite|ref)\b[^}]*\}/gu,' ').replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/gu,' ').replace(/\[([^\]]+)\]\([^)]*\)/gu,'$1').replace(/[*_#`]/gu,'').slice(0,3000);
      const ratio=source.scrollHeight>source.clientHeight?source.scrollTop/(source.scrollHeight-source.clientHeight):0;
      previewCommand('writing-desk-preview-align',{needle,ratio,...(!fromScroll&&figure?{figure}:{})});
    },80);
  }
  function sourceAtPreview(text,focus=true){
    if(typeof text!=='string'||text.length>10000)return;
    const source=$(`${active}-editor`),pattern=/[\p{L}\p{N}]+/gu,wanted=Array.from(text.matchAll(pattern),m=>m[0]).slice(0,10),words=Array.from(source.value.matchAll(pattern));
    if(!wanted.length)return;let at=-1;const size=Math.min(6,wanted.length);
    for(let offset=0;offset<=wanted.length-size&&at<0;offset++)for(let i=0;i<=words.length-size;i++)if(wanted.slice(offset,offset+size).every((word,j)=>word===words[i+j][0])){at=words[i].index;break;}
    if(at<0)return;sourceScrollIntents.delete(active);suppressSourceAlignUntil=performance.now()+250;if(focus){source.focus();source.setSelectionRange(at,at);}
    const mirror=document.createElement('div'),style=getComputedStyle(source);
    for(const name of ['font','lineHeight','letterSpacing','padding','boxSizing','tabSize'])mirror.style[name]=style[name];
    Object.assign(mirror.style,{position:'fixed',left:'-10000px',top:'0',visibility:'hidden',width:source.clientWidth+'px',whiteSpace:'pre-wrap',overflowWrap:'break-word'});
    mirror.textContent=source.value.slice(0,at);const marker=document.createElement('span');marker.textContent='|';mirror.append(marker);document.body.append(mirror);source.scrollTop=Math.max(0,marker.offsetTop-source.clientHeight/2);mirror.remove();
  }
  window.addEventListener('message',event=>{
    const data=event.data;
    if(event.source!==$('preview-frame').contentWindow||!data||data.document!==active)return;
    if(previewNonce&&data.type==='writing-desk-preview-ready'&&data.nonce===previewNonce){clearTimeout(previewTimer);previewListening=true;previewFailed=false;previewOptions();if(ready){render();if(data.sameDocument!==true&&document.activeElement?.closest('.writing-panel'))alignPreview(active);}return;}
    if(!previewListening||data.nonce!==previewNonce)return;
    if(data.type==='writing-desk-preview-original-status'){if(originalOn){if(data.ok&&originalMeta)originalStatus(originalMeta.limited?'Partial comparison':'Original version '+(originalMeta.baseline.revision??'—'));else if(!data.ok)originalStatus(data.error||'Reload the preview to compare its wording.',true);}return;}
    if(data.type==='writing-desk-preview-anchor'){sourceAtPreview(data.text);return;}
    if(data.type==='writing-desk-preview-scroll-anchor'){sourceAtPreview(data.text,false);return;}
    if(data.type!=='writing-desk-preview-scroll'||!Number.isFinite(data.y)||data.y<0||data.y>1e7)return;
    previewScroll[active]=data.y;
  });
  $('preview-frame').addEventListener('load',()=>{
    const frame=$('preview-frame');if(!frame.getAttribute('src'))return;
    // WebKit can report a load for an in-document Figure anchor. Keep the
    // capability for this preview key; render() rotates it for new source,
    // audience or an explicit Reload preview.
    previewListening=false;previewFailed=false;const nonce=previewNonce||(previewNonce=crypto.randomUUID());
    originalRequest++;
    frame.contentWindow.postMessage({type:'writing-desk-preview-restore',document:active,y:previewScroll[active],nonce},'*');
    clearTimeout(previewTimer);previewTimer=setTimeout(()=>{if(previewNonce===nonce&&!previewListening){previewFailed=true;if(ready)render();}},500);
    if(ready)render();
  });
  const same=(a,b)=>a&&b&&a.letter===b.letter&&a.model===b.model;
  const dirty=()=>!same(docs,saved?.documents);
  const draftPrefix=()=>`writing-desk:${saved.workspaceId}:draft`;
  const draftKey=()=>`${draftPrefix()}:${browserDraftId}`;
  const exportKey=()=>`writing-desk:${saved.workspaceId}:export`;
  const time=value=>new Date(value).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  const date=value=>new Date(value).toLocaleString([],{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  function write(id,text){const node=$(id);if(node.textContent!==text)node.textContent=text;}
  function message(text='',kind='error'){write('message',text);$('message').hidden=!text;$('message').dataset.kind=kind;}
  async function api(url,options={}){
    const response=await fetch(url,{...options,headers:{'X-Editor-Token':config.token,...(options.body?{'Content-Type':'application/json'}:{}),...options.headers}});
    if(!response.ok){let data;try{data=await response.json();}catch{data={error:`Request failed (${response.status}).`};}const error=new Error(data.error||`Request failed (${response.status}).`);error.status=response.status;error.revision=data.revision;throw error;}
    return response;
  }
  async function json(url,options){return (await api(url,options)).json();}
  function rememberDraft(){
    if(!saved)return false;
    try{if(dirty())localStorage.setItem(draftKey(),JSON.stringify({baseRevision:saved.revision,updatedAt:Date.now(),documents:{...docs}}));else localStorage.removeItem(draftKey());recoveryCurrent=dirty();return true;}
    catch{recoveryCurrent=false;message('Browser recovery is unavailable. Use Save before closing.','warning');return false;}
  }
  function syncInputs(){for(const id of Object.keys(docs)){if(widgets[id])widgets[id].text=docs[id];else if($(`${id}-editor`))$(`${id}-editor`).value=docs[id];}}
  let figureDialogNumber=0,figureNotice='';
  function openFigure({host,source,widget,trigger},figures,audiences){
    const {FIGURE_DEFAULTS,parseFigureBlocks,serializeFigureBlock,validateFigureSpec}=figures;
    const {audienceBlocks,selectAudience}=audiences,original=widget.text,rawCaret=source.selectionStart,rawEnd=source.selectionEnd;
    const wording=audienceBlocks(original);let context=null;
    for(const block of wording)for(const audience of ['public','review']){const range=block.fields[audience];if(rawCaret>=range.start+1&&rawCaret<=range.end-1)context={audience,range,text:block.values[audience]};}
    if((context&&(rawEnd<context.range.start+1||rawEnd>context.range.end-1))||(!context&&wording.some(block=>rawCaret>=block.start&&rawCaret<block.end)))throw new Error('Place the caret inside one public or reviewer wording field to edit its figure.');
    function decodedOffset(index){let length=0;for(let i=context.range.start+1;i<Math.min(index,context.range.end-1);length++)i+=original[i]==='\\'?(original[i+1]==='u'?6:2):1;return Math.min(length,context.text.length);}
    const working=context?context.text:original,caret=context?decodedOffset(rawCaret):rawCaret,insertion=context?decodedOffset(rawEnd):rawEnd;
    const blocks=parseFigureBlocks(working),existing=blocks.find(block=>caret>=block.start&&caret<block.end);
    const selected=['public','review'].flatMap(audience=>parseFigureBlocks(selectAudience(original,audience)));
    const taken=new Set(selected.map(block=>block.spec.label));let next=1;
    while(taken.has('fig:figure-'+next))next++;
    const initial=existing?.spec||{...FIGURE_DEFAULTS,label:'fig:figure-'+next,settings:{...FIGURE_DEFAULTS.settings}};
    const prefix='figure-dialog-'+(++figureDialogNumber),el=window.DraftForms.el,opener=trigger||document.activeElement;
    const title=el('h2',{id:prefix+'-title',text:(existing?'Edit figure':'Insert a figure')+(context?' · '+(context.audience==='review'?'Reviewer wording':'Public wording'):'')});
    const reset=el('button',{type:'button',class:'quiet',text:'↺',title:'Reset chart and parameters to defaults; keep the label and figure text','aria-label':'Reset figure settings'});
    const labelInput=el('input',{id:prefix+'-label',type:'text',value:initial.label,spellcheck:'false',autocomplete:'off',maxlength:'68',placeholder:'fig:contrast',title:'A figure label, such as fig:contrast.'});
    const sourceKind=el('select',{id:prefix+'-kind'},[el('option',{value:'js:contamination',text:'Simulator chart'}),el('option',{value:'image',text:'Embedded image'})]);
    sourceKind.value=initial.renderer==='image'?'image':'js:contamination';
    const chartInput=el('select',{id:prefix+'-chart'});
    const charts={difference:'Group difference',pvalue:'Two-sided p-value',positive:'Significant result: men > women',negative:'Significant result: women > men'};
    for(const [value,label] of Object.entries(charts))chartInput.append(el('option',{value,text:label}));
    chartInput.value=initial.chart||FIGURE_DEFAULTS.chart;
    const field=(label,input)=>el('div',{class:'jsfig-field'},[el('label',{for:input.id,text:label}),input]);
    const commonNames=['alt','caption','credit','licence','source','align','width','wrap'];
    const common=Object.fromEntries(commonNames.map(name=>[name,initial[name]??FIGURE_DEFAULTS[name]]));
    if(!existing&&!common.alt)common.alt='Group difference across infiltration levels, with and without screening.';
    const stock=window.DraftForms.components.figure;
    if(!stock)throw new Error('Figure controls could not open. Reload the writing desk and try again.');
    const altHost=el('div',{class:'jsfig-main-fields'}),provenanceHost=el('div',{class:'jsfig-provenance'});
    const fields=stock.fields.filter(spec=>commonNames.includes(spec.name));
    window.DraftForms.drawForm({fields:fields.filter(spec=>['alt','caption'].includes(spec.name)).map(spec=>spec.name==='alt'?{...spec,label:'Alt text',required:false}:spec)},altHost,common,draw);
    window.DraftForms.drawForm({fields:fields.filter(spec=>!['alt','caption'].includes(spec.name)).map(spec=>({...spec,label:{credit:'Credit',licence:'Licence',source:'Source'}[spec.name]||spec.label}))},provenanceHost,common,draw);
    const provenanceInputs=provenanceHost.querySelectorAll('input[type="text"]');
    for(const select of provenanceHost.querySelectorAll('select'))select.querySelector('option[value=""]')?.remove();
    ['Who created the figure.','The licence or permission covering the figure, such as CC BY 4.0.','Where the figure came from: a web address or a collection.'].forEach((help,index)=>{if(provenanceInputs[index])provenanceInputs[index].title=help;});
    const [altInput,captionInput]=altHost.querySelectorAll('input');captionInput.maxLength=2000;
    altInput.title='Describe the figure for a reader who cannot see it. Leave empty for a decorative image.';
    const imageFile=el('input',{id:prefix+'-file',type:'file',accept:'image/png,image/jpeg',title:'Choose a PNG or JPEG to embed in the document.'});
    const imageData=el('textarea',{id:prefix+'-data',rows:'2',spellcheck:'false',autocomplete:'off'});imageData.value=initial.renderer==='image'?initial.src:'';
    const imagePreview=el('img',{class:'jsfig-image-preview',alt:common.alt||'',hidden:true});
    const imageControls=el('section',{class:'jsfig-image-controls'},[field('Image (PNG or JPEG)',imageFile),imagePreview,el('details',{},[el('summary',{text:'Image data'}),field('Embedded image data URI',imageData)])]);
    const definitions={
      b0:['Human men (r_b0)','Probability of choosing physical infidelity in human records labeled as men.'],
      b1:['Human women (r_b1)','The same probability in human records labeled as women.'],
      e0:['Exogenous men (r_e0)','Probability of that response in exogenous records labeled as men.'],
      e1:['Exogenous women (r_e1)','The same probability in exogenous records labeled as women.'],
      de:['Exogenous detected (d_e)','Fraction of exogenous records removed by screening.'],
      db:['Human retained (d_b)','Fraction of human records retained after screening.'],
      N:['Incoming records (N)','Fixed total number of incoming records, before screening.'],
      share:['Men in incoming sample','Fraction of incoming records labeled as men. Both groups must contain records.'],
      alpha:['Significance (α)','Threshold used to count significant results.'],
      reps:['Samples per point','Monte Carlo samples at each infiltration level.'],
      seed:['Random seed','Unsigned 32-bit seed used to reproduce the figure.'],
      f:['Guide infiltration level','Fraction marked by the vertical guide; the chart still sweeps the full infiltration range.']
    },inputs={},grid=el('div',{class:'jsfig-grid'});
    const groups=[['Response probabilities',['b0','b1','e0','e1']],['Screening and sample',['de','db','N','share']],['Inference',['alpha','reps','seed','f']]];
    for(const [label,keys] of groups){
      const section=el('fieldset',{},[el('legend',{text:label})]);
      for(const key of keys){
        const value=initial.settings?.[key]??FIGURE_DEFAULTS.settings[key];if(value===undefined)continue;
        const [name,help]=definitions[key];let input;
        if(key==='alpha'){
          input=el('select',{id:prefix+'-'+key,title:help});
          for(const threshold of [.001,.01,.05,.1])input.append(el('option',{value:String(threshold),text:String(threshold)}));
          input.value=String(value);
        }else input=el('input',{id:prefix+'-'+key,type:'number',value:String(value),step:['N','reps','seed'].includes(key)?'1':'any',title:help});
        inputs[key]=input;section.append(field(name,input));
      }
      grid.append(section);
    }
    const changes=el('div',{class:'jsfig-changes'});
    const parameters=el('section',{class:'jsfig-parameters'},[el('h3',{text:'Simulator settings'}),field('Chart',chartInput),el('p',{class:'hint',text:'Rates and fractions range from 0 to 1.'}),grid,el('h3',{text:'Changes from defaults'}),changes]);
    const problem=el('p',{class:'error',role:'alert',hidden:true}),code=el('pre',{class:'jsfig-code'});
    const apply=el('button',{type:'submit',text:'Apply',title:'Apply this figure to the draft'}),cancel=el('button',{type:'button',class:'quiet',text:'Cancel',title:'Leave the writing unchanged'});
    const form=el('form',{novalidate:true},[
      el('div',{class:'dialog-heading'},[title,reset]),
      el('div',{class:'jsfig-identity'},[field('Figure source',sourceKind),field('Label',labelInput)]),
      imageControls,altHost,
      el('details',{class:'jsfig-details'},[el('summary',{text:'Provenance and layout'}),provenanceHost]),
      parameters,problem,el('details',{class:'jsfig-markdown'},[el('summary',{text:'Markdown'}),code]),
      el('div',{class:'dialog-actions'},[cancel,apply])
    ]);
    const dialog=el('dialog',{class:'di-dialog figure-dialog js-figure-dialog','aria-labelledby':title.id},[form]);host.append(dialog);
    for(const input of form.querySelectorAll('input[type="text"],textarea')){input.spellcheck=false;for(const name of ['autocomplete','autocorrect','autocapitalize'])input.setAttribute(name,'off');}
    function read(){
      const candidate={src:sourceKind.value==='image'?imageData.value:'js:contamination',label:labelInput.value,...common,caption:captionInput.value};
      if(sourceKind.value!=='image'){
        candidate.chart=chartInput.value;candidate.settings={};
        for(const [key,input] of Object.entries(inputs)){
          if(!input.value.trim()||!Number.isFinite(Number(input.value)))throw new Error('Enter a number for '+definitions[key][0]+'.');
          candidate.settings[key]=Number(input.value);
        }
      }
      return validateFigureSpec(candidate);
    }
    function candidateText(spec){
      const marker=serializeFigureBlock(spec);
      let changed;
      if(existing)changed=working.slice(0,existing.start)+marker+working.slice(existing.end);
      else{const before=working.slice(0,insertion),after=working.slice(insertion);changed=before+(before&&!before.endsWith('\n\n')?(before.endsWith('\n')?'\n':'\n\n'):'')+marker+(after&&!after.startsWith('\n\n')?(after.startsWith('\n')?'\n':'\n\n'):'')+after;}
      return context?original.slice(0,context.range.start)+JSON.stringify(changed)+original.slice(context.range.end):changed;
    }
    function validateCandidate(text){for(const audience of ['public','review'])parseFigureBlocks(selectAudience(text,audience));}
    function showError(text){if(problem.textContent!==text)problem.textContent=text;problem.hidden=false;}
    function draw(){
      const image=sourceKind.value==='image';parameters.hidden=image;imageControls.hidden=!image;reset.hidden=image;
      try{
        const spec=read();validateCandidate(candidateText(spec));code.textContent=serializeFigureBlock(spec);code.hidden=false;problem.hidden=true;problem.textContent='';apply.disabled=false;
        imagePreview.hidden=!image;if(image){imagePreview.src=spec.src;imagePreview.alt=spec.alt||'';}else imagePreview.removeAttribute('src');
        const rows=[];
        if(!image){
          if(spec.chart!==FIGURE_DEFAULTS.chart)rows.push(['Chart',charts[FIGURE_DEFAULTS.chart],charts[spec.chart]]);
          for(const [key,value] of Object.entries(spec.settings))if(value!==FIGURE_DEFAULTS.settings[key])rows.push([definitions[key]?.[0]||key,String(FIGURE_DEFAULTS.settings[key]),String(value)]);
        }
        if(!rows.length)changes.replaceChildren(el('p',{class:'hint',text:'Default settings.'}));
        else{
          const table=el('table',{},[el('thead',{},[el('tr',{},['Setting','Default','Figure'].map(text=>el('th',{scope:'col',text})))])]),body=el('tbody');
          for(const row of rows)body.append(el('tr',{},row.map((text,index)=>el(index?'td':'th',{...(index?{}:{scope:'row'}),text}))));
          table.append(body);changes.replaceChildren(table);
        }
      }catch(error){showError(error.message);code.hidden=true;code.textContent='';apply.disabled=true;changes.replaceChildren();imagePreview.hidden=true;imagePreview.removeAttribute('src');}
    }
    const close=()=>{dialog.close();dialog.remove();if(opener?.isConnected)opener.focus();else source.focus();};
    form.addEventListener('input',draw);form.addEventListener('change',draw);cancel.addEventListener('click',close);
    sourceKind.addEventListener('change',()=>{if(sourceKind.value==='image'&&common.alt===FIGURE_DEFAULTS.alt){common.alt='';altInput.value='';}else if(sourceKind.value!=='image'&&!common.alt){common.alt=FIGURE_DEFAULTS.alt;altInput.value=common.alt;}draw();});
    dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
    reset.addEventListener('click',()=>{chartInput.value=FIGURE_DEFAULTS.chart;for(const [key,input] of Object.entries(inputs))input.value=String(FIGURE_DEFAULTS.settings[key]);draw();});
    imageFile.addEventListener('change',event=>{
      event.stopPropagation();
      const file=imageFile.files?.[0];if(!file)return;
      imageData.value='';draw();
      if(!['image/png','image/jpeg'].includes(file.type)){showError('Choose a PNG or JPEG image.');return;}
      if(file.size>300000){showError('This image is too large. Choose a smaller PNG or JPEG.');return;}
      const reader=new FileReader();reader.onload=()=>{imageData.value=String(reader.result);draw();};reader.onerror=()=>showError('The image could not be read. Choose it again.');reader.readAsDataURL(file);
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      try{
        if(widget.text!==original)throw new Error('The writing changed while this dialog was open. Cancel and reopen the figure.');
        const spec=read(),nextText=candidateText(spec);validateCandidate(nextText);
        const start=context?context.range.start:existing?existing.start:insertion,end=context?context.range.end:existing?existing.end:start,before=original.slice(0,start),after=original.slice(end);
        const replacement=nextText.slice(before.length,nextText.length-after.length);
        dialog.close();dialog.remove();source.focus();source.setSelectionRange(start,end);
        if(!document.execCommand('insertText',false,replacement)){source.setRangeText(replacement,start,end,'end');source.dispatchEvent(new Event('input',{bubbles:true}));}
        const live=host.querySelector('.di-sr[role=status]');if(live)live.textContent='Figure '+(existing?'updated.':'inserted.');
      }catch(error){showError(error.message);}
    });
    draw();dialog.showModal();labelInput.focus();
  }
  async function mountWriting(){
    const [{mountEditor},{openEquation},katexModule,referenceResponse]=await Promise.all([import('/vendor/draft-editor/src/editor/editor.js'),import('/vendor/draft-editor/equation-addon/src/editor/equation.js'),import('/vendor/katex/katex.mjs'),json('/api/references')]);
    const cache=referenceResponse.cache||referenceResponse;
    const works=(cache.records||[]).map(record=>{const families=(record.authors||[]).map(a=>a.family).filter(Boolean),year=Array.isArray(record.issued)?record.issued[0]:'';const authors=families.length>2?families[0]+' et al.':families.join(' & ');const doi=record.identifiers?.find(id=>id.scheme==='doi')?.value;return {id:doi?'doi:'+doi:record.id,note:authors+(year?' ('+year+')':''),title:record.title||''};});
    window.DRAFT_CITATION.addWorks(works);
    const citation=window.DraftForms.components.citation,citationToBlock=citation.toBlock,cues=new Map(works.map(work=>[work.id,work.note.replace(/ \(([^)]+)\)$/u,', $1')]));
    citation.fields=citation.fields.map(field=>field.name==='items'?{...field,fields:field.fields.filter(item=>item.name!=='tags'||item.options?.length).map(item=>item.name==='work'?{...item,label:'Work'}:item)}:field);
    citation.toBlock=data=>citationToBlock({...data,items:(data.items||[]).map(item=>{
      if(!item.work||item.written||!cues.has(item.work)||/(?:^|\s|\|)cue\s*:/u.test(item.extra||''))return item;
      const cue='cue:'+JSON.stringify(cues.get(item.work));return {...item,extra:[item.extra,cue].filter(Boolean).join(' | ')};
    })});
    for(const id of Object.keys(docs)){
      const host=$(`${id}-editor-host`);host.dataset.diTheme='light';
      const widget=mountEditor(host,{text:docs[id],layout:'write',storageKey:null,blocks:['citation'],fullWindow:true,showImport:false,render:()=>''});
      widgets[id]=widget;await widget.ready;
      const announcements=host.querySelector('.di-status .di-sr[role="status"]');if(announcements)host.append(announcements);
      const source=host.querySelector('.di-source');source.id=`${id}-editor`;source.setAttribute('aria-label',id==='letter'?'Letter Markdown':'Model and assumptions Markdown');source.spellcheck=false;for(const name of ['autocomplete','autocorrect','autocapitalize'])source.setAttribute(name,'off');
      const caretIntent=()=>sourceScrollIntents.delete(id);
      const scrollIntent=event=>{if(event.isTrusted&&!event.defaultPrevented){sourceScrollIntents.set(id,{until:performance.now()+250});clearTimeout(alignTimer);}};
      const onScrollbar=event=>{
        const rect=source.getBoundingClientRect();
        // Include overlay scrollbars, which do not reduce clientWidth/Height.
        return event.clientX>=rect.right-Math.max(14,source.offsetWidth-source.clientWidth)||event.clientY>=rect.bottom-Math.max(14,source.offsetHeight-source.clientHeight);
      };
      source.addEventListener('wheel',scrollIntent,{passive:true});
      source.addEventListener('touchmove',scrollIntent,{passive:true});
      source.addEventListener('pointerdown',event=>{
        if(!event.isTrusted)return;
        if(onScrollbar(event)){sourceScrollIntents.set(id,{pointer:event.pointerId,until:Infinity});clearTimeout(alignTimer);}
        else caretIntent();
      });
      for(const type of ['pointerup','pointercancel'])document.addEventListener(type,event=>{
        const intent=sourceScrollIntents.get(id);
        if(intent?.pointer===event.pointerId)sourceScrollIntents.set(id,{until:performance.now()+180});
      });
      // A caret key or text click takes precedence immediately. Its native
      // textarea scroll is not a new deliberate scrolling gesture and must not
      // replace the passage needle, regardless of keyup/scroll event order.
      source.addEventListener('keydown',caretIntent);
      source.addEventListener('input',()=>{caretIntent();docs[id]=widget.text;changed(id);alignPreview(id);});
      source.addEventListener('click',event=>{if(!onScrollbar(event)){caretIntent();alignPreview(id);}});
      source.addEventListener('keyup',()=>{caretIntent();alignPreview(id);});
      source.addEventListener('scroll',()=>{
        const intent=sourceScrollIntents.get(id);
        if(!intent||performance.now()>intent.until){sourceScrollIntents.delete(id);return;}
        if(intent.pointer===undefined)intent.until=performance.now()+180;
        alignPreview(id,true);
      },{passive:true});
      const button=document.createElement('button');button.type='button';button.textContent='Equation';button.title='Insert or edit an equation';
      button.addEventListener('click',()=>{
        openEquation({el:window.DraftForms.el,root:host,getText:()=>widget.text,getSelection:()=>[source.selectionStart,source.selectionEnd],focus:()=>source.focus(),announce:text=>{const live=host.querySelector('.di-sr[role=status]');if(live)live.textContent=text;},replace:(start,end,text,selection)=>{source.focus();source.setSelectionRange(start,end);if(!document.execCommand('insertText',false,text)){source.setRangeText(text,start,end,'end');source.dispatchEvent(new Event('input',{bubbles:true}));}if(selection)source.setSelectionRange(start+selection[0],start+selection[1]);}},{katex:katexModule.default});
        const dialog=host.querySelector('.di-equation-dialog');dialog.querySelector('.di-eq-shown').setAttribute('role','group');
        for(const key of dialog.querySelectorAll('button[data-snippet]')){const face=key.textContent.trim(),name=key.getAttribute('aria-label')||'';if(!name.includes(face))key.setAttribute('aria-label',face+' — '+name);}
      });
      host.querySelector('.di-toolbar').append(button);
      const figureButton=document.createElement('button');figureButton.type='button';figureButton.textContent='Figure';figureButton.title='Insert or edit a figure at the caret';
      figureButton.addEventListener('click',async()=>{figureButton.disabled=true;const fail=text=>{figureNotice=text;message(text);};try{let figures,audiences;try{[figures,audiences]=await Promise.all([import('/src/js-figure.mjs'),import('/src/audience-text.mjs')]);}catch{fail('Figure controls could not open. Reload the writing desk and try again.');return;}openFigure({host,source,widget,trigger:figureButton},figures,audiences);if(figureNotice&&$('message').textContent===figureNotice)message();figureNotice='';}catch(error){fail(error.message);}finally{figureButton.disabled=false;}});host.querySelector('.di-toolbar').append(figureButton);
    }
  }
  function countWords(){const text=docs[active].trim();const count=text?text.split(/\s+/u).length:0;$('word-count').textContent=`${count.toLocaleString()} ${count===1?'word':'words'}`;}
  $('preview-thumbnails').addEventListener('click',()=>{thumbnailsOn=!thumbnailsOn;previewCommand('writing-desk-preview-thumbnails',{enabled:thumbnailsOn});render();});
  $('preview-anonymous').addEventListener('click',()=>{anonymousOn=!anonymousOn;originalRequest++;render();});
  $('preview-original').addEventListener('click',()=>{originalOn=!originalOn;showOriginal();render();});
  function setActive(id,focus=false){
    active=id;
    for(const key of Object.keys(docs)){$(`${key}-panel`).hidden=key!==id;$(`${key}-tab`).setAttribute('aria-selected',String(key===id));$(`${key}-tab`).tabIndex=key===id?0:-1;}
    document.querySelector('.skip').href=`#${id}-editor`;
    if(focus)$(`${id}-tab`).focus();countWords();render();
  }
  function render(){
    const unsaved=ready&&dirty();
    let label='Opening…',state='';
    if(ready){if(conflict){label='Save conflict';state='error';}else if(saveError){label='Save failed';state='error';}else if(flight){label='Saving…';}else if(unsaved){label='Unsaved changes';state='dirty';}else label=`Saved ${time(saved.savedAt)}`;}
    write('save-state',label);$('save-state').dataset.state=state;
    $('version-state').textContent=ready?`Version ${saved.revision}`:'';
    $('recovery-state').hidden=!unsaved||!recoveryCurrent||!!recovery;
    $('save').disabled=!ready||!!flight||!unsaved||conflict||!!recovery;
    $('versions').disabled=!ready||!!flight||conflict||!!recovery;
    $('export').disabled=!ready||!!flight||!!recovery||unsaved;
    $('export').title=unsaved?'Save your changes before exporting':'Download Markdown or standalone HTML';
    $('print').disabled=!ready||!!flight||!!recovery||conflict||dirty()||!!saved.preview?.error||!!saved.preview?.stale;
    for(const key of Object.keys(docs)){$(`${key}-tab`).dataset.dirty=String(ready&&docs[key]!==saved.documents[key]);if($(`${key}-editor`))$(`${key}-editor`).disabled=!ready||!!recovery;$(`${key}-editor-host`).inert=!ready||!!recovery;}
    $('conflict').hidden=!conflict;$('recovery').hidden=!recovery;
    if(!ready)return;
    const preview=saved.preview||{},stale=unsaved||!!preview.stale||!!flight;
    $('reload-preview').disabled=preview.revision===null||preview.revision===undefined;
    for(const id of ['preview-anonymous','preview-thumbnails','preview-original'])$(id).disabled=!previewListening;
    $('preview-anonymous').setAttribute('aria-pressed',String(anonymousOn));$('preview-thumbnails').setAttribute('aria-pressed',String(thumbnailsOn));$('preview-original').setAttribute('aria-pressed',String(originalOn));
    $('open-explorer').hidden=preview.revision===null||preview.revision===undefined;
    if(!$('open-explorer').hidden){$('open-explorer').href=`/preview/simulator?revision=${encodeURIComponent(preview.revision)}&token=${encodeURIComponent(config.previewToken)}`;$('open-explorer').title=`Open the simulator from saved version ${preview.revision} in a separate tab`;}
    let notice='';
    if(previewFailed)notice='Preview unavailable. Use Reload preview to return to the saved writing.';
    else if(preview.error)notice=`${preview.error}${preview.revision===null?'':` Showing saved version ${preview.revision}.`}`;
    else if(unsaved||flight)notice=preview.revision===null?'Save to update the preview.':`Showing saved version ${preview.revision}.`;
    write('preview-error',notice);$('preview-error').hidden=!notice;
    const key=`${active}:${preview.revision}:${anonymousOn?'review':'public'}`;
    if(key!==previewKey){
      previewKey=key;previewListening=false;previewFailed=false;previewNonce='';clearTimeout(previewTimer);$('preview-frame').title=`${names[active]} preview`;
      if(preview.revision===null||preview.revision===undefined){$('preview-frame').removeAttribute('src');$('preview-frame').srcdoc='<!doctype html><html lang="en"><meta charset="utf-8"><title>No preview</title><body><p>No preview is available. Correct the writing errors to build one.</p></body></html>';}
      else{$('preview-frame').removeAttribute('srcdoc');$('preview-frame').src=`/preview/${active}?revision=${encodeURIComponent(preview.revision)}&audience=${anonymousOn?'review':'public'}&token=${encodeURIComponent(config.previewToken)}`;}
    }
    write('preview-state',previewFailed?'Unavailable':preview.error?'Preview out of date':stale?'Preview out of date':preview.revision===null?'No preview':!previewListening?'Loading…':'Current');
    $('preview-state').dataset.state=stale||preview.error||previewFailed?'stale':'current';
    if(lastExport){$('export-state').hidden=false;$('export-state').textContent=`Last export: version ${lastExport.revision}${lastExport.revision!==saved.revision||unsaved?' · out of date':''}`;$('export-state').dataset.state=lastExport.revision!==saved.revision||unsaved?'stale':'current';}
    updateExport();
  }
  async function saveCurrent(){
    if(!ready||conflict||recovery)return false;
    if(flight){await flight;return dirty()?saveCurrent():true;}
    if(!dirty()){render();return true;}
    const sent={...docs},baseRevision=saved.revision;
    saveError='';
    const task=(async()=>{
      try{
        const result=await json('/api/save',{method:'POST',body:JSON.stringify({baseRevision,documents:sent})});
        saved=result;rememberDraft();message();return true;
      }catch(error){
        saveError=error.message;
        if(error.status===409){conflict=true;message();}else message(`${error.message} Your draft is still open; use Save to retry.`);
        rememberDraft();return false;
      }
    })();
    flight=task;render();
    const ok=await task;flight=null;render();
    return ok&&!dirty();
  }
  function changed(id){docs[id]=$(`${id}-editor`).value;saveError='';rememberDraft();countWords();render();}
  function download(name,content,type){
    const blob=content instanceof Blob?content:new Blob([content],{type});const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function downloadDraft(){download('unsaved-writings.json',JSON.stringify({documents:{...docs}},null,2),'application/json');}
  function showDialog(id){$(id).showModal();}
  for(const key of Object.keys(docs)){
    $(`${key}-tab`).addEventListener('click',()=>setActive(key));
    $(`${key}-tab`).addEventListener('keydown',event=>{
      if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();setActive(event.key==='Home'?'letter':event.key==='End'?'model':active==='letter'?'model':'letter',true);}
    });
  }
  $('save').addEventListener('click',()=>saveCurrent());
  $('reload-preview').addEventListener('click',()=>{previewKey='';render();});
  document.addEventListener('keydown',event=>{
    if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='s'){
      event.preventDefault();const dialog=document.querySelector('.draft-host dialog[open]');
      if(dialog){const form=dialog.querySelector('form');if(!form)return;form.requestSubmit();if(dialog.open)return;}
      saveCurrent();
    }
    if(event.key==='Escape')document.querySelectorAll('details[open]').forEach(el=>el.open=false);
  });
  window.addEventListener('beforeunload',event=>{if(ready&&(dirty()||flight||document.querySelector('.draft-host dialog[open]'))){rememberDraft();event.preventDefault();event.returnValue='';}});
  document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>$(button.dataset.close).close()));
  $('recover-draft').addEventListener('click',()=>{
    const found=recovery;recovery=null;Object.assign(docs,found.documents);syncInputs();
    if(found.baseRevision!==saved.revision)conflict=true;
    countWords();const backedUp=rememberDraft();if(backedUp&&found.key!==draftKey())try{localStorage.removeItem(found.key);}catch{}render();
  });
  $('discard-draft').addEventListener('click',()=>{if(!confirm('Discard the unsaved browser draft? Saved versions will remain.'))return;const key=recovery.key;recovery=null;try{localStorage.removeItem(key);}catch{}render();});
  $('download-draft').addEventListener('click',downloadDraft);
  $('keep-draft').addEventListener('click',async()=>{
    try{const latest=await json('/api/state');saved=latest;conflict=false;saveError='';rememberDraft();render();await saveCurrent();}catch(error){message(error.message);}
  });
  $('load-saved').addEventListener('click',async()=>{
    if(!confirm('Replace this window’s unsaved draft with the saved writings? Download the draft first if you want to keep it.'))return;
    try{saved=await json('/api/state');Object.assign(docs,saved.documents);conflict=false;saveError='';syncInputs();rememberDraft();countWords();message();render();}catch(error){message(error.message);}
  });
  async function readSelectedVersion(){
    selectedVersion=null;$('restore-version').disabled=true;$('version-source').value='';$('diff-summary').textContent='Loading version…';$('version-diff').textContent='';
    const revision=Number($('version-list').value);if(!Number.isSafeInteger(revision))return;
    try{const result=await json(`/api/version/${revision}`);if(String(revision)!==$('version-list').value)return;selectedVersion=result;$('version-source-label').textContent=`${names[active]} in version ${revision}`;$('version-source').value=result.documents[active];$('restore-version').disabled=dirty()||revision===saved.revision;await renderComparison();}catch(error){$('versions-error').textContent=error.message;$('versions-error').hidden=false;}
  }
  $('versions').addEventListener('click',async()=>{
    if(flight)await flight;if(conflict||recovery)return;
    $('restore-notice').hidden=!dirty();
    $('versions-error').hidden=true;$('version-list').replaceChildren();$('version-source').value='';$('restore-version').disabled=true;
    try{const result=await json('/api/history');for(const version of result.versions){const option=document.createElement('option');option.value=version.revision;option.textContent=`${version.revision} · ${date(version.savedAt)}${version.valid===false?' · needs correction':''}`;$('version-list').append(option);}$('version-list').value=String(saved.revision);await readSelectedVersion();showDialog('versions-dialog');}catch(error){message(error.message);}
  });
  async function renderComparison(){
    const snapshot=selectedVersion,compare=$('compare-version').checked;
    $('version-source').hidden=compare;$('version-diff').hidden=!compare;$('diff-summary').hidden=!compare;$('wrap-control').hidden=!compare;
    if(snapshot)$('version-source-label').textContent=compare?`${names[active]} changes from version ${snapshot.revision}`:`${names[active]} in version ${snapshot.revision}`;
    if(!snapshot||!compare)return;
    const {lineDiff}=await import('/diff.mjs');if(selectedVersion!==snapshot)return;
    const result=lineDiff(snapshot.documents[active],docs[active]);
    $('diff-summary').textContent=`${result.added} added, ${result.removed} removed · current ${dirty()?'unsaved draft':'saved writing'}${result.simplified?' · changed region shown':''}`;
    const shown=new Set();result.rows.forEach((row,i)=>{if(row.kind!=='same')for(let j=Math.max(0,i-3);j<=Math.min(result.rows.length-1,i+3);j++)shown.add(j);});
    const fragment=document.createDocumentFragment();let prior=-1,count=0;
    if(!shown.size){const line=document.createElement('span');line.textContent='No changes.';fragment.append(line);}
    for(const i of shown){
      if(count++>=2000){const line=document.createElement('span');line.className='diff-line diff-omitted';line.textContent='… Further changes omitted from this view.';fragment.append(line);break;}
      if(prior>=0&&i>prior+1){const gap=document.createElement('span');gap.className='diff-line diff-omitted';gap.textContent='…';fragment.append(gap);}
      const row=result.rows[i],line=document.createElement('span');line.className='diff-line diff-'+row.kind;line.textContent=(row.kind==='add'?'+ ':row.kind==='remove'?'− ':'  ')+row.line;fragment.append(line);prior=i;
    }
    $('version-diff').replaceChildren(fragment);
  }
  $('compare-version').addEventListener('change',()=>renderComparison().catch(error=>{$('versions-error').textContent=error.message;$('versions-error').hidden=false;}));
  $('wrap-lines').addEventListener('change',()=>{$('version-diff').classList.toggle('no-wrap',!$('wrap-lines').checked);});
  $('version-diff').addEventListener('keydown',event=>{
    if($('wrap-lines').checked||event.altKey||event.ctrlKey||event.metaKey||!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();event.currentTarget.scrollLeft+=event.key==='ArrowRight'?80:-80;
  });
  $('version-list').addEventListener('change',readSelectedVersion);
  $('restore-version').addEventListener('click',async()=>{
    if(!selectedVersion||flight)return;
    const target=selectedVersion.revision;
    if(dirty()){$('versions-error').textContent='Save your current changes before restoring a version.';$('versions-error').hidden=false;return;}
    $('restore-version').disabled=true;
    try{saved=await json('/api/restore',{method:'POST',body:JSON.stringify({baseRevision:saved.revision,revision:target})});Object.assign(docs,saved.documents);syncInputs();rememberDraft();countWords();$('versions-dialog').close();saveError='';message();render();}catch(error){if(error.status===409){conflict=true;$('versions-dialog').close();render();}else{$('versions-error').textContent=error.message;$('versions-error').hidden=false;$('restore-version').disabled=false;}}
  });
  const exportDescriptions={bundle:'Letter HTML, the reviewer simulator as simulation.html, and a build receipt. Download Markdown separately.',letter:'The standalone letter, with equations and citations.',pdf:'A PDF of the letter, with equations and citations.','reviewer-letter':'Uses the reviewer wording from each pair and omits sections marked for removal. Check before submission.','reviewer-pdf':'Uses the reviewer wording from each pair and omits sections marked for removal. Check before submission.',reviewer:'The standalone reviewer simulator as simulation.html, with direct author identifiers removed.',simulator:'The full standalone simulator as simulator.html, including public attribution.','letter-md':'Editable Markdown for the letter.','model-md':'Editable Markdown for model and assumptions.',markdown:'Both Markdown writings in one ZIP file.'};
  const htmlKind=kind=>!['letter-md','model-md','markdown'].includes(kind);
  function updateExport(){
    const kind=$('export-kind').value;$('export-description').textContent=exportDescriptions[kind];
    const pdfAvailable=!!saved?.pdf?.available;for(const pdfOption of $('export-kind').querySelectorAll('[value="pdf"],[value="reviewer-pdf"]')){pdfOption.disabled=!pdfAvailable;pdfOption.title=pdfAvailable?'Download a PDF of the letter':saved?.pdf?.reason||'Use Print / PDF to save a PDF in your browser.';}
    const blocked=!ready||dirty()||!!flight||conflict||(['pdf','reviewer-pdf'].includes(kind)&&!pdfAvailable)||(htmlKind(kind)&&(!saved.preview||saved.preview.stale||saved.preview.error));
    $('download-export').disabled=blocked;
    if(ready&&htmlKind(kind)&&(saved.preview?.stale||saved.preview?.error)){$('export-error').textContent='Correct the writing errors before exporting this format. Markdown remains available.';$('export-error').hidden=false;}
    else if(!$('export-dialog').open)$('export-error').hidden=true;
  }
  $('print').addEventListener('click',()=>{
    if(!ready||dirty()||flight||saved.preview?.error||saved.preview?.stale)return;
    window.open(`/preview/letter?revision=${encodeURIComponent(saved.preview.revision)}&audience=${anonymousOn?'review':'public'}&token=${encodeURIComponent(config.previewToken)}`,'_blank','noopener,noreferrer');
  });
  $('export-kind').addEventListener('change',()=>{$('export-error').hidden=true;updateExport();});
  $('export').addEventListener('click',()=>{if(dirty()||flight)return;$('export-error').hidden=true;updateExport();showDialog('export-dialog');});
  $('download-export').addEventListener('click',async()=>{
    if(dirty()||flight)return;
    const kind=$('export-kind').value,revision=saved.revision;$('download-export').disabled=true;
    try{const response=await api(`/api/export?kind=${encodeURIComponent(kind)}&revision=${encodeURIComponent(revision)}`);const disposition=response.headers.get('Content-Disposition')||'';const name=disposition.match(/filename="([^"]+)"/)?.[1]||({bundle:'publication.zip',letter:'letter.html',pdf:'letter.pdf','reviewer-letter':'letter-review.html','reviewer-pdf':'letter-review.pdf',reviewer:'simulation.html',simulator:'simulator.html','letter-md':'letter.md','model-md':'model.md',markdown:'writings.zip'}[kind]);download(name,await response.blob());lastExport={revision,kind};try{localStorage.setItem(exportKey(),JSON.stringify(lastExport));}catch{}$('export-dialog').close();render();}catch(error){$('export-error').textContent=kind==='reviewer-pdf'&&error.status===503?'Reviewer PDF could not be created. Download Reviewer letter (.html) and print that copy.':error.message;$('export-error').hidden=false;updateExport();}
  });
  (async()=>{
    try{
      saved=await json('/api/state');Object.assign(docs,saved.documents);await mountWriting();syncInputs();ready=true;
      try{
        const candidates=[];
        for(const key of Object.keys(localStorage)){
          if(key!==draftPrefix()&&!key.startsWith(draftPrefix()+':'))continue;
          let draft;try{draft=JSON.parse(localStorage.getItem(key)||'null');}catch{continue;}
          if(draft&&Number.isSafeInteger(draft.baseRevision)&&draft.documents&&typeof draft.documents.letter==='string'&&typeof draft.documents.model==='string'){
            if(same(draft.documents,saved.documents))localStorage.removeItem(key);else candidates.push({...draft,key});
          }
        }
        recovery=candidates.find(draft=>draft.key===draftKey())||candidates.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0))[0]||null;
        lastExport=JSON.parse(localStorage.getItem(exportKey())||'null');if(lastExport&&!Number.isSafeInteger(lastExport.revision))lastExport=null;
      }catch{message('Browser recovery is unavailable. Use Save before closing.','warning');}
      countWords();render();
    }catch(error){message(`${error.message} Reload this page to try again.`);$('save-state').textContent='Could not open writings';$('save-state').dataset.state='error';}
  })();
})();
