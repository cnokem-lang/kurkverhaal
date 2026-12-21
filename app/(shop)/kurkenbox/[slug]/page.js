import { notFound } from 'next/navigation';
import Link from 'next/link';
import Configurator from '@/components/Configurator';
import ProductCard from '@/components/ProductCard';
import { getProduct, getSettings, getContent, getCatalog, euro, siteUrl } from '@/lib/site';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  const from = p.variants.length ? euro(Math.min(...p.variants.map((v) => v.price_cents))) : '';
  return {
    title: p.name,
    description: `Ontwerp je eigen kurkenbox voor 60 tot 300 kurken. Volle kleur bedrukking, live voorbeeld en gratis verzending. Vanaf ${from}.`,
  };
}

export default async function ProductPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const [product, settings, content, catalog] = await Promise.all([getProduct(slug), getSettings(), getContent(), getCatalog()]);
  if (!product || !product.variants.length) notFound();

  const tags = product.tags || [];
  const others = catalog.filter((p) => p.id !== product.id);
  const related = [...others.filter((p) => (p.tags || []).some((t) => tags.includes(t))), ...others].filter((p, i, a) => a.indexOf(p) === i).slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    brand: { '@type': 'Brand', name: 'Kurkverhaal' },
    image: (product.images || []).map((src) => (src.startsWith('/') ? `${siteUrl()}${src}` : src)),
    offers: product.variants.map((v) => ({
      '@type': 'Offer', name: v.name, price: (v.price_cents / 100).toFixed(2), priceCurrency: 'EUR', availability: 'https://schema.org/InStock',
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="wrap" style={{ paddingTop: 20 }}>
        <nav className="crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link><span>/</span><Link href="/kurkenboxen">Kurkenboxen</Link><span>/</span><span aria-current="page">{product.name}</span></nav>
      </div>
      <Configurator product={product} initialSize={typeof sp?.maat === 'string' ? sp.maat : ''} initialText={typeof sp?.tekst === 'string' ? sp.tekst : ''} initialDate={typeof sp?.datum === 'string' ? sp.datum : ''} giftWrapCents={settings.gift_wrap_cents || 0} tabs={content.product_tabs || []} />
      {related.length ? (
        <section className="wrap section" style={{ paddingTop: 24 }}>
          <div className="sec-head"><h2 className="h2" style={{ fontSize: 'clamp(26px, 3vw, 34px)' }}>Misschien ook iets</h2><Link href="/kurkenboxen" className="sec-link">Bekijk alles</Link></div>
          <div className="pgrid" role="list">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      ) : null}
    </>
  );
}
