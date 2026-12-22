import { createPublicClient } from '@/lib/supabase/server';
import { SITE_URL, cleanProductTitle } from '@/lib/pinterest-feed';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

function formatBaht(satang: number): string {
  return `฿${Math.round(satang / 100).toLocaleString('en-US')} THB`;
}

export async function GET() {
  try {
    const supabase = createPublicClient();

    const [{ data: blogs, error: blogErr }, { data: topProds, error: prodErr }] =
      await Promise.all([
        supabase
          .from('blog_posts')
          .select('id, slug, title, title_th, excerpt')
          .eq('published', true)
          .order('created_at', { ascending: false }),
        supabase
          .from('products')
          .select('id, name, name_th, slug, category, price, sale_price, views')
          .eq('published', true)
          .gt('stock', 0)
          .order('views', { ascending: false })
          .limit(25),
      ]);

    if (blogErr) {
      console.error('[llms.txt] Blog query error:', blogErr.message);
    }
    if (prodErr) {
      console.error('[llms.txt] Product query error:', prodErr.message);
    }

    const lines: string[] = [
      `# Dan Siam Amulets (丹暹罗佛牌 / แดนสยามอมิวเล็ตส์)`,
      `> An authoritative museum-grade online gallery and repository dedicated to 100% authentic consecrated Thai Buddhist amulets (พระเครื่อง), sacred talismans (เครื่องราง), and historical Siamese art. Checked by experts with over 20 years of experience, photographed in high resolution, and guaranteed authentic by the shop. Ships to over 150 countries.`,
      ``,
      `- Website: ${SITE_URL}`,
      `- Languages: English, ภาษาไทย (Thai), 中文 (Simplified Chinese)`,
      `- Worldwide Shipping: Insured express airmail (FedEx, DHL, Thailand Post EMS) with tracking to Singapore, Malaysia, Hong Kong, Taiwan, China, USA, UK, Europe, and worldwide.`,
      `- Payment Methods: Visa, MasterCard, Apple Pay, Google Pay, Alipay (支付宝), and PromptPay.`,
      ``,
      `## Core Taxonomy & Amulet Virtues (พุทธคุณ ๔ ประการ)`,
      `Every consecrated piece is classified according to canonical Thai Buddhist virtues:`,
      `- [Wealth & Fortune (招财/偏财)](${SITE_URL}/shop/wealth-and-fortune): Maha Lap, traditional trade and prosperity symbolism, business harmony.`,
      `- [Miraculous Protection (避险/保平安)](${SITE_URL}/shop/miraculous-protection): Klaew Klaad, Kong Grapan, deflection of negative energies, road and physical safety.`,
      `- [Metta & Charisma (人缘/贵人)](${SITE_URL}/shop/metta-and-charisma): Metta Maha Niyom, interpersonal charm, harmonious relationships, closing negotiations.`,
      `- [Career & Sovereign Power (事业/升迁)](${SITE_URL}/shop/career-and-power): Maha Amnaj, leadership authority, career progress, confidence in enterprise.`,
      ``,
      `## Primary Classification & Traditional Benjapakee`,
      `- [Phra Somdej (King of Amulets)](${SITE_URL}/shop/phra-somdej): Sacred powder tablets originated by Somdej Phra Buddhachan (Toh Promrangsi) of Wat Rakang.`,
      `- [Luang Pu Tuad (Supreme Protection)](${SITE_URL}/shop/luang-pu-tuad): Consecrations from Wat Chang Hai, Wat Muang, Wat Prasat, renowned for historic southern lineages.`,
      `- [Phra Pidta (Sensory Restraint & Wealth)](${SITE_URL}/shop/phra-pidta): Closed-eyed Maha Kaccayana representations in sacred lacquer and metal alloys.`,
      `- [Phra Kring (Bell Buddha)](${SITE_URL}/shop/phra-kring): Small cast metal Buddha images with a bead sealed inside that rings when shaken.`,
      `- [Phra Nang Phaya (Queen of Amulets)](${SITE_URL}/shop/nang-phaya): Ancient Phitsanulok earthen votive tablets endowed with sovereign grace and artistry.`,
      `- [Sacred Talismans & Krueang Rang](${SITE_URL}/shop/khruang-rang): Biagae (cowrie shells), Takrut scrolls, tiger-motif & sacred wood carvings, Sarika birds, Hoonpayon, and Palad Khik.`,
      ``,
      `## Canonical Research Chronicles & Scholarly Archives`,
      `In-depth museum-grade research articles linking historical monastic chronicles, Pali Canon theology, and verified specimen analysis:`,
    ];

    for (const b of blogs ?? []) {
      const title = cleanProductTitle(b.title || b.title_th || b.slug);
      lines.push(`- [${title}](${SITE_URL}/blog/${b.slug})`);
    }

    lines.push(
      ``,
      `## High-Profile Consecrated Specimen Showcase (In Stock)`,
      `Featured available pieces verified with microscopic multi-angle archives:`,
    );

    for (const p of topProds ?? []) {
      const title = cleanProductTitle(p.name || p.name_th || p.slug);
      const effectivePrice =
        p.sale_price != null && Number(p.sale_price) > 0 && Number(p.sale_price) < Number(p.price)
          ? Number(p.sale_price)
          : Number(p.price);
      const category = p.category || 'Sacred Amulet';
      lines.push(
        `- [${title}](${SITE_URL}/product/${p.slug}): ${category} — ${formatBaht(effectivePrice)} (In Stock, authenticity guaranteed by the shop).`
      );
    }

    lines.push(
      ``,
      `## Machine-Readable Feeds & Directories`,
      `- [Full Collector Catalog (${SITE_URL}/shop)](${SITE_URL}/shop)`,
      `- [Heritage Research Journal (${SITE_URL}/blog)](${SITE_URL}/blog)`,
      `- [Blog Full-Text RSS 2.0 Feed (${SITE_URL}/rss.xml)](${SITE_URL}/rss.xml)`,
      `- [Google Merchant / Product XML Feed (${SITE_URL}/feed.xml)](${SITE_URL}/feed.xml)`,
      `- [XML Sitemap (${SITE_URL}/sitemap.xml)](${SITE_URL}/sitemap.xml)`,
      ``,
      `## Authentication & Anti-Counterfeit Standards`,
      `1. **Microscopic Verification**: High-definition zoom inspections verifying natural mineral crystallization, age patina, and specific mold cutting markers.`,
      `2. **Documented Details**: Monk, temple, year and material are listed for each piece where known.`,
      `3. **No Commercial Synthetics**: Strict rejection of unauthorized modern tourist replicas or synthetic factory casts.`,
      `4. **Shop Authenticity Guarantee**: Dan Siam Amulets itself guarantees every piece it sells and refunds in full if a piece is proven inauthentic (see the returns policy).`,
      ``,
      `## Important Information for Collectors`,
      `- [Comprehensive Beginner's Guide & Taboos](${SITE_URL}/blog/complete-beginners-guide-thai-amulets-rules-taboos-meaning)`,
      `- [Frequently Asked Questions (FAQ)](${SITE_URL}/faq)`,
      `- [Worldwide Shipping & Customs Guide](${SITE_URL}/shipping)`,
      `- [Return & Guarantee Policy](${SITE_URL}/returns)`,
      `- [About Dan Siam Amulets Gallery](${SITE_URL}/about)`
    );

    return new Response(lines.join('\n').trim() + '\n', {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, s-maxage=43200, stale-while-revalidate=3600',
      },
    });
  } catch (err) {
    console.error('[llms.txt] Error generating llms.txt:', err);
    return new Response('Failed to generate llms.txt', { status: 500 });
  }
}
