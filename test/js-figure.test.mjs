import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateSync} from 'node:zlib';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {DEFAULTS,mixture,simulatePoint} from '../src/model.mjs';
import {FIGURE_DEFAULTS,FIGURE_LIMITS,validateFigureSpec,parseFigureBlocks,serializeFigureBlock,figureData} from '../src/js-figure.mjs';
import {figureSVG} from '../src/figure-export.js';

const small={...DEFAULTS,N:4,reps:100,seed:17};
const close=(a,b,tolerance=1e-11)=>assert.ok(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);
// A synthetic, structurally valid 1×1 transparent PNG; optional text exercises
// image-source limits without reading any manuscript asset or outside file.
function pngSource(comment=''){
  const chunk=(name,data)=>{
    const type=Buffer.from(name),joined=Buffer.concat([type,data]);let crc=0xffffffff;
    for(const byte of joined){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
    const length=Buffer.alloc(4),checksum=Buffer.alloc(4);length.writeUInt32BE(data.length);checksum.writeUInt32BE((crc^0xffffffff)>>>0);
    return Buffer.concat([length,joined,checksum]);
  };
  const header=Buffer.alloc(13);header.writeUInt32BE(1,0);header.writeUInt32BE(1,4);header[8]=8;header[9]=6;
  return 'data:image/png;base64,'+Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),
    ...(comment?[chunk('tEXt',Buffer.from('Comment\0'+comment))]:[]),
    chunk('IDAT',deflateSync(Buffer.from([0,0,0,0,0]))),chunk('IEND',Buffer.alloc(0))
  ]).toString('base64');
}

test('registered figures preserve requested scientific precision and copy parameter snapshots',()=>{
  const input={id:'fine-parameters',settings:{b0:.60123,f:.13123,N:5,share:.25,reps:100,seed:0}};
  const before=structuredClone(input),spec=validateFigureSpec(input);
  assert.deepEqual(input,before);assert.equal(spec.renderer,'contamination');
  assert.equal(spec.settings.b0,.60123);assert.equal(spec.settings.f,.13123);
  assert.equal(spec.settings.N,5);assert.equal(spec.settings.share,.25);assert.equal(spec.settings.seed,0);
  assert.equal(spec.settings.e1,DEFAULTS.e1);
  input.settings.b0=.9;assert.equal(spec.settings.b0,.60123);
  assert.deepEqual(validateFigureSpec(),FIGURE_DEFAULTS);
});

test('figure validation rejects unregistered programs, malformed identifiers and invalid settings',()=>{
  for(const bad of [null,[],{renderer:'arbitrary-code'},{chart:'constructor'},{id:'Uppercase'},
    {id:'a'.repeat(65)},{id:'../figure'},{caption:1},{caption:'a'.repeat(2001)},
    {extra:1},{settings:null},{settings:[]},{settings:{unknown:1}},
    {settings:{b0:'0.6'}},{settings:{b0:NaN}},{settings:{b0:Infinity}},
    {settings:{N:3}},{settings:{share:0}},{settings:{seed:1.5}},{settings:{alpha:.02}}]){
    assert.throws(()=>validateFigureSpec(bad));
  }
  assert.equal(validateFigureSpec({id:'a'.repeat(64),caption:'a'.repeat(2000)}).caption.length,2000);
  assert.equal(validateFigureSpec({settings:{N:2000,reps:980}}).settings.reps,980);
  assert.throws(()=>validateFigureSpec({settings:{N:2000,reps:981}}),/run limit/);
  assert.equal(FIGURE_LIMITS.levels,51);assert.equal(FIGURE_LIMITS.records,100000000);
});

test('shared Figure source round-trips scientific parameters, provenance and presentation metadata',()=>{
  const input=validateFigureSpec({label:'fig:buss-illustration',chart:'pvalue',settings:small,
    alt:'A two-group probability plot.',credit:'Synthetic test fixture',licence:'CC0',source:'https://example.invalid/source',align:'right',width:'half',wrap:true,
    caption:'A | B {literal braces}; "quoted" text; Δ and 🧪; <script>literal text</script>.'});
  const block=serializeFigureBlock(input),source='Δ prefix 🧪\n\n'+block+'\n\nSuffix';
  const [parsed]=parseFigureBlocks(source);
  assert.equal(source.slice(parsed.start,parsed.end),parsed.raw);
  assert.equal(parsed.raw,block);assert.deepEqual(parsed.spec,input);
  assert.ok(block.startsWith('{figure js:contamination | '));assert.ok(!block.includes('\n'));
  for(const key of Object.keys(DEFAULTS))assert.match(block,new RegExp('\\b'+key+':'));
});

test('Figure serialization omits only empty optional text and keeps every saved numeric setting',()=>{
  const spec=validateFigureSpec({label:'fig:compact',caption:'',credit:'',licence:'',source:'',settings:{...small,b0:.601234567,f:0,seed:0}});
  const block=serializeFigureBlock(spec);
  for(const name of ['caption','credit','licence','source'])assert.ok(!block.includes(name+':'));
  assert.ok(block.includes('alt:'));assert.ok(block.includes('f:0'));assert.ok(block.includes('seed:0'));
  for(const name of Object.keys(DEFAULTS))assert.match(block,new RegExp('\\b'+name+':'));
  assert.deepEqual(parseFigureBlocks(block)[0].spec,spec);
  const whitespace=serializeFigureBlock({...spec,credit:' '});assert.ok(whitespace.includes('credit:" "'));
});

test('figure parsing rejects duplicates, nested/incomplete blocks, active expressions and excessive blocks',()=>{
  for(const source of [
    '{js_figure arbitrary-program}',
    '{figure js:arbitrary-program}',
    '{figure js:contamination | b0:(1/2)}',
    '{figure js:contamination | b0:"0.5"}',
    '{figure js:contamination | b0:NaN}',
    '{figure js:contamination | b0:Infinity}',
    '{figure js:contamination | b0:1e999}',
    '{figure js:contamination | b0:0.5 | b0:0.5}',
    '{figure js:contamination | renderer:"contamination"}',
    '{figure js:contamination | chart:difference | unknown:1}',
    '{figure js:contamination | label:"unterminated}',
    '{figure js:contamination | caption:{figure js:contamination}}',
    '{figure js:contamination',
    '{figure js:contamination}\n{figure js:contamination}'
  ])assert.throws(()=>parseFigureBlocks(source),source);
  assert.throws(()=>parseFigureBlocks(Array.from({length:5},(_,i)=>serializeFigureBlock({id:'figure-'+i})).join('\n')),/at most 4/);
});

test('literal figures inside code examples and escaped markers remain inert',()=>{
  const block='{figure js:contamination}';
  assert.deepEqual(parseFigureBlocks('```text\n'+block+'\n```'),[]);
  assert.deepEqual(parseFigureBlocks('~~~text\n'+block+'\n~~~'),[]);
  assert.deepEqual(parseFigureBlocks('`'+block+'`'),[]);
  assert.deepEqual(parseFigureBlocks('\\'+block),[]);
  assert.deepEqual(parseFigureBlocks('```text\n'+block),[]);
  assert.deepEqual(parseFigureBlocks('~~~text\n'+block),[]);
  assert.deepEqual(parseFigureBlocks('```text\n{js_figure contamination}'),[]);
  const first=serializeFigureBlock({label:'fig:backtick-one',caption:'An unmatched ` in a Figure field.'});
  const second=serializeFigureBlock({label:'fig:backtick-two',caption:'A later ` cannot turn Figure metadata into outer code.'});
  assert.equal(parseFigureBlocks(first+'\n\n'+second).length,2);
});

test('ordinary and JS Figures share metadata, ordering, labels and the block budget',()=>{
  const image=validateFigureSpec({src:pngSource(),label:'fig:ordinary',alt:'A synthetic pixel.',caption:'Image caption',credit:'Fixture author',licence:'CC0',source:'Synthetic',align:'left',width:'third',wrap:true});
  assert.equal(image.renderer,'image');assert.ok(!('settings' in image));assert.ok(!('chart' in image));
  const simulated=validateFigureSpec({label:'fig:computed',settings:small});
  const source=serializeFigureBlock(image)+'\n\n'+serializeFigureBlock(simulated);
  const blocks=parseFigureBlocks(source);assert.deepEqual(blocks.map(block=>block.spec),[image,simulated]);
  assert.deepEqual(blocks.map(block=>block.spec.label),['fig:ordinary','fig:computed']);
  assert.throws(()=>figureData(image),/image/);
  assert.throws(()=>parseFigureBlocks(source+'\n'+serializeFigureBlock({src:pngSource(),label:'fig:computed'})),/unique/);
  const four=Array.from({length:4},(_,i)=>serializeFigureBlock(i%2?{label:'fig:mixed-'+i,settings:small}:{src:pngSource(),label:'fig:mixed-'+i})).join('\n');
  assert.equal(parseFigureBlocks(four).length,4);
  assert.throws(()=>parseFigureBlocks(four+'\n'+serializeFigureBlock({label:'fig:fifth'})),/at most 4/);
  for(const invalid of [{src:'https://example.invalid/image.png'},{src:'data:image/svg+xml;base64,PHN2Zz4='},{align:'bottom'},{width:'quarter'},{wrap:'yes'},{label:'fig:Uppercase'},{label:'fig:ok',id:'different'}, {credit:1},{licence:'x'.repeat(2001)}])assert.throws(()=>validateFigureSpec(invalid));
});

test('embedded images inside the advertised source limit survive serialize and parse',()=>{
  const src=pngSource('x'.repeat(18000));
  assert.ok(src.length>16000&&src.length<400000);
  const spec=validateFigureSpec({src,label:'fig:larger-image',alt:'Synthetic valid PNG with a text chunk.'});
  assert.deepEqual(parseFigureBlocks(serializeFigureBlock(spec))[0].spec,spec);
});

test('published Draft Figure parse/build preserves shared metadata and JS extension options',async()=>{
  const source=await fs.readFile(new URL('../vendor/draft-editor/src/blocks/figure.js',import.meta.url),'utf8');
  const registered=[],CMS={registerEditorComponent(component){registered.push(component);}},context={window:{CMS},CMS};
  vm.runInNewContext(source,context,{filename:'published-draft-figure.js'});
  const draft=context.window.DRAFT_FIGURE;assert.equal(registered.length,1);
  for(const src of ['js:contamination',pngSource()]){
    const original=validateFigureSpec({src,label:'fig:shared-contract',alt:'A plotted result.',caption:'Comparison A | B, with "quotes".',credit:'Fixture author',licence:'CC0',source:'https://example.invalid/record',align:'right',width:'half',wrap:true,...(src.startsWith('js:')?{chart:'negative',settings:small}:{})});
    const canonical=serializeFigureBlock(original);
    assert.ok(registered[0].pattern.test(canonical),'The published editor must recognize the shared Figure block.');
    const form=draft.parse(canonical.slice('{figure '.length,-1));
    for(const name of ['src','alt','caption','credit','licence','source','align','width','wrap'])assert.equal(form[name],original[name]);
    const rebuilt=draft.build(form);
    assert.deepEqual(parseFigureBlocks(rebuilt)[0].spec,original);
    if(original.renderer==='contamination'){
      assert.match(form.extra,/label:fig:shared-contract/);assert.match(form.extra,/chart:negative/);
      for(const name of Object.keys(DEFAULTS))assert.match(form.extra,new RegExp('\\b'+name+':'));
    }
  }
});

test('difference figures use the shared model at all 51 levels and retain valid endpoint nulls',()=>{
  const output=figureData({id:'contrast',settings:{...small,b0:.60123}});
  assert.deepEqual(output.points,[]);assert.deepEqual(output.plot.x,[0,100]);assert.equal(output.plot.data.length,51);
  for(let i=0;i<51;i++){
    const f=i/50,row=output.plot.data[i];close(row[0],f*100);
    for(const [mode,screened] of [[1,false],[2,true]]){
      const expected=mixture(output.spec.settings,f,screened).delta;
      if(expected===null)assert.equal(row[mode],null);else close(row[mode],expected*100);
    }
  }
  const empty=figureData({settings:{...small,db:0,de:1}});
  assert.ok(empty.plot.data.every(row=>row[2]===null));
  assert.ok(Number.isFinite(empty.plot.y[0])&&Number.isFinite(empty.plot.y[1]));
});

test('opposing contrasts cancel analytically and the plotted grid brackets screened cancellation',()=>{
  const p={...small},human=p.b0-p.b1,external=p.e0-p.e1;
  const c=human/(human-external),a=1-p.de,f=c*p.db/(a*(1-c)+c*p.db);
  assert.ok(c>0&&c<1);close(c,.5);close(f,.8260869565217391);
  close(mixture(p,f,true).delta,0);
  const rows=figureData({settings:p}).plot.data;
  close(rows[25][1],0);assert.ok(rows[41][2]>0&&rows[42][2]<0);
  assert.ok(rows[0][1]>0&&rows[50][1]<0);
  const negativeHuman={...p,b0:p.b1,b1:p.b0,e0:p.e1,e1:p.e0};
  close(mixture(negativeHuman,f,true).delta,0);
});

test('all three inferential figure types reproduce direct seeded model results',()=>{
  const cache=new Map(),base={id:'sampling',settings:small};
  const pv=figureData({...base,chart:'pvalue'},{cache});
  const positive=figureData({...base,chart:'positive'},{cache});
  const negative=figureData({...base,chart:'negative'},{cache});
  assert.equal(cache.size,1);
  for(let i=0;i<51;i++){
    const expected=simulatePoint(small,i/50);
    assert.deepEqual(pv.points[i],expected);
    assert.deepEqual(positive.points[i],expected);assert.deepEqual(negative.points[i],expected);
    for(const [output,key] of [[pv,'p'],[positive,'positive'],[negative,'negative']]){
      assert.deepEqual(output.plot.data[i].slice(1),expected.results.map(result=>result[key]));
    }
  }
});

test('shared figure caches reuse the sweep but do not retain reader mutations or stale parameters',()=>{
  const cache=new Map(),input={id:'first',chart:'pvalue',settings:{...small}};
  const expected=figureData(input),first=figureData(input,{cache});
  first.points[0].results[0].p[0]=123;first.spec.settings.b0=.99;
  const renamed=figureData({...input,id:'second',caption:'A new caption',chart:'positive'},{cache});
  assert.equal(cache.size,1);assert.deepEqual(renamed.points,expected.points);
  assert.equal(renamed.spec.id,'second');assert.equal(renamed.spec.caption,'A new caption');
  assert.equal(renamed.spec.settings.b0,small.b0);
  const updated={...input,settings:{...small,seed:18}};
  const changed=figureData(updated,{cache});assert.equal(cache.size,2);
  assert.deepEqual(changed.points,figureData(updated).points);assert.equal(changed.spec.settings.seed,18);
  figureData({...input,settings:{...small,seed:19}},{cache});assert.equal(cache.size,2);
  assert.deepEqual(input,{id:'first',chart:'pvalue',settings:small});
});

test('untestable samples retain null p-values and unconditional directional Monte Carlo intervals',()=>{
  const settings={...small,db:0,de:1},cache=new Map();
  const pvalue=figureData({chart:'pvalue',settings},{cache});
  assert.ok(pvalue.plot.data.every(row=>row[2].every(value=>value===null)));
  assert.ok(pvalue.points.every(point=>point.results[1].untestable===1));
  for(const chart of ['positive','negative']){
    const output=figureData({chart,settings},{cache});
    for(const row of output.plot.data){
      assert.equal(row[2][0],0);assert.equal(row[2][1],0);
      assert.ok(row[2][2]>0&&row[2][2]<1,'No observed rejections must retain Monte Carlo uncertainty.');
    }
  }
});

test('raw tail p-values remain available below the logarithmic drawing floor',()=>{
  const settings={...DEFAULTS,b0:1,b1:0,e0:1,e1:0,db:1,de:0,reps:100};
  const output=figureData({chart:'pvalue',settings});
  for(const point of output.points)for(const result of point.results){
    assert.ok(result.p.every(p=>p>0&&p<1e-12));
  }
  for(let i=0;i<output.plot.data.length;i++)for(let mode=0;mode<2;mode++){
    assert.ok(output.plot.data[i][mode+1].every(p=>p>0&&p<1e-12),'Plot data must retain tail probabilities below the drawing floor.');
    assert.deepEqual(output.plot.data[i][mode+1],output.points[i].results[mode].p);
  }
  assert.ok(output.plot.y[0]>0&&Number.isFinite(output.plot.y[1]));
  const before=structuredClone(output),svg=figureSVG({settings:output.spec.settings,plots:[output.plot],idPrefix:'tail-probabilities'});
  assert.deepEqual(output,before,'Drawing must not replace the recorded p-values with floor values.');
  const curves=Array.from(svg.matchAll(/<path d="([^"]+)"[^>]*stroke="#(?:1766a3|a83c4f)"/g));
  assert.equal(curves.length,2);
  for(const curve of curves){
    const numbers=curve[1].match(/-?\d+(?:\.\d+)?/g).map(Number);
    for(let i=0;i<numbers.length;i+=2){
      assert.ok(numbers[i]>=0&&numbers[i]<=760);assert.ok(numbers[i+1]>=0&&numbers[i+1]<=380);
    }
  }
  assert.ok(!/NaN|Infinity/.test(svg));
  assert.match(svg,/>≤1e-12<\/text>/);
  const displayed=JSON.parse(svg.match(/<metadata>([\s\S]*?)<\/metadata>/)[1].replaceAll('&quot;','\"'));
  assert.equal(displayed.ranges[0].y[0],1e-12);assert.ok(displayed.ranges[0].y[1]>=1e-11);
});

test('single-panel SVGs preserve settings and unique accessible/clip references when combined',()=>{
  const output=figureData({label:'fig:single-panel',settings:small});
  const make=idPrefix=>figureSVG({settings:output.spec.settings,plots:[output.plot],idPrefix});
  const first=make('panel-one'),second=make('panel-two'),combined=first+second;
  assert.match(first,/width="760" height="380"/);
  assert.ok(!first.includes('Settings:'));
  assert.ok(!first.includes('Contamination sensitivity explorer'));
  const ids=Array.from(combined.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const match of combined.matchAll(/aria-labelledby="([^"]+)"/g))for(const id of match[1].split(/\s+/))assert.ok(ids.includes(id));
  for(const match of combined.matchAll(/clip-path="url\(#([^)]+)\)"/g))assert.ok(ids.includes(match[1]));
  const metadata=first.match(/<metadata>([\s\S]*?)<\/metadata>/)[1].replaceAll('&quot;','"').replaceAll('&apos;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
  const parsed=JSON.parse(metadata);assert.deepEqual(parsed.settings,small);assert.equal(parsed.settings.seed,17);
  assert.deepEqual(parsed.ranges,[{type:'difference',x:output.plot.x,y:output.plot.y}]);
  const escaped=figureSVG({settings:small,plots:[{...output.plot,title:'A & B <script>literal text</script>'}],idPrefix:'safe-panel'});
  assert.ok(!escaped.includes('<script>'));assert.ok(escaped.includes('&lt;script&gt;'));
});
