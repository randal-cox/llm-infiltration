import test from 'node:test';
import assert from 'node:assert/strict';
import {audienceBlocks,selectAudience} from '../src/audience-text.mjs';

test('audience selection keeps one quoted Markdown variant with Unicode, escapes and delimiters',()=>{
  const publicText='Our [study](https://example.org/a?q=1) says "yes" | Δ {x}.\n\nNext paragraph.',reviewText='The study says "yes".';
  const source='Before {anonymous public:'+JSON.stringify(publicText)+' | review:'+JSON.stringify(reviewText)+'} after.';
  assert.equal(selectAudience(source,'public'),'Before '+publicText+' after.');assert.equal(selectAudience(source,'review'),'Before '+reviewText+' after.');
  assert.equal(selectAudience('{anonymous\n review:"The"\n| public:"Our"\n} results.'),'Our results.');
  assert.equal(selectAudience('No audience fields here.'),'No audience fields here.');
});

test('literal code examples and escaped blocks survive audience selection',()=>{
  const block='{anonymous public:"Our" | review:"The"}';
  for(const source of ['```md\n'+block+'\n```','~~~\n'+block+'\n~~~','````md\n```\n'+block+'\n````','```\n'+block,'`'+block+'`','\\'+block])assert.equal(selectAudience(source,'review'),source);
  assert.equal(selectAudience('```\n'+block+'\n```\n'+block,'review'),'```\n'+block+'\n```\nThe');
});

test('audience syntax fails closed for incomplete, duplicate, unknown or nested variants',()=>{
  for(const source of ['{anonymous}','{anonymous public:"a"}','{anonymous public:"a" | public:"b"}','{anonymous public:"a" | reviewer:"b"}','{anonymous public:a | review:"b"}','{anonymous public:"a" review:"b"}','{anonymous public:"a" | review:"b"','{anonymous public:"a\nb" | review:"b"}','{anonymous public:"a" | review:"b" | other:"c"}','{anonymous public:"{anonymous public:\\"a\\" | review:\\"b\\"}" | review:"b"}'])assert.throws(()=>selectAudience(source),/Audience wording/);
  assert.throws(()=>selectAudience('text','unknown'),/public or review/);assert.throws(()=>selectAudience(null),/must be text/);
});

test('backticks inside either quoted variant cannot hide a later audience directive',()=>{
  const block=(publicText,reviewText)=>'{anonymous public:'+JSON.stringify(publicText)+' | review:'+JSON.stringify(reviewText)+'}';
  for(const ticks of ['`','``','```','````']){
    const review=selectAudience(block('a '+ticks,'b')+' '+block('IDENTITY '+ticks,''),'review');
    assert.equal(review,'b ');assert.ok(!/IDENTITY|\{anonymous/.test(review));
    const publicText=selectAudience(block('a','b '+ticks)+' '+block('','REVIEW_ONLY '+ticks),'public');
    assert.equal(publicText,'a ');assert.ok(!/REVIEW_ONLY|\{anonymous/.test(publicText));
  }
});

test('outer code uses matching backtick runs and keeps fenced examples literal to their boundary',()=>{
  const block='{anonymous public:"VISIBLE" | review:"SELECTED"}';
  for(const ticks of ['`','``','```','````'])assert.equal(selectAudience('prefix '+ticks+block+ticks+' '+block,'review'),'prefix '+ticks+block+ticks+' SELECTED');
  assert.equal(selectAudience('prefix ``one ` '+block+' ` two`` '+block,'review'),'prefix ``one ` '+block+' ` two`` SELECTED');
  assert.equal(selectAudience('prefix ` unmatched '+block,'review'),'prefix ` unmatched SELECTED');
  for(const [opening,closing] of [['```md','```'],['~~~~','~~~~~'],['   ````','   `````']])assert.equal(selectAudience(opening+'\n'+block+'\n'+closing+'\n'+block,'review'),opening+'\n'+block+'\n'+closing+'\nSELECTED');
  assert.equal(selectAudience('~~~\n'+block+'\n```\n'+block,'review'),'~~~\n'+block+'\n```\n'+block);
  assert.equal(selectAudience('\\` '+block+' \\` '+block,'review'),'\\` SELECTED \\` SELECTED');
});

test('quoted punctuation stays opaque across a sequence of audience directives',()=>{
  const punctuation=['`','``','```','\\`','"','|','}','~~~','line\nbreak'];
  const publicValues=punctuation.map((value,index)=>'PUBLIC_'+index+' '+value),reviewValues=punctuation.toReversed().map((value,index)=>'REVIEW_'+index+' '+value);
  const source=publicValues.map((value,index)=>'{anonymous public:'+JSON.stringify(value)+' | review:'+JSON.stringify(reviewValues[index])+'}').join('\n');
  assert.equal(selectAudience(source,'public'),publicValues.join('\n'));assert.equal(selectAudience(source,'review'),reviewValues.join('\n'));
});

test('production review letter removes the held identity reproducer before Markdown rendering',async()=>{
  const {renderDocuments}=await import('../editor/renderer.mjs');
  const letter='# Letter\n\n{anonymous public:"a `" | review:"b"} {anonymous public:"IDENTITY_SENTINEL_C035 `" | review:""}';
  const rendered=await renderDocuments({letter,model:'# Public model fixture'});
  assert.ok(rendered.letterHTML.includes('IDENTITY_SENTINEL_C035'));
  assert.ok(!rendered.reviewerLetterHTML.includes('IDENTITY_SENTINEL_C035'));assert.ok(!rendered.reviewerLetterHTML.includes('{anonymous'));
  assert.match(rendered.reviewerLetterHTML,/<p>b\s*<\/p>/);
});

test('audience block ranges permit replacing one decoded field without altering its sibling',()=>{
  const publicText='PUBLIC_IDENTITY ` "quoted"\n\nBefore figure.',reviewText='REVIEW_ONLY `` \\text';
  const raw='{anonymous\n review : '+JSON.stringify(reviewText)+' | public: '+JSON.stringify(publicText)+'\n}',source='😀 Prefix\n'+raw+'\nAfter.';
  const [block]=audienceBlocks(source);assert.equal(source.slice(block.start,block.end),raw);assert.deepEqual(block.values,{review:reviewText,public:publicText});
  for(const audience of ['public','review'])assert.equal(JSON.parse(source.slice(block.fields[audience].start,block.fields[audience].end)),block.values[audience]);
  const field=block.fields.review,updated=reviewText+'\n\nUpdated figure: `x`',changed=source.slice(0,field.start)+JSON.stringify(updated)+source.slice(field.end);
  const [next]=audienceBlocks(changed);assert.equal(next.values.public,publicText);assert.equal(next.values.review,updated);
  assert.equal(source.slice(block.fields.public.start,block.fields.public.end),changed.slice(next.fields.public.start,next.fields.public.end));
  assert.equal(selectAudience(changed,'public'),'😀 Prefix\n'+publicText+'\nAfter.');
  assert.deepEqual(audienceBlocks('```md\n'+raw+'\n```'),[]);assert.deepEqual(audienceBlocks('`'+raw.replaceAll('\n',' ')+'`'),[]);
});

test('quoted fields of other supported tags cannot hide a later audience directive',()=>{
  const alternative='{anonymous public:"IDENTITY `" | review:""}';
  for(const tag of ['{figure data:image/png;base64,aGVsbG8= | caption:"a `"}','{cite doi:10.1111/j.1467-9280.1992.tb00038.x | cue:"a `"}','{ref eq:fixture | cue:"a `"}']){
    assert.equal(selectAudience(tag+' '+alternative,'review'),tag+' ');assert.equal(audienceBlocks(tag+' '+alternative).length,1);
  }
  const caption='{figure data:image/png;base64,aGVsbG8= | caption:"brace } and \\"quoted\\" `"}';
  assert.equal(selectAudience(caption+' '+alternative,'review'),caption+' ');
});

test('production reviewer letter omits identities after Figure captions and citation cues',async()=>{
  const {renderDocuments}=await import('../editor/renderer.mjs');
  for(const tag of ['{figure data:image/png;base64,aGVsbG8= | caption:"a `"}','{cite doi:10.1111/j.1467-9280.1992.tb00038.x | cue:"a `"}']){
    const letter='# Letter\n\n'+tag+' {anonymous public:"CROSS_TAG_IDENTITY `" | review:""}';
    const output=await renderDocuments({letter,model:'# Public model fixture'});
    assert.ok(output.letterHTML.includes('CROSS_TAG_IDENTITY'));assert.ok(!output.reviewerLetterHTML.includes('CROSS_TAG_IDENTITY'));assert.ok(!output.reviewerLetterHTML.includes('{anonymous'));
  }
});

test('valid equations and comments are opaque, and embedded active audience blocks fail closed',()=>{
  const alternative='{anonymous public:"IDENTITY `" | review:""}';
  for(const before of ['$\\text{a `}$','$$\\text{a `}$$ {#eq:fixture}','<!-- a ` -->'])assert.equal(selectAudience(before+' '+alternative,'review'),before+' ');
  for(const source of ['$x '+alternative+' y$','$$x '+alternative+' y$$','<!-- '+alternative+' -->','<!-- '+alternative,'$x {anonymous public:"$IDENTITY" | review:""}','{figure data:image/png;base64,aGVsbG8= | caption:'+JSON.stringify(alternative)+'}','{cite doi:10.1111/j.1467-9280.1992.tb00038.x | cue:'+JSON.stringify(alternative)+'}','{ref '+alternative+'}'])assert.throws(()=>selectAudience(source,'review'),/Move audience wording outside/);
  const quoteFigure=value=>'"'+value.replace(/["\\{}]/g,character=>'\\'+character)+'"';
  const literal='{figure data:image/png;base64,aGVsbG8= | caption:'+quoteFigure('{anonymous public:"LITERAL" | review:""}')+'}';
  assert.equal(selectAudience(literal+' '+alternative,'review'),literal+' ');assert.equal(audienceBlocks(literal+' '+alternative).length,1);
  for(const source of ['{figure image | caption:"a `"','{cite doi:fixture | cue:"a `"','{ref eq:fixture']){assert.throws(()=>selectAudience(source,'review'),/Close the/);assert.throws(()=>selectAudience(source+' '+alternative,'review'),/Close the|Move audience wording outside/);}
});

test('whole Figures remain selectable, and review rendering excludes identities after TeX and legacy omissions',async()=>{
  const {renderDocuments}=await import('../editor/renderer.mjs');
  const figure=caption=>'{figure data:image/png;base64,aGVsbG8= | caption:'+JSON.stringify(caption)+'}';
  const alternative='{anonymous public:'+JSON.stringify(figure('PUBLIC_FIGURE'))+' | review:'+JSON.stringify(figure('REVIEW_FIGURE'))+'}';
  assert.equal(selectAudience(alternative,'review'),figure('REVIEW_FIGURE'));
  const source='# Letter\n\n'+alternative+'\n\n$\\text{a `}$ {anonymous public:"MATH_IDENTITY `" | review:""}\n\n<!-- reviewer:omit:start -->legacy `<!-- reviewer:omit:end --> {anonymous public:"LEGACY_IDENTITY `" | review:""}';
  const output=await renderDocuments({letter:source,model:'# Public model fixture'});
  for(const marker of ['PUBLIC_FIGURE','MATH_IDENTITY','LEGACY_IDENTITY'])assert.ok(!output.reviewerLetterHTML.includes(marker));
  assert.ok(output.reviewerLetterHTML.includes('REVIEW_FIGURE'));assert.ok(!output.reviewerLetterHTML.includes('{anonymous'));
});
