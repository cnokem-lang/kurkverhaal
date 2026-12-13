import Link from 'next/link';
import { requireAdmin, can } from '@/lib/auth';
import { logoutAction } from '../login/actions';
import '../admin.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Beheer', robots: { index: false, follow: false } };

const NAV = [
  ['dashboard', '/admin', 'Dashboard'],
  ['orders', '/admin/orders', 'Bestellingen'],
  ['products', '/admin/products', 'Producten'],
  ['discounts', '/admin/discounts', 'Kortingscodes'],
  ['shipping', '/admin/shipping', 'Verzending en instellingen'],
  ['content', '/admin/content', 'Content'],
  ['reviews', '/admin/reviews', 'Reviews'],
  ['customers', '/admin/customers', 'Klanten en nieuwsbrief'],
  ['users', '/admin/users', 'Gebruikers'],
  ['account', '/admin/account', 'Mijn account'],
];

export default async function PanelLayout({ children }) {
  const admin = await requireAdmin();
  return (
    <div className="adm">
      <aside className="adm-side">
        <img src="/brand/kurkverhaal-logo-room.svg" alt="Kurkverhaal" style={{ height: 24, width: 'auto', margin: '0 12px 20px', alignSelf: 'flex-start' }} />
        {NAV.filter(([s]) => can(admin.role, s)).map(([s, href, label]) => (
          <Link key={s} href={href}>{label}</Link>
        ))}
        <div style={{ marginTop: 'auto', padding: '16px 12px 0', fontSize: 13, color: '#A9B8AE' }}>
          {admin.email}<br />Rol: {admin.role}
          {!admin.totp_enabled ? <p style={{ color: 'var(--blue)', marginTop: 8 }}>Zet tweestapsverificatie aan bij Mijn account.</p> : null}
          <form action={logoutAction} style={{ marginTop: 12 }}><button className="btn btn-ghost btn-sm" style={{ color: '#E4D8C6' }}>Uitloggen</button></form>
        </div>
      </aside>
      <div className="adm-main">{children}</div>
    </div>
  );
}
