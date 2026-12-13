import CheckoutForm from '@/components/CheckoutForm';
import { getSettings } from '@/lib/site';

export const metadata = { title: 'Afrekenen', robots: { index: false } };

export default async function CheckoutPage() {
  const { shipping } = await getSettings();
  const countries = Object.entries(shipping || {})
    .filter(([, v]) => v.enabled)
    .map(([code, v]) => ({ code, label: v.label }));
  return <CheckoutForm countries={countries} />;
}
