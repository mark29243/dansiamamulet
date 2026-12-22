import { CAT_META } from './category-meta';

// Extra spellings used in articles, on top of each category's own Thai and English name.
const ALIASES: Record<string, string[]> = {
  'phra-somdej': ['สมเด็จ', 'somdej', 'somdet'],
  'luang-pu-tuad': ['หลวงปู่ทวด', 'หลวงพ่อทวด', 'tuad', 'thuad', 'tuat'],
  'phra-pidta': ['ปิดตา', 'pidta', 'pid ta', 'pit ta'],
  'phra-kring': ['พระกริ่ง', 'kring'],
  'khruang-rang': ['เครื่องราง', 'ตะกรุด', 'กุมาร', 'takrut', 'talisman', 'kuman', 'kumarn'],
  'nang-phaya': ['นางพญา', 'nang phaya'],
  'naga-prok': ['นาคปรก', 'naga prok'],
  'phra-rod': ['พระรอด', 'phra rod'],
  'ganesha': ['พิฆเนศ', 'ganesh'],
  'somdej-toh': ['พรหมรังสี', 'somdej toh', 'somdet toh'],
  'luang-pu-khun': ['หลวงพ่อคูณ', 'koon'],
  'luang-pu-ngern': ['หลวงพ่อเงิน', 'ngern'],
  'phra-sangkachai': ['สังกัจจายน์', 'sangkachai', 'sangkajai'],
  'phra-khun-phaen': ['ขุนแผน', 'khun phaen', 'khun paen'],
  'rian-phra-phut': ['โสธร', 'sothorn', 'ชินราช', 'chinnarat'],
  'rian': ['เหรียญ', 'coin'],
};

type Article = { slug: string; title?: string | null; title_th?: string | null; category?: string | null };

/** Shop categories an article is about, best match first (title mentions only, so links stay relevant). */
export function categoriesForArticle(post: Article, max = 3): string[] {
  const text = [post.title, post.title_th, post.slug.replace(/-/g, ' ')].join(' ').toLowerCase();
  return Object.keys(CAT_META)
    .map((slug) => {
      const terms = [CAT_META[slug].th, CAT_META[slug].en, ...(ALIASES[slug] ?? [])];
      const positions = terms.map((term) => text.indexOf(term.toLowerCase())).filter((i) => i >= 0);
      return { slug, first: positions.length ? Math.min(...positions) : -1 };
    })
    .filter((m) => m.first >= 0)
    .sort((a, b) => a.first - b.first)
    .slice(0, max)
    .map((m) => m.slug);
}
