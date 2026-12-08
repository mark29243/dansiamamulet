import { NextResponse } from 'next/server';
import { google } from 'googleapis';
import { createClient, createAdminClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const admin = createAdminClient();
  const { data } = await admin.from('admins').select('role').eq('user_id', user.id).single();
  if (!data) return null;
  return { user, admin };
}

export async function POST(req: Request) {
  const ctx = await requireAdmin();
  if (!ctx) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const { products, platform, exporterName } = await req.json();

    if (!Array.isArray(products) || products.length === 0) {
      return NextResponse.json({ error: 'No products provided' }, { status: 400 });
    }

    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    let key = process.env.GOOGLE_PRIVATE_KEY;

    if (!email || !key) {
      console.warn('Google Sheets integration is missing credentials');
      // Return 200 so it doesn't break the frontend if credentials are not configured
      return NextResponse.json({ ok: true, skipped: true });
    }

    // Handle escaped newlines in the private key if necessary
    key = key.replace(/\\n/g, '\n');

    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: email,
        private_key: key,
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });

    const sheets = google.sheets({ version: 'v4', auth });
    
    // Format rows based on platform:
    // Shopee (MARK sheet): A: WEB, H: Exporter Name
    // Shopee 2 (JUNE sheet): A: WEB, F: Exporter Name
    const rows = products.map((p: any) => {
      const productName = p.name_th || p.name || '';
      if (platform === 'shopee') {
        return ['WEB', '', '', '', '', '', '', productName]; // A to H
      } else if (platform === 'shopee2') {
        return ['WEB', '', '', '', '', productName]; // A to F
      }
      return ['WEB'];
    });

    try {
      const spreadsheetId = '1-Ir2GIIszELvRvDlRgj6uK0triZjU9OuL1_1J-ryVkA';
      const sheetName = platform === 'shopee' ? 'MARK' : 'JUNE';
      const checkColumn = platform === 'shopee' ? 'H' : 'F';
      
      // Fetch the specific column to find the true last row with data
      const getRes = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${sheetName}!${checkColumn}:${checkColumn}`,
      });
      
      // Google sheets might return trailing empty arrays or empty strings.
      // We find the last row that actually has some text.
      let numRows = 0;
      if (getRes.data.values) {
        numRows = getRes.data.values.length;
        while (numRows > 0 && (!getRes.data.values[numRows - 1][0] || getRes.data.values[numRows - 1][0].trim() === '')) {
          numRows--;
        }
      }

      const startRow = numRows + 1;
      const endRow = startRow + rows.length - 1;
      
      // Write exactly at the first empty row
      const writeRange = `${sheetName}!A${startRow}:I${endRow}`;

      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: writeRange,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: rows,
        },
      });

      // === ADDED LOGIC: Insert into new stock tables ===
      const tableName = platform === 'shopee' ? 'shopee_products' : 'june_products';
      
      for (const p of products) {
        const name = (p.name_th || p.name || '').trim();
        if (!name) continue;

        const { data: existing, error: findErr } = await ctx.admin.from(tableName).select('id').eq('name', name).maybeSingle();
        if (findErr) throw findErr;
        
        const price = p.sale_price !== null && p.sale_price !== undefined ? p.sale_price : p.price;
        const finalPrice = price ? price / 100 : 0;
        
        const updateData: any = {
          price: finalPrice,
          stock: p.stock !== undefined && p.stock !== null ? p.stock : 1,
          images: p.images || [],
          description: p.description || '',
          description_th: p.description_th || p.description || '',
          mark_location: 'WEB'
        };
        
        if (platform === 'shopee' || platform === 'shopee2') {
          updateData.name_shopee = exporterName || 'SHOPEE';
        }

        if (existing) {
          const { error: updErr } = await ctx.admin.from(tableName).update(updateData).eq('id', existing.id);
          if (updErr) throw updErr;
        } else {
          const { error: insErr } = await ctx.admin.from(tableName).insert({
            name: name,
            name_th: name,
            ...updateData
          });
          if (insErr) throw insErr;
        }
      }
      // === END ADDED LOGIC ===

      return NextResponse.json({ ok: true, rowsAppended: rows.length });
    } catch (e: any) {
      console.error('Google Sheets Error:', e);
      return NextResponse.json({ ok: false, error: e.message || 'Unknown error' }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Error writing to Google Sheets:', error);
    return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 });
  }
}
