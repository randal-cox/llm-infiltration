/**
 * Canonical source prose for the Writing desk's rendered previews.
 *
 * Offsets are UTF-16, as used by String.slice and DOM text nodes. Included text
 * nodes are concatenated without whitespace rewriting; nonempty prose blocks
 * are separated by two line feeds. Generated labels and nonprose are omitted.
 * Keep this function self-contained: the preview embeds this same implementation.
 */
export function collectProseDOM(document) {
  const tag = element => String(element.tagName || '').toLowerCase();
  const attribute = (element, name) => element.getAttribute?.(name);
  const classes = element => String(attribute(element, 'class') || '').split(/\s+/u);
  const children = element => Array.from(element.childNodes || []);
  const isRoot = element => ['article', 'main'].includes(tag(element)) && classes(element).includes('letter');
  const excluded = element => {
    const name = tag(element);
    if (['figure', 'figcaption', 'math', 'svg', 'code', 'pre', 'script', 'style', 'template', 'noscript', 'button', 'input', 'select', 'textarea', 'option', 'label', 'nav', 'summary'].includes(name)) return true;
    if (element.hasAttribute?.('hidden') || element.hasAttribute?.('inert') || attribute(element, 'aria-hidden')?.toLowerCase() === 'true') return true;
    if (/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\s*(?:!important\s*)?(?:;|$)/iu.test(attribute(element, 'style') || '')) return true;
    const names = classes(element);
    if (names.some(name => ['document-figures', 'document-figure', 'document-figure-captions', 'figure-captions', 'figure-caption-text', 'figure-ref', 'figure-thumb', 'figure-preview', 'figure-thumbnail', 'figure-hover-preview', 'katex', 'katex-display', 'di-math', 'di-equation', 'di-eq-number', 'letter-nav'].includes(name))) return true;
    if (name === 'a' && /^#eq:/u.test(attribute(element, 'href') || '')) return true;
    const parts = String(attribute(element, 'data-citation-part') || '').split(/\s+/u);
    if (parts.some(part => ['cluster', 'cite', 'endnotes', 'reading-list'].includes(part))) return true;
    const role = String(attribute(element, 'role') || '').split(/\s+/u);
    return role.some(value => ['button', 'checkbox', 'combobox', 'listbox', 'menu', 'menubar', 'menuitem', 'radio', 'slider', 'spinbutton', 'switch', 'tab', 'textbox', 'toolbar'].includes(value));
  };
  let root = null;
  const findRoot = element => {
    if (element.nodeType === 1 && excluded(element)) return false;
    if (element.nodeType === 1 && isRoot(element)) { root = element; return true; }
    return children(element).some(findRoot);
  };
  findRoot(document);
  const result = { text: '', nodes: [], blocks: [] };
  if (!root) return result;
  let current = null;
  const flush = () => {
    if (!current || !current.text.trim()) { current = null; return; }
    if (result.blocks.length) result.text += '\n\n';
    const start = result.text.length;
    result.text += current.text;
    result.blocks.push({ element: current.element, start, end: result.text.length, text: current.text });
    for (const piece of current.nodes) result.nodes.push({ node: piece.node, start: start + piece.start, end: start + piece.end });
    current = null;
  };
  const visit = (element, owner = null) => {
    if (element.nodeType === 3) {
      if (!owner) return;
      if (!current || current.element !== owner) { flush(); current = { element: owner, text: '', nodes: [] }; }
      const text = element.nodeValue || '';
      if (!text) return;
      const start = current.text.length;
      current.text += text;
      current.nodes.push({ node: element, start, end: current.text.length });
      return;
    }
    if (element.nodeType !== 1 || excluded(element)) return;
    const block = /^(?:p|h[1-6]|li)$/u.test(tag(element));
    if (block) { flush(); owner = element; }
    for (const child of children(element)) visit(child, owner);
    if (block) flush();
  };
  visit(root);
  flush();
  return result;
}

// The renderer serializes non-ASCII text literally. These are the named text
// entities its serializer emits, plus the XML apostrophe entity. Other named
// strings in Markdown are escaped by markdownHTML and remain literal prose.
const entities = Object.freeze({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', AMP: '&', LT: '<', GT: '>', QUOT: '"' });
const replacements = new Map([[0, 65533], [128, 8364], [130, 8218], [131, 402], [132, 8222], [133, 8230], [134, 8224], [135, 8225], [136, 710], [137, 8240], [138, 352], [139, 8249], [140, 338], [142, 381], [145, 8216], [146, 8217], [147, 8220], [148, 8221], [149, 8226], [150, 8211], [151, 8212], [152, 732], [153, 8482], [154, 353], [155, 8250], [156, 339], [158, 382], [159, 376]]);
function decodeText(value) {
  return value.replace(/&(#(?:x[\da-f]+|\d+)|[a-z][a-z\d]*);/giu, (whole, entity) => {
    if (entity[0] !== '#') return entities[entity] ?? whole;
    const numeric = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
    const point = replacements.get(numeric) ?? numeric;
    return Number.isSafeInteger(point) && point > 0 && point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff) ? String.fromCodePoint(point) : '\ufffd';
  });
}

/**
 * Parse valid HTML emitted by renderer.mjs without a browser or new dependency.
 * This is intentionally not a general HTML error-recovery or CSS layout engine.
 * It never executes scripts, loads URLs, or returns markup from the document.
 */
export function proseFromHTML(html) {
  if (typeof html !== 'string') throw new TypeError('Rendered prose requires an HTML string.');
  // HTML input preprocessing occurs before both tokenization and text decoding.
  html = html.replace(/\r\n?/gu, '\n').replace(/\0/gu, '\ufffd');
  const document = { nodeType: 9, childNodes: [] };
  const stack = [document];
  const voids = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const tokens = /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\?[^>]*>|<\/?[a-z][^>]*(?:>|$)|[^<]+|</giu;
  let match;
  while ((match = tokens.exec(html))) {
    const token = match[0];
    if (token.startsWith('<!--') || token.startsWith('<!') || token.startsWith('<?')) continue;
    if (/^<\//u.test(token)) {
      const name = token.match(/^<\/\s*([\w:-]+)/u)?.[1]?.toLowerCase();
      for (let i = stack.length - 1; i > 0; i--) if (stack[i].tagName === name) { stack.length = i; break; }
      continue;
    }
    if (/^<[a-z]/iu.test(token)) {
      // Locate a quoted '>' correctly; the fast token expression may stop at it.
      let end = match.index + 1, quote = null;
      for (; end < html.length; end++) {
        const char = html[end];
        if (quote) { if (char === quote) quote = null; }
        else if (char === '"' || char === "'") quote = char;
        else if (char === '>') break;
      }
      const markup = html.slice(match.index, end + 1);
      tokens.lastIndex = end + 1;
      const name = markup.match(/^<([\w:-]+)/u)?.[1]?.toLowerCase();
      const attrs = new Map();
      const attributes = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/gu;
      attributes.lastIndex = name.length + 1;
      let entry;
      while ((entry = attributes.exec(markup))) {
        const key = entry[1].toLowerCase();
        if (!attrs.has(key)) attrs.set(key, decodeText(entry[2] ?? entry[3] ?? entry[4] ?? ''));
      }
      const element = { nodeType: 1, tagName: name, childNodes: [], getAttribute: key => attrs.get(key) ?? null, hasAttribute: key => attrs.has(key) };
      stack.at(-1).childNodes.push(element);
      if (['script', 'style', 'textarea', 'title', 'noscript'].includes(name)) {
        const close = new RegExp('</' + name + '\\s*>', 'giu');
        close.lastIndex = tokens.lastIndex;
        const ending = close.exec(html);
        tokens.lastIndex = ending ? close.lastIndex : html.length;
        continue;
      }
      if (!voids.has(name)) stack.push(element);
      continue;
    }
    stack.at(-1).childNodes.push({ nodeType: 3, nodeValue: decodeText(token) });
  }
  const collected = collectProseDOM(document);
  return { text: collected.text, blocks: collected.blocks.map(({ start, end, text }) => ({ start, end, text })) };
}
