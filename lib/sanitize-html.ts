// Strict allowlist HTML sanitizer for blog posts and user/admin-authored rich text.
// Reconstructs allowed tags and attributes from scratch rather than blacklisting patterns,
// blocking SVG/script/style/iframe payloads, event handlers, and encoded javascript: URIs.

const ALLOWED_TAGS = new Set([
  'p', 'br', 'hr',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li',
  'strong', 'b', 'em', 'i', 'u', 's', 'del',
  'blockquote', 'pre', 'code',
  'a', 'img',
  'div', 'span',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'figure', 'figcaption', 'sub', 'sup',
]);

const VOID_TAGS = new Set(['br', 'hr', 'img']);

// Containers whose entire inner subtree should be dropped when removed.
const DROP_WITH_CONTENT_EOF = new Set(['script', 'style']);
const DROP_WITH_CONTENT = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'svg', 'math',
  'template', 'noscript', 'textarea', 'title', 'xmp', 'form',
]);

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  colon: ':',
  tab: '\t',
  newline: '\n',
  nbsp: ' ',
};

function decodeEntities(input: string): string {
  return input.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);?/gi, (m, code: string) => {
    const lower = code.toLowerCase();
    if (lower.startsWith('#x')) {
      const n = parseInt(lower.slice(2), 16);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
    }
    if (lower.startsWith('#')) {
      const n = parseInt(lower.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
    }
    return NAMED_ENTITIES[lower] ?? m;
  });
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sanitizeHref(raw: string): string | null {
  const decoded = decodeEntities(raw).trim();
  const normalized = decoded.replace(/[\u0000-\u0020\u007f]+/g, '').toLowerCase();
  if (!normalized) return null;
  if (normalized.startsWith('#') || normalized.startsWith('?')) return decoded;
  if (normalized.startsWith('/') && !normalized.startsWith('//') && !normalized.startsWith('/\\')) {
    return decoded;
  }
  if (/^(?:https?:|mailto:|tel:)/.test(normalized)) {
    return decoded;
  }
  return null;
}

function sanitizeImgSrc(raw: string): string | null {
  const decoded = decodeEntities(raw).trim();
  const normalized = decoded.replace(/[\u0000-\u0020\u007f]+/g, '').toLowerCase();
  if (!normalized) return null;
  if (normalized.startsWith('/') && !normalized.startsWith('//') && !normalized.startsWith('/\\')) {
    return decoded;
  }
  if (/^https?:/.test(normalized)) {
    return decoded;
  }
  return null;
}

type ParsedAttr = { name: string; value: string };

function parseAttributes(raw: string): ParsedAttr[] {
  const attrs: ParsedAttr[] = [];
  let i = 0;
  const len = raw.length;
  while (i < len) {
    while (i < len && (/\s/.test(raw[i]) || raw[i] === '/')) i++;
    if (i >= len) break;
    const nameStart = i;
    while (i < len && !/[\s=/>]/.test(raw[i])) i++;
    const name = raw.slice(nameStart, i).toLowerCase();
    while (i < len && /\s/.test(raw[i])) i++;
    let value = '';
    if (i < len && raw[i] === '=') {
      i++;
      while (i < len && /\s/.test(raw[i])) i++;
      if (i < len && (raw[i] === '"' || raw[i] === "'")) {
        const quote = raw[i++];
        const valStart = i;
        while (i < len && raw[i] !== quote) i++;
        value = raw.slice(valStart, i);
        if (i < len && raw[i] === quote) i++;
      } else {
        const valStart = i;
        while (i < len && !/[\s>]/.test(raw[i])) i++;
        value = raw.slice(valStart, i);
      }
    }
    if (name && /^[a-z][a-z0-9:-]*$/i.test(name)) {
      attrs.push({ name, value });
    }
  }
  return attrs;
}

function sanitizeAttributes(tag: string, attrs: ParsedAttr[]): string {
  const out: string[] = [];
  let targetBlank = false;
  let hasHref = false;
  let hasSrc = false;

  for (const { name, value } of attrs) {
    if (name.startsWith('on') || name === 'style' || name === 'srcdoc' || name === 'formaction') {
      continue;
    }
    if (name === 'class') {
      const cleaned = decodeEntities(value).replace(/[^a-zA-Z0-9_\-\s]/g, '').trim();
      if (cleaned) out.push(`class="${escapeAttr(cleaned)}"`);
      continue;
    }
    if (name === 'title' || name === 'alt') {
      if (name === 'alt' && tag !== 'img') continue;
      out.push(`${name}="${escapeAttr(decodeEntities(value))}"`);
      continue;
    }
    if (name === 'dir') {
      const d = decodeEntities(value).trim().toLowerCase();
      if (d === 'ltr' || d === 'rtl' || d === 'auto') out.push(`dir="${d}"`);
      continue;
    }
    if (name === 'lang') {
      const l = decodeEntities(value).trim();
      if (/^[a-zA-Z]{2,8}(?:-[a-zA-Z0-9]{2,8})*$/.test(l)) out.push(`lang="${l}"`);
      continue;
    }

    if (tag === 'a') {
      if (name === 'href') {
        const safe = sanitizeHref(value);
        out.push(`href="${escapeAttr(safe ?? '#')}"`);
        hasHref = true;
      } else if (name === 'target') {
        const t = decodeEntities(value).trim().toLowerCase();
        if (t === '_blank' || t === '_self') {
          if (t === '_blank') targetBlank = true;
          out.push(`target="${t}"`);
        }
      }
    } else if (tag === 'img') {
      if (name === 'src') {
        const safe = sanitizeImgSrc(value);
        if (safe) {
          out.push(`src="${escapeAttr(safe)}"`);
          hasSrc = true;
        }
      } else if (name === 'width' || name === 'height') {
        const n = decodeEntities(value).trim();
        if (/^\d{1,5}$/.test(n)) out.push(`${name}="${n}"`);
      } else if (name === 'loading') {
        const l = decodeEntities(value).trim().toLowerCase();
        if (l === 'lazy' || l === 'eager') out.push(`loading="${l}"`);
      }
    } else if (tag === 'th' || tag === 'td') {
      if (name === 'colspan' || name === 'rowspan') {
        const n = decodeEntities(value).trim();
        if (/^\d{1,3}$/.test(n)) out.push(`${name}="${n}"`);
      }
    }
  }

  if (tag === 'a' && targetBlank) {
    out.push('rel="noopener noreferrer"');
  }
  if (tag === 'a' && !hasHref) {
    // Anchor without href is still valid; leave clean
  }
  if (tag === 'img' && !hasSrc) {
    return '__DROP_TAG__';
  }
  return out.length ? ' ' + out.join(' ') : '';
}

function findTagEnd(html: string, start: number): number {
  let quote: string | null = null;
  for (let i = start; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else {
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '>') return i;
    }
  }
  return -1;
}

function findClosingTagIndex(html: string, tagName: string, fromIndex: number): { start: number; end: number } | null {
  const needle = `</${tagName}`;
  let idx = html.toLowerCase().indexOf(needle, fromIndex);
  while (idx !== -1) {
    const after = idx + needle.length;
    if (after >= html.length || /[\s/>]/.test(html[after])) {
      const closeEnd = html.indexOf('>', after);
      if (closeEnd !== -1) {
        return { start: idx, end: closeEnd + 1 };
      }
    }
    idx = html.toLowerCase().indexOf(needle, idx + 2);
  }
  return null;
}

export function sanitizeHtml(html: string | null | undefined): string | null {
  if (!html) return html ?? null;

  let out = '';
  let i = 0;
  const len = html.length;

  while (i < len) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      out += html.slice(i);
      break;
    }
    if (lt > i) {
      out += html.slice(i, lt);
    }

    // Comment or doctype/processing instruction
    if (html.startsWith('<!--', lt)) {
      const endComment = html.indexOf('-->', lt + 4);
      i = endComment === -1 ? len : endComment + 3;
      continue;
    }
    if (lt + 1 >= len || !/[a-zA-Z!/]/.test(html[lt + 1])) {
      out += '&lt;';
      i = lt + 1;
      continue;
    }

    const gt = findTagEnd(html, lt + 1);
    if (gt === -1) {
      // Unclosed tag: escape leading '<' and treat remainder safely as text on next pass? Better: strip malformed tail after '<script' else escape '<'
      const tailLower = html.slice(lt, Math.min(len, lt + 20)).toLowerCase();
      if (/^<\/?(?:script|style|iframe|svg|object|embed|form|math)/.test(tailLower)) {
        break;
      }
      out += '&lt;';
      i = lt + 1;
      continue;
    }

    const inner = html.slice(lt + 1, gt);
    const trimmed = inner.trimStart();
    if (trimmed.startsWith('!') || trimmed.startsWith('?')) {
      i = gt + 1;
      continue;
    }

    const isClose = trimmed.startsWith('/');
    const nameRaw = isClose ? trimmed.slice(1).trimStart() : trimmed;
    const match = /^([a-zA-Z][a-zA-Z0-9:-]*)/.exec(nameRaw);
    if (!match) {
      i = gt + 1;
      continue;
    }
    const tag = match[1].toLowerCase();

    if (DROP_WITH_CONTENT.has(tag)) {
      if (!isClose && !inner.trimEnd().endsWith('/')) {
        const closeMatch = findClosingTagIndex(html, tag, gt + 1);
        if (closeMatch) {
          i = closeMatch.end;
          continue;
        }
        if (DROP_WITH_CONTENT_EOF.has(tag)) {
          i = len;
          continue;
        }
      }
      i = gt + 1;
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      i = gt + 1;
      continue;
    }

    if (isClose) {
      if (!VOID_TAGS.has(tag)) {
        out += `</${tag}>`;
      }
      i = gt + 1;
      continue;
    }

    const rest = nameRaw.slice(match[1].length);
    const selfClosing = VOID_TAGS.has(tag) || rest.trimEnd().endsWith('/');
    const attrs = parseAttributes(rest);
    const safeAttrStr = sanitizeAttributes(tag, attrs);
    if (safeAttrStr === '__DROP_TAG__') {
      i = gt + 1;
      continue;
    }

    out += selfClosing && VOID_TAGS.has(tag) ? `<${tag}${safeAttrStr}>` : `<${tag}${safeAttrStr}>`;
    i = gt + 1;
  }

  return out;
}
