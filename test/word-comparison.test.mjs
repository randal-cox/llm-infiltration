import test from 'node:test';
import assert from 'node:assert/strict';
import { compareUnchangedWords, WORD_COMPARISON_LIMITS } from '../editor/word-comparison.mjs';

const textRanges = (text, result) => result.ranges.map(({ start, end }) => text.slice(start, end));
const rangeOf = (text, passage, start = 0) => {
  const index = text.indexOf(passage, start);
  assert.ok(index >= 0, `Missing synthetic passage: ${passage}`);
  return { start: index, end: index + passage.length };
};
const covers = (result, start, end) => result.ranges.some(range => range.start < end && range.end > start);

function validRanges(text, result) {
  let lastEnd = 0;
  for (const { start, end } of result.ranges) {
    assert.ok(Number.isInteger(start) && Number.isInteger(end));
    assert.ok(start >= lastEnd && end > start && end <= text.length);
    // No range may begin/end between a surrogate pair.
    assert.ok(!(start > 0 && /[\uD800-\uDBFF]/u.test(text[start - 1]) && /[\uDC00-\uDFFF]/u.test(text[start])));
    assert.ok(!(end < text.length && /[\uD800-\uDBFF]/u.test(text[end - 1]) && /[\uDC00-\uDFFF]/u.test(text[end])));
    lastEnd = end;
  }
}

test('identical prose returns current UTF-16 word ranges and explicit comparison scope', () => {
  const text = '“Alpha beta, gamma delta.”';
  const result = compareUnchangedWords(text, text);
  assert.deepEqual(result.ranges, [rangeOf(text, 'Alpha beta, gamma delta')]);
  assert.equal(result.matchedWords, 4);
  assert.equal(result.matchedRuns, 1);
  assert.equal(result.minimumWords, 3);
  assert.equal(result.scope, 'exact-word-runs');
  assert.equal(result.limited, false);
  assert.equal(result.reason, null);
  assert.deepEqual(result.compared, { beforeWords: 4, currentWords: 4 });
  assert.deepEqual(result.limits, WORD_COMPARISON_LIMITS);
  validRanges(text, result);
});

test('empty text, symbols, and fewer than three unchanged words do not qualify', () => {
  for (const [before, current] of [['', ''], ['', 'alpha beta gamma'], ['alpha beta gamma', ''], ['🙂 = ∑', '🙂 = ∑'], ['alpha beta', 'alpha beta'], ['the cat ran', 'the dog ran']]) {
    const result = compareUnchangedWords(before, current);
    assert.deepEqual(result.ranges, []);
    assert.equal(result.matchedWords, 0);
    assert.equal(result.limited, false);
  }
});

test('insertions, deletions, and replacements preserve only qualified ordered runs', () => {
  const before = 'Start alpha beta gamma delta epsilon zeta final.';
  const inserted = 'Start alpha beta changed gamma delta epsilon zeta final.';
  assert.deepEqual(compareUnchangedWords(before, inserted).ranges, [rangeOf(inserted, 'Start alpha beta'), rangeOf(inserted, 'gamma delta epsilon zeta final')]);
  const deleted = 'Start alpha beta epsilon zeta final.';
  assert.deepEqual(compareUnchangedWords(before, deleted).ranges, [rangeOf(deleted, 'Start alpha beta'), rangeOf(deleted, 'epsilon zeta final')]);
  const replaced = 'Start alpha beta changed delta epsilon zeta final.';
  const result = compareUnchangedWords(before, replaced);
  assert.deepEqual(result.ranges, [rangeOf(replaced, 'Start alpha beta'), rangeOf(replaced, 'delta epsilon zeta final')]);
  const changed = rangeOf(replaced, 'changed');
  assert.equal(covers(result, changed.start, changed.end), false, 'A replacement must not be marked unchanged.');
});

test('interior alignment finds unchanged runs when neither end matches', () => {
  const before = 'old opening alpha beta gamma delta old ending';
  const current = 'new lead alpha beta gamma delta new close';
  const result = compareUnchangedWords(before, current);
  assert.deepEqual(result.ranges, [rangeOf(current, 'alpha beta gamma delta')]);
  assert.equal(result.limited, false);
});

test('word comparison is case-sensitive and NFC-normalized, with whitespace ignored', () => {
  const before = 'Café αβ γδ final';
  const current = 'Cafe\u0301\t αβ\n\n γδ    final';
  const normalized = compareUnchangedWords(before, current);
  assert.deepEqual(normalized.ranges, [rangeOf(current, current)]);
  assert.equal(normalized.matchedWords, 4);
  const caseChanged = 'café αβ γδ final';
  assert.deepEqual(compareUnchangedWords(before, caseChanged).ranges, [rangeOf(caseChanged, 'αβ γδ final')]);
});

test('punctuation and emoji changes split ranges without marking the changed gap', () => {
  const before = 'Alpha, beta 🧪 gamma delta';
  const current = 'Alpha; beta 🧫 gamma delta';
  const result = compareUnchangedWords(before, current);
  assert.deepEqual(result.ranges, [rangeOf(current, 'Alpha'), rangeOf(current, 'beta'), rangeOf(current, 'gamma delta')]);
  assert.equal(result.matchedWords, 4);
  assert.equal(result.matchedRuns, 1);
  for (const changedGap of [';', '🧫']) {
    const gap = rangeOf(current, changedGap);
    assert.equal(covers(result, gap.start, gap.end), false);
  }
  validRanges(current, result);
});

test('astral letters and preceding emoji retain valid UTF-16 offsets', () => {
  const current = '🙂 𐐀lpha βήτα gamma delta!';
  const result = compareUnchangedWords('𐐀lpha βήτα gamma delta!', current);
  assert.deepEqual(result.ranges, [rangeOf(current, '𐐀lpha βήτα gamma delta')]);
  assert.equal(result.ranges[0].start, 3);
  validRanges(current, result);
});

test('decimals, signed numbers, exponents, and internally hyphenated words are atomic', () => {
  const before = 'alpha beta gamma 12.5 delta epsilon zeta −4 eta theta iota 1.5e−3 kappa lambda omega co-operate last three words';
  const current = 'alpha beta gamma 13.5 delta epsilon zeta +4 eta theta iota 1.5e−4 kappa lambda omega co-operates last three words';
  const result = compareUnchangedWords(before, current);
  assert.deepEqual(textRanges(current, result), ['alpha beta gamma', 'delta epsilon zeta', 'eta theta iota', 'kappa lambda omega', 'last three words']);
  for (const changed of ['13.5', '+4', '1.5e−4', 'co-operates']) {
    const range = rangeOf(current, changed);
    assert.equal(covers(result, range.start, range.end), false, `Changed word ${changed} must not be retained in part.`);
  }
});

test('unchanged paragraphs can move independently of their document order', () => {
  const a = 'Alpha beta gamma delta.';
  const b = 'Epsilon zeta eta theta.';
  const c = 'Iota kappa lambda omega.';
  const before = `${a}\n\n${b}\n\n${c}`;
  const current = `${c}\n\n${a}\n\n${b}`;
  const result = compareUnchangedWords(before, current);
  assert.equal(result.matchedWords, 12);
  assert.deepEqual(textRanges(current, result), ['Iota kappa lambda omega', 'Alpha beta gamma delta.\n\nEpsilon zeta eta theta']);
  validRanges(current, result);
});

test('moved paragraphs can change punctuation without retaining changed punctuation', () => {
  const before = 'Alpha beta gamma delta.\n\nEpsilon zeta eta theta.';
  const current = 'Epsilon; zeta eta theta.\n\nAlpha beta gamma delta!';
  assert.deepEqual(textRanges(current, compareUnchangedWords(before, current)), ['Epsilon', 'zeta eta theta', 'Alpha beta gamma delta']);
});

test('duplicate paragraphs and repeated wording consume baseline occurrences once', () => {
  const paragraph = 'Alpha beta gamma delta.';
  const current = `${paragraph}\n\n${paragraph}`;
  const result = compareUnchangedWords(paragraph, current);
  assert.deepEqual(result.ranges, [rangeOf(current, 'Alpha beta gamma delta')]);
  assert.equal(result.matchedWords, 4);
  const repeated = 'red green blue red green blue red green blue';
  const repeatResult = compareUnchangedWords('red green blue red green blue', repeated);
  assert.deepEqual(textRanges(repeated, repeatResult), ['red green blue red green blue']);
  assert.equal(repeatResult.matchedWords, 6);
});

test('minimum run threshold can be raised without accepting shorter runs', () => {
  const current = 'alpha beta gamma new delta epsilon zeta final';
  const result = compareUnchangedWords('alpha beta gamma old delta epsilon zeta final', current, { minimumWords: 4 });
  assert.deepEqual(textRanges(current, result), ['delta epsilon zeta final']);
  assert.equal(result.minimumWords, 4);
});

test('long scientific paragraphs retain runs around a local edit within bounded work', () => {
  const words = Array.from({ length: 60_000 }, (_, index) => `w${index}`);
  const before = words.join(' ');
  words[30_000] = 'replacement';
  const current = words.join(' ');
  assert.ok(before.length < WORD_COMPARISON_LIMITS.maxCharacters);
  const result = compareUnchangedWords(before, current);
  assert.equal(result.limited, false);
  assert.equal(result.matchedWords, 59_999);
  assert.equal(result.ranges.length, 2);
  const changed = rangeOf(current, 'replacement');
  assert.equal(covers(result, changed.start, changed.end), false);
  assert.ok(result.work <= WORD_COMPARISON_LIMITS.maxWork);
  validRanges(current, result);
});

test('work exhaustion is explicit and yields only confirmed partial matches', () => {
  const before = 'alpha beta gamma old one two three four five six';
  const current = 'alpha beta gamma new seven eight nine ten eleven twelve';
  const result = compareUnchangedWords(before, current, { maxWork: 8 });
  assert.equal(result.limited, true);
  assert.equal(result.reason, 'work-limit');
  assert.equal(result.work, 8);
  assert.deepEqual(result.ranges, [rangeOf(current, 'alpha beta gamma')]);
  assert.equal(result.limits.maxWork, 8);
});

test('character and word bounds are explicit rather than reporting no changes', () => {
  const exactlyAtCharacterLimit = `one two three ${'x'.repeat(WORD_COMPARISON_LIMITS.maxCharacters - 14)}`;
  assert.equal(exactlyAtCharacterLimit.length, WORD_COMPARISON_LIMITS.maxCharacters);
  const boundaryResult = compareUnchangedWords(exactlyAtCharacterLimit, exactlyAtCharacterLimit);
  assert.equal(boundaryResult.limited, false);
  assert.equal(boundaryResult.matchedWords, 4);
  const wordBoundary = compareUnchangedWords('a '.repeat(WORD_COMPARISON_LIMITS.maxWords), '');
  assert.equal(wordBoundary.limited, false);
  assert.equal(wordBoundary.compared.beforeWords, WORD_COMPARISON_LIMITS.maxWords);
  const tooLong = 'x'.repeat(WORD_COMPARISON_LIMITS.maxCharacters + 1);
  const characterResult = compareUnchangedWords(tooLong, 'one two three');
  assert.equal(characterResult.limited, true);
  assert.equal(characterResult.reason, 'character-limit');
  assert.deepEqual(characterResult.compared, { beforeWords: null, currentWords: null });
  assert.deepEqual(characterResult.ranges, []);
  const tooManyWords = 'a '.repeat(WORD_COMPARISON_LIMITS.maxWords + 1);
  const wordResult = compareUnchangedWords('one two three', tooManyWords);
  assert.equal(wordResult.limited, true);
  assert.equal(wordResult.reason, 'word-limit');
  assert.deepEqual(wordResult.compared, { beforeWords: 3, currentWords: null });
  assert.deepEqual(wordResult.ranges, []);
});

test('worst-case unrelated prose stops at the default alignment budget', () => {
  const result = compareUnchangedWords('a '.repeat(100_000), 'b '.repeat(100_000));
  assert.equal(result.limited, true);
  assert.equal(result.reason, 'work-limit');
  assert.equal(result.work, WORD_COMPARISON_LIMITS.maxWork);
  assert.deepEqual(result.ranges, []);
});

test('invalid options cannot disable fixed resource limits or the three-word minimum', () => {
  assert.throws(() => compareUnchangedWords(null, ''), TypeError);
  assert.throws(() => compareUnchangedWords('', []), TypeError);
  for (const minimumWords of [0, 1, 2, 3.5, NaN, Infinity]) assert.throws(() => compareUnchangedWords('', '', { minimumWords }), RangeError);
  for (const maxWork of [0, -1, 3.5, NaN, Infinity, WORD_COMPARISON_LIMITS.maxWork + 1]) assert.throws(() => compareUnchangedWords('', '', { maxWork }), RangeError);
});

test('result serializes only ranges and metadata, without source prose', () => {
  const result = compareUnchangedWords('confidential synthetic unique baseline words', 'visible current prose only');
  const json = JSON.stringify(result);
  assert.equal(json.includes('confidential'), false);
  assert.equal(json.includes('visible'), false);
});

test('deterministic repeated-word stress preserves ordering and occurrence counts', () => {
  let state = 19;
  const next = maximum => {
    state = (state * 48271) % 2147483647;
    return state % maximum;
  };
  const vocabulary = ['alpha', 'beta', 'gamma', 'delta', 'epsilon'];
  for (let trial = 0; trial < 100; trial++) {
    const beforeWords = Array.from({ length: 10 + next(30) }, () => vocabulary[next(vocabulary.length)]);
    const currentWords = [...beforeWords];
    currentWords.splice(next(currentWords.length), next(5), ...Array.from({ length: next(5) }, () => vocabulary[next(vocabulary.length)]));
    const before = beforeWords.join(' ');
    const current = currentWords.join(' ');
    const result = compareUnchangedWords(before, current);
    assert.deepEqual(result, compareUnchangedWords(before, current));
    validRanges(current, result);
    assert.ok(result.matchedWords <= Math.min(beforeWords.length, currentWords.length));
    for (const passage of textRanges(current, result)) {
      assert.ok(passage.split(' ').length >= 3);
      assert.ok(before.includes(passage), `A marked run must occur in the original: ${passage}`);
    }
  }
});
