import { NextResponse } from 'next/server';

// Dutch address lookup (postcode + house number) through PDOK, the free government service.
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const postcode = (searchParams.get('postcode') || '').replace(/\s/g, '').toUpperCase();
  const nr = (searchParams.get('nr') || '').replace(/[^0-9]/g, '');
  if (!/^\d{4}[A-Z]{2}$/.test(postcode) || !nr) return NextResponse.json({}, { status: 400 });
  try {
    const q = encodeURIComponent(`postcode:${postcode} and huisnummer:${nr}`);
    const url = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=${q}&fq=type:adres&rows=1`;
    const res = await fetch(url, { next: { revalidate: 86400 } });
    const doc = (await res.json())?.response?.docs?.[0];
    if (!doc) return NextResponse.json({});
    return NextResponse.json({ street: doc.straatnaam, city: doc.woonplaatsnaam });
  } catch {
    return NextResponse.json({});
  }
}
