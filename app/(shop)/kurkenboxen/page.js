import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { getCatalog, getContent, occasions } from '@/lib/site';

export const metadata = {
  title: 'Alle kurkenboxen',
  description: 'Gepersonaliseerde houten kurkenboxen voor bruiloft, jubileum, verjaardag en meer. Met de hand gemaakt in Brabant, gratis verzending.',
};

const SORTS = { aanbevolen: 'Aanbevolen', 'prijs-laag': 'Prijs, laag naar hoog', 'prijs-hoog': 'Prijs, hoog naar laag', 'a-z': 'Naam, A tot Z' };
const minPrice = (p) => Math.min(...(p.variants || []).map((v) => v.price_cents), Infinity);

export default async function Collection({ searchParams }) {
  const sp = await searchParams;
  const [catalog, content] = await Promise.all([getCatalog(), getContent()]);
  const occ = occasions(content.gifts, catalog);
  const active = occ.find((o) => o.slug === sp?.gelegenheid);
  const sort = SORTS[sp?.sort] ? sp.sort : 'aanbevolen';

  let items = catalog.filter((p) => !active || (p.tags || []).includes(active.slug));
  if (sort === 'prijs-laag') items = [...items].sort((a, b) => minPrice(a) - minPrice(b));
  if (sort === 'prijs-hoog') items = [...items].sort((a, b) => minPrice(b) - minPrice(a));
  if (sort === 'a-z') items = [...items].sort((a, b) => a.name.localeCompare(b.name, 'nl'));

  const href = (g, s) => {
    const q = new URLSearchParams();
    if (g) q.set('gelegenheid', g);
    if (s && s !== 'aanbevolen') q.set('sort', s);
    const str = q.toString();
    return `/kurkenboxen${str ? `?${str}` : ''}`;
  };

  return (
    <div className="wrap" style={{ paddingTop: 28, paddingBottom: 96 }}>
      <nav className="crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link><span>/</span><span aria-current="page">{active ? active.name : 'Alle kurkenboxen'}</span></nav>
      <header className="coll-head">
        <h1 className="h2">{active ? `Kurkenboxen voor ${active.name.toLowerCase()}` : 'Alle kurkenboxen'}</h1>
        <p className="muted">Elke box is met de hand gemaakt in Brabant en bedrukt met jullie eigen ontwerp. Kies een voorbeeld en maak hem helemaal van jullie.</p>
      </header>

      <div className="coll-bar">
        <div className="chips" role="list" aria-label="Filter op gelegenheid">
          <Link role="listitem" href={href('', sort)} className="chip" aria-current={!active ? 'true' : undefined}>Alles</Link>
          {occ.filter((o) => o.count).map((o) => (
            <Link role="listitem" key={o.slug} href={href(o.slug, sort)} className="chip" aria-current={active?.slug === o.slug ? 'true' : undefined}>{o.name}</Link>
          ))}
        </div>
        <div className="sort">
          <span className="small muted">{items.length} {items.length === 1 ? 'product' : 'producten'}</span>
          <details className="sort-menu">
            <summary>Sorteer: {SORTS[sort]}</summary>
            <div>
              {Object.entries(SORTS).map(([k, label]) => (
                <Link key={k} href={href(active?.slug, k)} aria-current={k === sort ? 'true' : undefined}>{label}</Link>
              ))}
            </div>
          </details>
        </div>
      </div>

      <div className="pgrid" role="list">
        {items.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 4} />)}
      </div>
      {!items.length ? <p className="muted" style={{ marginTop: 24 }}>Nog geen kurkenboxen voor deze gelegenheid. <Link href="/kurkenboxen">Bekijk alles</Link></p> : null}
    </div>
  );
}
