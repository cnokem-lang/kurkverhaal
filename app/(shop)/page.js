import Link from 'next/link';
import HeroDesigner from '@/components/HeroDesigner';
import ProductSlider from '@/components/ProductSlider';
import SizePicker from '@/components/SizePicker';
import SocialLinks from '@/components/SocialLinks';
import StickyCta from '@/components/StickyCta';
import ProductCard from '@/components/ProductCard';
import { getContent, getCatalog, getApprovedReviews, euro, occasions } from '@/lib/site';

const OCC_PHOTOS = { bruiloft: '/photos/bruiloft.jpg', jubileum: '/photos/jubileum.jpg', kerst: '/photos/kerst.jpg', relatiegeschenk: '/photos/relatiegeschenk.jpg', samenwonen: '/photos/woonkamer.jpg', verjaardag: '/products/kurkenbox-2.jpg' };

export default async function Home() {
  const [content, catalog, reviews] = await Promise.all([getContent(), getCatalog(), getApprovedReviews()]);
  const allPrices = catalog.flatMap((p) => p.variants.map((v) => v.price_cents));
  const fromPrice = allPrices.length ? euro(Math.min(...allPrices)) : '';
  const base = catalog.find((p) => p.slug === 'kurkenbox') || catalog[0];
  const CAP = { klein: ['Voor 60 tot 80 kurken', 14, true], groot: ['Voor ongeveer 300 kurken', 56, false] };
  const sizes = (base?.variants || []).map((v) => {
    const c = CAP[v.name.toLowerCase()] || ['', 20, true];
    return { name: v.name, price: euro(v.price_cents), capacity: c[0], corks: c[1], big: c[2] };
  });
  const occ = occasions(content.gifts, catalog).filter((o) => o.count).map((o) => ({ ...o, photo: OCC_PHOTOS[o.slug] || o.image }));

  return (
    <>
      <HeroDesigner title="Elke kurk een verhaal." subtitle="Bewaar de kurken van jullie mooiste avonden in een houten kurkenbox met jullie namen en datum." fromPrice={fromPrice} />

      <section className="wrap" aria-label="Waarom Kurkverhaal">
        <ul className="hero3-checks">
          <li>Met de hand gemaakt in Brabant</li>
          <li>Keuze uit twee formaten</li>
          <li>Bekijk je ontwerp vóór je bestelt</li>
        </ul>
      </section>

      <section className="wrap section" id="producten">
        <div className="sec-head sec-head--rail">
          <h2 className="h2">Kies jullie kurkenbox</h2>
          <Link href="/kurkenboxen" className="tlink">Alle ontwerpen</Link>
        </div>
        <ProductSlider label="Kurkenboxen">
          {catalog.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 2} className="ps-item" />)}
        </ProductSlider>
      </section>

      <section className="section occ-sec" id="cadeaus">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="h2">Voor welk moment?</h2>
            <p className="sec-intro">Elke box begint met een gelegenheid. Kies er een, en maak hem daarna helemaal van jullie.</p>
          </div>
          <div className="occ2">
            {occ.map((o, i) => (
              <Link key={o.slug} href={`/kurkenboxen?gelegenheid=${o.slug}`} className={`occ2-tile ${i === 0 ? 'occ2-big' : ''}`}>
                {o.photo ? <img src={o.photo} alt="" loading="lazy" /> : null}
                <span className="occ2-name">{o.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SizePicker sizes={sizes} />

      <section className="wrap section">
        <h2 className="h2">Van kurk naar herinnering</h2>
        <ol className="steps2">
          {content.steps.map((s, i) => (
            <li key={s.title}>
              <span className="steps2-n" aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <Link href="/kurkenbox/kurkenbox" className="btn btn-primary"><span>Begin met ontwerpen</span></Link>
      </section>

      {reviews.length ? (
        <section className="section reviews2">
          <div className="wrap">
            <div className="sec-head sec-head--rail"><h2 className="h2">Wat klanten zeggen</h2></div>
            <ProductSlider label="Reviews">
              {reviews.map((r, i) => (
                <figure key={i} className="ps-item review2" role="listitem">
                  {r.photo ? <img src={r.photo} alt="" /> : null}
                  <p className="review2-stars" aria-label={`${r.rating} van 5 sterren`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
                  <blockquote>{r.body}</blockquote>
                  <figcaption>{r.name}</figcaption>
                </figure>
              ))}
            </ProductSlider>
          </div>
        </section>
      ) : null}

      <section className="wrap section faq2" id="faq">
        <h2 className="h2">Goed om te weten</h2>
        <div>
          {content.faq.slice(0, 6).map((q) => (
            <details key={q.q}>
              <summary>{q.q}</summary>
              <p>{q.a}</p>
            </details>
          ))}
          <Link href="/klantenservice" className="tlink" style={{ marginTop: 24, display: 'inline-block' }}>Meer vragen en antwoorden</Link>
        </div>
      </section>

      {Object.values(content.social || {}).some(Boolean) ? (
      <section className="share">
        <div className="wrap share-in">
          <div>
            <h2 className="h2">Deel jouw kurkverhaal</h2>
            <p>Hang je box op, maak een foto en tag ons met #kurkverhaal. Elke maand kiezen we een foto voor onze pagina.</p>
          </div>
          <SocialLinks social={content.social} />
        </div>
      </section>
      ) : null}

      <StickyCta fromPrice={fromPrice} />
    </>
  );
}
