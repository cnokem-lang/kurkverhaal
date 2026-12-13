import Link from 'next/link';
import { tagSlug } from '@/lib/site';

const PAY = ['iDEAL', 'Klarna', 'Bancontact', 'Visa', 'Mastercard', 'Apple Pay', 'Google Pay'];

export default function Footer({ content }) {
  const s = content.social || {};
  const f = content.footer || {};
  return (
    <footer className="footer">
      <div className="wrap footer-cols">
        <div className="footer-col" style={{ gap: 14 }}>
          <img src="/brand/kurkverhaal-logo-room.svg" alt="Kurkverhaal" style={{ height: 26, width: 'auto', alignSelf: 'flex-start' }} />
          <p style={{ lineHeight: 1.55 }}>{f.tagline}</p>
        </div>
        <div className="footer-col">
          <strong>Winkel</strong>
          <Link href="/kurkenboxen">Alle kurkenboxen</Link>
          {(content.gifts || []).slice(0, 6).map((g) => <Link key={g} href={`/kurkenboxen?gelegenheid=${tagSlug(g)}`}>{g}</Link>)}
          <Link href="/klantenservice#zakelijk">Zakelijk bestellen</Link>
        </div>
        <div className="footer-col">
          <strong>Hulp</strong>
          <Link href="/klantenservice#verzending">Verzending</Link>
          <Link href="/klantenservice#retourneren">Retourneren</Link>
          <Link href="/klantenservice">Veelgestelde vragen</Link>
        </div>
        {['instagram', 'pinterest', 'tiktok', 'facebook'].some((k) => s[k]) ? (
          <div className="footer-col">
            <strong>Volg ons</strong>
            {['instagram', 'pinterest', 'tiktok', 'facebook'].filter((k) => s[k]).map((k) => (
              <a key={k} href={s[k]} target="_blank" rel="noopener noreferrer">{k[0].toUpperCase() + k.slice(1)}</a>
            ))}
          </div>
        ) : null}
      </div>
      <div className="wrap footer-legal">
        <p>© {new Date().getFullYear()} Kurkverhaal · {f.legal}</p>
        <p className="footer-country">Nederland · EUR €</p>
        <div className="pay-row" aria-label="Betaalmethoden">{PAY.map((p) => <span key={p} className="pay pay-dark">{p}</span>)}</div>
        {f.partner ? <p style={{ flexBasis: '100%', fontSize: 11, color: '#8FA396' }}>{f.partner}</p> : null}
      </div>
    </footer>
  );
}
