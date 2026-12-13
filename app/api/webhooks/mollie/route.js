import { syncPayment } from '@/lib/orders';

// Mollie posts `id=tr_xxx` here on every payment status change.
// We fetch the payment from Mollie ourselves, so a forged call cannot mark an order paid.
export async function POST(req) {
  const form = await req.formData();
  const id = String(form.get('id') || '');
  if (!/^tr_[A-Za-z0-9]+$/.test(id)) return new Response('ok');
  try {
    await syncPayment(id);
  } catch (err) {
    console.error('mollie webhook', err);
    return new Response('error', { status: 500 }); // Mollie retries
  }
  return new Response('ok');
}
