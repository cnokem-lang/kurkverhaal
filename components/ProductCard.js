import Link from 'next/link';
import { euro } from '@/lib/site';

// Shop-style product card: square photo (second photo on hover), badge, name, subtitle and "from" price.
export default function ProductCard({ product, eager = false }) {
  const prices = (product.variants || []).map((v) => v.price_cents);
  const from = prices.length ? Math.min(...prices) : null;
  const [img1, img2] = product.images || [];
  return (
    <Link href={`/kurkenbox/${product.slug}`} className="pcard">
      <div className="pcard-media">
        {img1 ? <img src={img1} alt={product.name} loading={eager ? 'eager' : 'lazy'} /> : <span>{product.name}</span>}
        {img2 ? <img src={img2} alt="" aria-hidden="true" loading="lazy" className="pcard-alt" /> : null}
        {product.badge ? <span className="pcard-badge">{product.badge}</span> : null}
      </div>
      <div className="pcard-body">
        <h3 className="pcard-title">{product.name}</h3>
        {product.subtitle ? <p className="pcard-sub">{product.subtitle}</p> : null}
        {from !== null ? <p className="pcard-price">{prices.length > 1 ? 'Vanaf ' : ''}{euro(from)}</p> : null}
        <p className="pcard-ship">Gratis verzending</p>
      </div>
    </Link>
  );
}
