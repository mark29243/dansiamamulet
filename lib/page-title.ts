const BRAND = ' · Dan Siam Amulets';
export const TITLE_MAX = 60;

const DANGLING = /[\s,;:·–—\-/&(+]+$/;
const DANGLING_WORD = /\s(?:by|of|and|the|with|for|from|in|at|to|on|a|wat|luang|pu|pho|phra|ajarn|b\.e\.|year|blessed|edition)$/i;

function cutAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  let out = text.slice(0, max + 1);
  out = out.slice(0, Math.max(out.lastIndexOf(' '), 0)) || text.slice(0, max);
  for (;;) {
    const next = out.replace(DANGLING, '').replace(DANGLING_WORD, '');
    if (next === out) return out;
    out = next;
  }
}

/** Adds the shop name only when the whole title still fits in Google's visible width. */
export function withBrand(title: string): string {
  return title.length + BRAND.length <= TITLE_MAX ? title + BRAND : title;
}

/** Product <title>: the name shortened to fit, always keeping the B.E. year when there is one. */
export function productTitle(name: string): string {
  const clean = name.replace(/\s+/g, ' ').replace(/^[\s/]+/, '').trim();
  if (clean.length <= TITLE_MAX) return withBrand(clean);

  // A range such as "2536-2540" is not one year, so it is left in place.
  const year = /\d{4}\s*[-–]\s*\d{4}/.test(clean) ? null : clean.match(/(?:B\.?E\.?\s*|Year\s+|\b)(2[45]\d{2})\b/i);
  const suffix = year ? ` B.E. ${year[1]}` : '';
  const body = year ? clean.replace(year[0], ' ').replace(/\s+([,.;])/g, '$1').replace(/,\s*,/g, ',').replace(/\s+/g, ' ') : clean;
  return cutAtWord(body, TITLE_MAX - suffix.length) + suffix;
}

/** Article <title>: keep the part before a colon or dash when the full title is too long. */
export function articleTitle(title: string): string {
  const clean = title.replace(/\s+/g, ' ').trim();
  if (clean.length <= TITLE_MAX) return withBrand(clean);
  const head = clean.split(/:\s|\s[—–|]\s/)[0].trim();
  if (head.length >= 25 && head.length <= TITLE_MAX) return withBrand(head);
  return cutAtWord(clean, TITLE_MAX);
}

/** Meta description cut at a word instead of mid-word. */
export function metaDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length <= max ? clean : cutAtWord(clean, max - 1) + '…';
}

// Thai vowel and tone marks sit above or below a letter and take no width.
const thaiWidth = (text: string) => text.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '').length;

/** Cuts Thai text at a space, or between words when there is no space to use. */
function cutThai(text: string, max: number): string {
  const clean = text.replace(/\u200B/g, '').replace(/\s+/g, ' ').trim();
  if (thaiWidth(clean) <= max) return clean;
  let out = '';
  for (const { segment } of new Intl.Segmenter('th', { granularity: 'word' }).segment(clean)) {
    if (thaiWidth(out + segment) > max) break;
    out += segment;
  }
  const space = out.lastIndexOf(' ');
  if (space > out.length * 0.6) out = out.slice(0, space);
  return out.replace(/[\s,;:·–—\-/&(+“"]+$/, '').replace(/\s(?:ปี|พ\.ศ\.|วัด|หลวงปู่|หลวงพ่อ|จ\.|อ\.|และ|เนื้อ|รุ่น|พิมพ์|เลข|หมายเลข|น้ำหนัก|ทองคำแท้)$/, '');
}

/** Thai <title>: shortened to fit, keeping the Buddhist-era year when there is exactly one. */
export function thaiTitle(name: string): string {
  const clean = name.replace(/\u200B/g, '').replace(/\s+/g, ' ').replace(/^[\s/]+/, '').trim();
  if (thaiWidth(clean) + BRAND.length <= TITLE_MAX) return clean + BRAND;
  if (thaiWidth(clean) <= TITLE_MAX) return clean;
  const years = clean.match(/(?<!\d)2[45]\d{2}(?!\d)/g) ?? [];
  const short = cutThai(clean, TITLE_MAX);
  if (years.length !== 1 || short.includes(years[0])) return short;
  const suffix = ` ปี ${years[0]}`;
  return cutThai(clean, TITLE_MAX - suffix.length) + suffix;
}

/** Thai meta description. */
export function thaiMetaDescription(text: string, max = 150): string {
  const clean = text.replace(/\u200B/g, '').replace(/\s+/g, ' ').trim();
  return thaiWidth(clean) <= max ? clean : cutThai(clean, max - 1) + '…';
}
