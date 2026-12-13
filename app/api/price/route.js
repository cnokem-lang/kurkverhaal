import { NextResponse } from 'next/server';
import { priceCart } from '@/lib/pricing';

// Used by the cart and checkout to show totals and check discount codes.
export async function POST(req) {
  try {
    const { items, country, code, email } = await req.json();
    const p = await priceCart({ items, country: country || 'NL', code: code || undefined, email });
    return NextResponse.json({ subtotal: p.subtotal, discount: p.discount, shipping: p.shipping, total: p.total, vat: p.vat, code: p.code });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
