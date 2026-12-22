import Link from 'next/link';
import { PaymentIcons } from '@/components/PaymentIcons';
import FooterNewsletter from '@/components/FooterNewsletter';

// Footer: a band from the workshop, then the green footer with newsletter, links and payment.
// On phones the photo sits on top of the band and the link groups fold open one at a time.
const GROUPS = [
  { title: 'Kurkenboxen', links: [
    ['Alle ontwerpen', '/kurkenboxen'], ['Ontwerp je eigen box', '/kurkenbox/kurkenbox'],
    ['Formaten vergelijken', '/#formaten'], ['Zakelijk bestellen', '/klantenservice#zakelijk'],
  ] },
  { title: 'Cadeaus', links: [
    ['Bruiloft', '/kurkenboxen?gelegenheid=bruiloft'], ['Samenwonen', '/kurkenboxen?gelegenheid=samenwonen'],
    ['Jubileum', '/kurkenboxen?gelegenheid=jubileum'], ['Alle gelegenheden', '/#cadeaus'],
  ] },
  { title: 'Klantenservice', links: [
    ['Contact', '/klantenservice#contact'], ['Verzending', '/klantenservice#verzending'],
    ['Retourneren', '/klantenservice#retourneren'], ['Veelgestelde vragen', '/klantenservice'],
  ] },
];

export default function Footer({ content }) {
  const f = content.footer || {};
  const s = content.social || {};
  const socials = ['instagram', 'facebook', 'linkedin', 'pinterest', 'tiktok'].filter((k) => s[k]);
  return (
    <>
      <section className="fband" aria-label="Uit onze werkplaats">
        <div className="fband-copy">
          <p className="fband-eyebrow">Uit onze werkplaats in Brabant</p>
          <h2 className="fband-title">Geproost en bewaard.</h2>
          <p className="fband-text">Van de eerste zaagsnede tot de laatste laag beits. Ontdek hoe we jouw kurkenbox met de hand maken.</p>
          <Link href="/ons-verhaal" className="btn btn-primary fband-btn"><span>Kijk in de werkplaats</span> <span aria-hidden="true">→</span></Link>
        </div>
        <div className="fband-media">
          <img src={content.story?.image || '/photos/werkplaats.jpg'} alt="Een vakman bouwt een houten frame in de werkplaats" loading="lazy" />
        </div>
      </section>
      <footer className="footer2">
        <div className="footer2-top">
          <div className="footer2-brand">
            <img src="/brand/kurkverhaal-logo-room.svg" alt="Kurkverhaal" className="footer2-logo" />
            <p>Ontvang nieuwe ontwerpen en ideeën voor persoonlijke cadeaus in je inbox.</p>
            <FooterNewsletter />
          </div>
          {GROUPS.map((g) => (
            <div key={g.title} className="footer2-col">
              <p className="footer2-head">{g.title}</p>
              <ul>{g.links.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul>
            </div>
          ))}
          <div className="footer2-acc">
            {GROUPS.map((g) => (
              <details key={g.title} className="footer2-group">
                <summary>{g.title}</summary>
                <ul>{g.links.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul>
              </details>
            ))}
          </div>
        </div>
        <div className="footer2-bottom">
          <div className="footer2-legal">
            <span>© {new Date().getFullYear()} Kurkverhaal</span>
            <Link href="/privacy">Privacy</Link>
            <Link href="/voorwaarden">Voorwaarden</Link>
            <Link href="/cookies">Cookies</Link>
            {socials.map((k) => <a key={k} href={s[k]} target="_blank" rel="noopener noreferrer">{k === 'linkedin' ? 'LinkedIn' : k[0].toUpperCase() + k.slice(1)}</a>)}
          </div>
          {f.partner ? <p className="footer2-partner">{f.partner}</p> : null}
          <PaymentIcons className="payicons--footer" />
        </div>
        {f.legal ? <p className="footer2-kvk">{f.legal}</p> : null}
      </footer>
    </>
  );
}
