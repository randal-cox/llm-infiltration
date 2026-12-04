import {collectProseDOM} from './preview-prose.mjs';

// This function is embedded only in the server's transient preview response.
// The saved, exported, and printed standalone documents contain no highlights.
function previewRuntime(documentId, collectProseDOM) {
  for (const link of document.querySelectorAll('a[href]')) {
    let path;
    try { path = new URL(link.getAttribute('href'), location.href).pathname; } catch { continue; }
    if (!/(?:^|\/)(?:letter|simulator|simulator-review|simulation)\.html$/iu.test(path)) continue;
    if (link.closest('.letter-nav')) link.remove();
    else link.replaceWith(document.createTextNode(link.textContent || ''));
  }
  if (window === parent) return;
  for (const navigation of document.querySelectorAll('.letter-nav')) navigation.remove();
  const maximum = 500_000;
  let nonce = null, pendingScroll = false, scrollIntentUntil = 0;
  const send = (type, values = {}) => {
    if (nonce) parent.postMessage({ type, document: documentId, nonce, ...values }, '*');
  };
  const clearHighlights = () => {
    const parents = new Set();
    for (const mark of document.querySelectorAll('mark.original-wording[data-writing-desk-original]')) {
      parents.add(mark.parentNode);
      mark.replaceWith(...mark.childNodes);
    }
    for (const element of parents) element.normalize();
  };
  const splitSurrogate = (text, index) => index > 0 && index < text.length && /[\ud800-\udbff]/u.test(text[index - 1]) && /[\udc00-\udfff]/u.test(text[index]);
  const original = data => {
    clearHighlights();
    const status = (ok, error, count = 0) => send('writing-desk-preview-original-status', { ok, count, ...(error ? { error } : {}) });
    if (data.enabled === false) { status(true); return; }
    if (data.enabled !== true || typeof data.currentText !== 'string' || data.currentText.length > maximum || !Array.isArray(data.ranges) || data.ranges.length > 100_000) { status(false, 'Invalid highlight request.'); return; }
    const prose = collectProseDOM(document);
    if (data.currentText !== prose.text) { status(false, 'Preview wording changed. Refresh the preview.'); return; }
    let previous = 0;
    for (const range of data.ranges) {
      if (!range || !Number.isSafeInteger(range.start) || !Number.isSafeInteger(range.end) || range.start < previous || range.end <= range.start || range.end > prose.text.length || splitSurrogate(prose.text, range.start) || splitSurrogate(prose.text, range.end)) { status(false, 'Invalid highlight ranges.'); return; }
      previous = range.end;
    }
    let rangeIndex = 0, count = 0;
    for (const piece of prose.nodes) {
      while (rangeIndex < data.ranges.length && data.ranges[rangeIndex].end <= piece.start) rangeIndex++;
      if (rangeIndex === data.ranges.length) break;
      const text = piece.node.nodeValue;
      const fragment = document.createDocumentFragment();
      let index = rangeIndex, cursor = 0, changed = false;
      while (index < data.ranges.length && data.ranges[index].start < piece.end) {
        const range = data.ranges[index];
        const from = Math.max(range.start, piece.start) - piece.start;
        const to = Math.min(range.end, piece.end) - piece.start;
        if (to > from) {
          if (from > cursor) fragment.append(document.createTextNode(text.slice(cursor, from)));
          const mark = document.createElement('mark');
          mark.className = 'original-wording';
          mark.setAttribute('data-writing-desk-original', '');
          mark.textContent = text.slice(from, to);
          fragment.append(mark);
          cursor = to; changed = true; count++;
        }
        index++;
      }
      if (changed) {
        if (cursor < text.length) fragment.append(document.createTextNode(text.slice(cursor)));
        piece.node.replaceWith(fragment);
      }
    }
    status(true, null, count);
  };
  const words = text => text.normalize('NFC').match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’‐‑-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu) || [];
  const align = (needle, ratio, figure) => {
    scrollIntentUntil = 0;
    if (typeof figure === 'string' && /^fig:[a-z0-9_-]+$/u.test(figure)) {
      const target = document.getElementById(figure);
      if (target?.closest('.document-figures')) { target.scrollIntoView({ block: 'center', behavior: 'auto' }); return; }
    }
    const blocks = collectProseDOM(document).blocks;
    if (!blocks.length) return;
    const wanted = typeof needle === 'string' && needle.length <= 4000 ? words(needle) : [];
    const key = wanted.join('\0');
    const candidates = [];
    for (const block of wanted.length ? blocks : []) {
      const tokens = words(block.text), text = tokens.join('\0');
      if (('\0' + text + '\0').includes('\0' + key + '\0') || wanted.length >= 3 && tokens.length >= 3 && ('\0' + key + '\0').includes('\0' + text + '\0')) candidates.push(block);
    }
    // A source snippet may contain citation or math directives that are absent
    // from the prose. Require an adjacent run of at least three matching words.
    if (!candidates.length && wanted.length >= 3) {
      const triples = new Set();
      for (let i = 0; i + 2 < wanted.length; i++) triples.add(wanted.slice(i, i + 3).join('\0'));
      let best = 0;
      for (const block of blocks) {
        const tokens = words(block.text);
        let score = 0;
        for (let i = 0; i + 2 < tokens.length; i++) if (triples.has(tokens.slice(i, i + 3).join('\0'))) score++;
        if (score > best) { candidates.length = 0; best = score; }
        if (score && score === best) candidates.push(block);
      }
    }
    candidates.sort((a, b) => {
      const distance = block => { const rect = block.element.getBoundingClientRect(); return Math.abs((rect.top + rect.bottom) / 2 - innerHeight / 2); };
      return distance(a) - distance(b);
    });
    const target = candidates[0] || (Number.isFinite(ratio) && ratio >= 0 && ratio <= 1 ? blocks[Math.round(ratio * (blocks.length - 1))] : null);
    target?.element.scrollIntoView({ block: 'center', behavior: 'auto' });
  };
  // Scroll events themselves are trusted even when JavaScript caused them.
  // Only a recent trusted input gesture authorizes reverse synchronization.
  const scrollIntent = event => {
    if (nonce && event.isTrusted && !event.defaultPrevented) scrollIntentUntil = Date.now() + 180;
  };
  addEventListener('wheel', scrollIntent, { passive: true });
  addEventListener('touchmove', scrollIntent, { passive: true });
  addEventListener('keydown', event => {
    if (!event.altKey && !event.ctrlKey && !event.metaKey && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar'].includes(event.key)) scrollIntent(event);
  });
  const scrollAnchor = () => {
    if (!scrollIntentUntil || Date.now() > scrollIntentUntil) { scrollIntentUntil = 0; return; }
    const blocks = collectProseDOM(document).blocks;
    let nearest = null, distance = Infinity, index = 0;
    for (let i = 0; i < blocks.length; i++) {
      const rect = blocks[i].element.getBoundingClientRect();
      if (!rect.height || rect.bottom <= 0 || rect.top >= innerHeight) continue;
      const next = Math.abs((rect.top + rect.bottom) / 2 - innerHeight / 2);
      if (next < distance) { nearest = blocks[i]; distance = next; index = i; }
    }
    if (nearest) send('writing-desk-preview-scroll-anchor', { text: nearest.text.slice(0, 4000), ratio: blocks.length > 1 ? index / (blocks.length - 1) : 0 });
  };
  addEventListener('scroll', () => {
    if (!nonce || pendingScroll) return;
    pendingScroll = true;
    requestAnimationFrame(() => {
      pendingScroll = false;
      const y = window.scrollY;
      if (Number.isFinite(y) && y >= 0 && y <= 1e7) send('writing-desk-preview-scroll', { y });
      scrollAnchor();
    });
  }, { passive: true });
  addEventListener('message', event => {
    const data = event.data;
    if (event.source !== parent || !data || data.document !== documentId) return;
    if (data.type === 'writing-desk-preview-restore') {
      if (typeof data.nonce !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(data.nonce) || nonce && data.nonce !== nonce || !Number.isFinite(data.y) || data.y < 0 || data.y > 1e7) return;
      // The parent reuses this capability for one logical preview key across
      // hash-navigation load events. A living document cannot rebind it; a
      // newly rendered child starts unbound and restores its saved position.
      const sameDocument = nonce !== null;
      nonce = data.nonce;
      scrollIntentUntil = 0;
      if (!sameDocument) window.scrollTo(0, data.y);
      send('writing-desk-preview-ready', { sameDocument });
      return;
    }
    if (!nonce || data.nonce !== nonce) return;
    if (data.type === 'writing-desk-preview-thumbnails' && typeof data.enabled === 'boolean') window.setWritingDeskFigureThumbnails?.(data.enabled);
    else if (data.type === 'writing-desk-preview-original') original(data);
    else if (data.type === 'writing-desk-preview-align') align(data.needle, data.ratio, data.figure);
  });
  document.addEventListener('dblclick', event => {
    if (!nonce || event.target.closest?.('a,button,input,select,textarea,code,pre,[data-citation-part],.katex')) return;
    const prose = collectProseDOM(document);
    const piece = prose.nodes.find(piece => piece.node === document.getSelection()?.anchorNode);
    let block = piece ? prose.blocks.find(block => piece.start >= block.start && piece.end <= block.end) : null;
    for (let element = event.target; !block && element; element = element.parentElement) block = prose.blocks.find(block => block.element === element);
    if (block) send('writing-desk-preview-anchor', { text: block.text.slice(0, 4000) });
  });
}

/** Inject a nonce-bound preview bridge into a transient rendered response. */
export function previewBridgeHTML(html, documentId) {
  if (typeof html !== 'string') throw new TypeError('A preview requires rendered HTML.');
  if (!['letter', 'model', 'simulator'].includes(documentId)) throw new TypeError('Choose a preview document.');
  const script = '(' + previewRuntime.toString() + ')(' + JSON.stringify(documentId) + ', ' + collectProseDOM.toString() + ');';
  const bridge = '<style data-writing-desk-original-style>mark.original-wording[data-writing-desk-original]{background:#fff0a6;color:inherit;box-decoration-break:clone;-webkit-box-decoration-break:clone}@media print{mark.original-wording[data-writing-desk-original]{background:transparent}}</style><script data-writing-desk-scroll>' + script.replace(/<\/script/giu, '<\\/script') + '</script>';
  const end = html.search(/<\/body\s*>/iu);
  return end < 0 ? html + bridge : html.slice(0, end) + bridge + html.slice(end);
}
