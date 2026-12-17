import Link from 'next/link';
import HeroSlides from '@/components/HeroSlides';
import ProductSlider from '@/components/ProductSlider';
import ScrollStory from '@/components/ScrollStory';
import HeroCorks from '@/components/HeroCorks';
import Newsletter from '@/components/Newsletter';
import SocialLinks from '@/components/SocialLinks';
import StickyCta from '@/components/StickyCta';
import ProductCard from '@/components/ProductCard';
import { getContent, getCatalog, getApprovedReviews, euro, occasions } from '@/lib/site';

// Hero photos (lifestyle shots supplied by Kurkverhaal). Each links to its occasion.
const SLIDES = [
  { src: '/photos/woonkamer.jpg', label: 'Voor jullie eigen verhaal', href: '/kurkenbox/kurkenbox', alt: 'Kurkenbox met kurken op een tafel in een lichte woonkamer, naast twee glazen witte wijn' },
  { src: '/photos/bruiloft.jpg', label: 'Voor een bruiloft', href: '/kurkenboxen?gelegenheid=bruiloft', alt: 'Kurkenbox voor een bruiloft tussen witte bloemen en champagne' },
  { src: '/photos/jubileum.jpg', label: 'Voor een jubileum', href: '/kurkenboxen?gelegenheid=jubileum', alt: 'Kurkenbox bij een 25-jarig jubileum met champagne' },
  { src: '/photos/kerst.jpg', label: 'Voor onder de kerstboom', href: '/kurkenboxen?gelegenheid=kerst', alt: 'Kurkenbox voor een kerstboom met cadeaus' },
  { src: '/photos/relatiegeschenk.jpg', label: 'Als relatiegeschenk', href: '/kurkenboxen?gelegenheid=relatiegeschenk', alt: 'Kurkenbox als relatiegeschenk met een ingepakt cadeau' },
];

const OCC_PHOTOS = { bruiloft: '/photos/bruiloft.jpg', jubileum: '/photos/jubileum.jpg', kerst: '/photos/kerst.jpg', relatiegeschenk: '/photos/relatiegeschenk.jpg', samenwonen: '/photos/woonkamer.jpg', verjaardag: '/products/kurkenbox-2.jpg' };

function Pop() {
  return (
    <svg className="mq-pop" width="18" height="14" viewBox="0 0 18 14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M9 1v5" /><path d="M2 5l3 3" /><path d="M16 5l-3 3" />
    </svg>
  );
}

export default async function Home() {
  const [content, catalog, reviews] = await Promise.all([getContent(), getCatalog(), getApprovedReviews()]);
  const allPrices = catalog.flatMap((p) => p.variants.map((v) => v.price_cents));
  const fromPrice = allPrices.length ? euro(Math.min(...allPrices)) : '';
  const occ = occasions(content.gifts, catalog).filter((o) => o.count).map((o) => ({ ...o, photo: OCC_PHOTOS[o.slug] || o.image }));
  const usps = content.usps || [];
  const storyImage = content.story?.image || '/photos/werkplaats.jpg';

  return (
    <>
      <section className="hero2">
        <div className="hero2-copy">
          <h1 className="hero2-title">{content.hero.title}</h1>
          <p className="hero2-sub">{content.hero.subtitle}</p>
          <div className="hero2-actions">
            <Link href="/kurkenbox/kurkenbox" className="btn btn-primary btn-lg"><span>{content.hero.button}</span></Link>
            <Link href="/kurkenboxen" className="tlink">Bekijk alle ontwerpen</Link>
          </div>
          <p className="hero2-note">Vanaf {fromPrice}, gratis verzonden in Nederland</p>
          <HeroCorks />
        </div>
        <div className="hero2-media">
          <HeroSlides slides={SLIDES} />
        </div>
      </section>

      <section className="mq" aria-label="Waarom Kurkverhaal">
        <div className="mq-track">
          {[0, 1].map((n) => (
            <div className="mq-group" key={n} aria-hidden={n === 1}>
              {[...usps, ...usps].map((u, i) => <span key={i}><Pop />{u}</span>)}
            </div>
          ))}
        </div>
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

      <ScrollStory />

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

      <section className="craft">
        <div className="wrap craft-in">
          <div className="craft-photos">
            <img src={storyImage} alt="Een vakman bouwt een houten frame in de werkplaats" className="craft-a" loading="lazy" />
            <img src="/photos/houtopslag.jpg" alt="Rekken met gezaagd grenenhout in de houtopslag" className="craft-b" loading="lazy" />
          </div>
          <div className="craft-copy">
            <h2 className="h2">{content.story.title}</h2>
            <p className="lead">{content.story.teaser}</p>
            <ul className="craft-list">
              {usps.map((u) => <li key={u}>{u}</li>)}
            </ul>
            <Link href="/ons-verhaal" className="btn btn-light"><span>Lees ons verhaal</span></Link>
          </div>
        </div>
      </section>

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

      <Newsletter title={content.newsletter.title} text={content.newsletter.text} />

      <StickyCta fromPrice={fromPrice} />
    </>
  );
}
