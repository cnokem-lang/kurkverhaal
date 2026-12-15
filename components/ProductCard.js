import Link from 'next/link';
import { euro } from '@/lib/site';

// Product card: tall photo that changes to a close-up on hover, then name, subtitle and price.
export default function ProductCard({ product, eager = false, className = '' }) {
  const prices = (product.variants || []).map((v) => v.price_cents);
  const from = prices.length ? Math.min(...prices) : null;
  const [img1, img2] = product.images || [];
  return (
    <Link href={`/kurkenbox/${product.slug}`} className={`pcard ${className}`} role="listitem">
      <div className="pcard-media">
        {img1 ? <img src={img1} alt={product.name} loading={eager ? 'eager' : 'lazy'} /> : <span>{product.name}</span>}
        {img2 ? <img src={img2} alt="" aria-hidden="true" loading="lazy" className="pcard-alt" /> : null}
        {product.badge ? <span className="pcard-badge">{product.badge}</span> : null}
        <span className="pcard-cta" aria-hidden="true">Ontwerp deze box</span>
      </div>
      <div className="pcard-body">
        <div>
          <h3 className="pcard-title">{product.name}</h3>
          {product.subtitle ? <p className="pcard-sub">{product.subtitle}</p> : null}
        </div>
        {from !== null ? <p className="pcard-price">{prices.length > 1 ? 'vanaf ' : ''}{euro(from)}</p> : null}
      </div>
    </Link>
  );
}
