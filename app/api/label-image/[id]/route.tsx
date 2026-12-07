import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { verifyLabelToken } from '@/lib/label-token';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapText(text: string, maxLen = 42): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + ' ' + w).length <= maxLen) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dansiamamulets.com';

// Cache font base64 in memory so we only fetch once per cold start
let fontCss: string | null = null;
async function getSarabunCss(): Promise<string> {
  if (fontCss) return fontCss;
  try {
    const [regRes, boldRes] = await Promise.all([
      fetch(`${SITE}/fonts/Sarabun-Regular.ttf`),
      fetch(`${SITE}/fonts/Sarabun-Bold.ttf`),
    ]);
    if (!regRes.ok || !boldRes.ok) {
      throw new Error(`Font fetch failed (${regRes.status}, ${boldRes.status})`);
    }
    const [reg, bold] = await Promise.all([regRes.arrayBuffer(), boldRes.arrayBuffer()]);
    const r64 = Buffer.from(reg).toString('base64');
    const b64 = Buffer.from(bold).toString('base64');
    fontCss = `@font-face{font-family:'Sarabun';font-weight:400;src:url('data:font/truetype;base64,${r64}') format('truetype');}` +
              `@font-face{font-family:'Sarabun';font-weight:700;src:url('data:font/truetype;base64,${b64}') format('truetype');}`;
    return fontCss;
  } catch (e) {
    console.warn('[label-image] Failed to load Sarabun font:', e);
    return '';
  }
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  if (!verifyLabelToken(params.id, req.nextUrl.searchParams.get('k'))) {
    return new NextResponse('Not found', { status: 404 });
  }
  const admin = createAdminClient();
  const [{ data, error }, css] = await Promise.all([
    admin
      .from('orders')
      .select('id, customer_name, customer_phone, shipping_address')
      .eq('id', params.id)
      .single(),
    getSarabunCss(),
  ]);

  if (error || !data) return new NextResponse('Not found', { status: 404 });

  const lang = req.nextUrl.searchParams.get('lang') === 'en' ? 'en' : 'th';
  const addr = ((data.shipping_address && typeof data.shipping_address === 'object')
    ? data.shipping_address
    : {}) as Record<string, any>;
  const addrCity = [addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ');
  const fullAddr = [addr.line1, addr.line2, addrCity].filter(Boolean).join(' ');
  const addrLines = wrapText(fullAddr, 42);
  const fromLabel = lang === 'th' ? 'ผู้ส่ง' : 'From';
  const toLabel = lang === 'th' ? 'ผู้รับ' : 'To';

  const font = `font-family="'Sarabun', 'Noto Sans Thai', sans-serif"`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="130mm" height="76mm" viewBox="0 0 130 76">
  <defs>
    <style>${css}</style>
  </defs>

  <!-- Background -->
  <rect width="130" height="76" fill="white"/>

  <!-- From Box -->
  <g transform="translate(2, 2)">
    <text x="2" y="6.5" ${font} font-size="3" fill="#000" font-weight="700">${fromLabel} : Dansiamamulets (+66898157535)</text>
    <text x="2" y="11" ${font} font-size="2.7" fill="#000">105/1 M.2, NONGPHO, PHOTHARAM,</text>
    <text x="2" y="15.5" ${font} font-size="2.7" fill="#000">RATCHABURI, THAILAND 70120</text>
  </g>

  <!-- Right Box -->
  <g transform="translate(73, 2)">
    <!-- Reserved empty space for sticker -->
  </g>

  <!-- To Section -->
  <g transform="translate(2, 40)">
    <!-- To Label -->
    <text x="0" y="7.5" ${font} font-size="3" font-weight="700" fill="#000">${toLabel} :</text>
    <g transform="translate(12, 0)">
      <text x="0" y="7.5" ${font} font-size="3" fill="#000">
        <tspan x="0" dy="0" font-weight="700" font-size="3.5">${esc(data.customer_name || 'Customer')} ${data.customer_phone ? esc(data.customer_phone) : ''}</tspan>
        ${addrLines.map((line) => `<tspan x="0" dy="4.8" font-weight="400">${esc(line)}</tspan>`).join('')}
        ${addr.country ? `<tspan x="0" dy="4.8" font-weight="400">${esc(addr.country)}</tspan>` : ''}
      </text>
    </g>
  </g>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'no-cache, must-revalidate',
    },
  });
}
