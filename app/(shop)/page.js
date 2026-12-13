import Link from 'next/link';
import HeroGallery from '@/components/HeroGallery';
import Newsletter from '@/components/Newsletter';
import SocialLinks from '@/components/SocialLinks';
import StickyCta from '@/components/StickyCta';
import ProductCard from '@/components/ProductCard';
import { getContent, getCatalog, getApprovedReviews, euro, occasions } from '@/lib/site';

const USP_ICONS = [
  <><path key="a" d="M4 20l8-8" /><path key="b" d="M14 4l6 6-8 8-6-6z" /></>,
  <><path key="a" d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" /><circle key="b" cx="12" cy="10" r="2.5" /></>,
  <><path key="a" d="M12 3l6 9h-4l4 6H6l4-6H6z" /><path key="b" d="M12 18v3" /></>,
  <><path key="a" d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z" /><path key="b" d="M5 19l7-7" /></>,
];

export default async function Home() {
  const [content, catalog, reviews] = await Promise.all([getContent(), getCatalog(), getApprovedReviews()]);
  const allPrices = catalog.flatMap((p) => p.variants.map((v) => v.price_cents));
  const fromPrice = allPrices.length ? euro(Math.min(...allPrices)) : '';
  const bestsellers = catalog.slice(0, 4);
  const occ = occasions(content.gifts, catalog).filter((o) => o.count);

  return (
    <>
      <HeroGallery hero={content.hero} frames={content.hero_gallery} fromPrice={fromPrice} />

      <section className="usps">
        <div className="wrap usps-in">
          {content.usps.map((u, i) => (
            <div key={u}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#BBD7EC" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{USP_ICONS[i % 4]}</svg>
              {u}
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section" id="producten">
        <div className="sec-head">
          <h2 className="h2">Onze bestsellers</h2>
          <Link href="/kurkenboxen" className="sec-link">Bekijk alles</Link>
        </div>
        <div className="pgrid">
          {bestsellers.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <Link href="/kurkenboxen" className="btn btn-ghost">Alle kurkenboxen bekijken</Link>
        </div>
      </section>

      <section style={{ background: 'var(--cream)' }} id="cadeaus">
        <div className="wrap section">
          <div className="sec-head">
            <h2 className="h2">Shop per gelegenheid</h2>
            <Link href="/kurkenboxen" className="sec-link">Alle gelegenheden</Link>
          </div>
          <div className="occ-grid">
            {occ.map((o) => (
              <Link key={o.slug} href={`/kurkenboxen?gelegenheid=${o.slug}`} className="occ">
                <div className="occ-media">{o.image ? <img src={o.image} alt="" loading="lazy" /> : null}</div>
                <span className="occ-name">{o.name} <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap section">
          <h2 className="h2">Van kurk naar herinnering</h2>
          <div className="grid-auto" style={{ marginTop: 44 }}>
            {content.steps.map((s, i) => (
              <div key={s.title} style={{ background: 'var(--paper)', borderRadius: 20, padding: 30, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <p style={{ fontFamily: 'var(--display)', fontStretch: '115%', fontSize: 40, fontWeight: 900, color: 'var(--blue-ink)' }}>{i + 1}</p>
                <h3 style={{ fontSize: 23 }}>{s.title}</h3>
                <p className="muted" style={{ lineHeight: 1.55 }}>{s.text}</p>
              </div>
            ))}
          </div>
          <Link href="/kurkenboxen" className="btn btn-primary" style={{ marginTop: 36 }}>Begin met ontwerpen</Link>
        </div>
      </section>

      <section style={{ background: 'var(--green)', color: 'var(--cream)' }}>
        <div className="wrap section" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 56 }}>
          <div style={{ flex: '1 1 420px', minWidth: 0, aspectRatio: '5 / 4', background: '#2C4A3A', borderRadius: 24, display: 'grid', placeItems: 'center', color: 'var(--blue)', overflow: 'hidden' }}>
            {content.story.image ? <img src={content.story.image} alt="Onze werkplaats" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : 'Foto werkplaats'}
          </div>
          <div style={{ flex: '1 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--blue)' }}>Ons verhaal</p>
            <h2 className="h2" style={{ color: 'var(--cream)' }}>{content.story.title}</h2>
            <p className="lead" style={{ color: '#E4D8C6' }}>{content.story.teaser}</p>
            <Link href="/ons-verhaal" className="btn btn-ghost" style={{ color: 'var(--cream)', alignSelf: 'flex-start' }}>Lees ons verhaal</Link>
          </div>
        </div>
      </section>

      {reviews.length ? (
        <section style={{ background: 'var(--cream)' }}>
          <div className="wrap section">
            <h2 className="h2">Wat klanten zeggen</h2>
            <div className="grid-auto" style={{ marginTop: 36 }}>
              {reviews.map((r, i) => (
                <figure key={i} style={{ margin: 0, background: 'var(--paper)', borderRadius: 20, padding: 26, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {r.photo ? <img src={r.photo} alt="" style={{ borderRadius: 12, aspectRatio: '4 / 3', objectFit: 'cover' }} /> : null}
                  <p aria-label={`${r.rating} van 5 sterren`} style={{ color: 'var(--tan-dark)', letterSpacing: 2 }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
                  <blockquote style={{ margin: 0, lineHeight: 1.55 }}>{r.body}</blockquote>
                  <figcaption className="muted small">{r.name}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section style={{ background: 'var(--blue)' }}>
        <div className="wrap section" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 32 }}>
          <div style={{ flex: '1 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="h2" style={{ color: 'var(--green-deep)' }}>Deel jouw kurkverhaal</h2>
            <p style={{ fontSize: 17, lineHeight: 1.55, color: 'var(--green)' }}>Hang je box op, maak een foto en tag ons met #kurkverhaal. Elke maand kiezen we een foto voor onze pagina.</p>
          </div>
          <SocialLinks social={content.social} />
        </div>
      </section>

      <section className="wrap section" style={{ maxWidth: 900 }} id="faq">
        <h2 className="h2">Goed om te weten</h2>
        <div style={{ marginTop: 28 }}>
          {content.faq.slice(0, 5).map((q) => (
            <details key={q.q} style={{ borderTop: '1px solid var(--line)', padding: '18px 0' }}>
              <summary style={{ fontWeight: 700, fontSize: 17, color: 'var(--green)', cursor: 'pointer' }}>{q.q}</summary>
              <p className="muted" style={{ marginTop: 8, lineHeight: 1.55 }}>{q.a}</p>
            </details>
          ))}
        </div>
      </section>

      <Newsletter title={content.newsletter.title} text={content.newsletter.text} />

      <StickyCta fromPrice={fromPrice} />
    </>
  );
}
