import { NextResponse } from 'next/server';
import { z } from 'zod';
import { priceCart } from '@/lib/pricing';
import { createOrder, createPayment } from '@/lib/orders';

const Body = z.object({
  items: z.array(z.object({
    variantId: z.coerce.number().int().positive(),
    quantity: z.coerce.number().int().min(1).max(10).default(1),
    giftWrap: z.boolean().optional(),
    design: z.object({ text: z.string().max(60).optional(), date: z.string().max(30).optional(), font: z.string().max(20).optional(), logo: z.string().max(80).optional() }).optional(),
  })).min(1).max(20),
  email: z.string().email().max(200),
  address: z.object({
    firstName: z.string().min(1).max(80),
    lastName: z.string().min(1).max(80),
    street: z.string().min(1).max(120),
    houseNumber: z.string().min(1).max(20),
    postcode: z.string().min(4).max(10),
    city: z.string().min(1).max(80),
    phone: z.string().max(30).optional(),
  }),
  country: z.enum(['NL', 'BE']).default('NL'),
  code: z.string().max(40).optional(),
  isGift: z.boolean().optional(),
  giftNote: z.string().max(300).optional(),
  marketingOptIn: z.boolean().optional(),
  anniversaryOptIn: z.boolean().optional(),
  acceptCustom: z.literal(true, { errorMap: () => ({ message: 'Bevestig dat je je ontwerp hebt gecontroleerd.' }) }),
});

export async function POST(req) {
  try {
    const body = Body.parse(await req.json());
    const priced = await priceCart({ items: body.items, country: body.country, code: body.code || undefined, email: body.email });
    const order = await createOrder({
      priced,
      email: body.email,
      address: body.address,
      isGift: body.isGift,
      giftNote: body.giftNote,
      marketingOptIn: body.marketingOptIn,
      anniversaryOptIn: body.anniversaryOptIn,
    });
    let checkoutUrl;
    try {
      checkoutUrl = await createPayment(order);
    } catch (err) {
      console.error('mollie create payment', err);
      return NextResponse.json({ error: 'Betalen lukt op dit moment niet. Probeer het over een paar minuten opnieuw.' }, { status: 502 });
    }
    return NextResponse.json({ checkoutUrl });
  } catch (err) {
    const message = err instanceof z.ZodError ? err.issues[0]?.message || 'Controleer je gegevens.' : err.message;
    if (!(err instanceof z.ZodError)) console.error('checkout', err);
    return NextResponse.json({ error: message || 'Er ging iets mis. Probeer het opnieuw.' }, { status: 400 });
  }
}
