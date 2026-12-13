import createMollieClient from '@mollie/api-client';

let client;
export function mollie() {
  if (!process.env.MOLLIE_API_KEY) throw new Error('MOLLIE_API_KEY is not set.');
  if (!client) client = createMollieClient({ apiKey: process.env.MOLLIE_API_KEY });
  return client;
}

export const toMollieAmount = (cents) => ({ currency: 'EUR', value: (cents / 100).toFixed(2) });
