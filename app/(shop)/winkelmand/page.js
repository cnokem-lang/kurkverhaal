import CartView from '@/components/CartView';
import { getSettings } from '@/lib/site';

export const metadata = { title: 'Winkelmand', robots: { index: false } };

export default async function CartPage() {
  const settings = await getSettings();
  return <CartView secondBoxPercent={settings.second_box?.enabled ? settings.second_box.percent : 0} />;
}
