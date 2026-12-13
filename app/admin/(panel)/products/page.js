import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { euro } from '@/lib/site';
import { saveCategory } from '../actions';

/* 2. Products and categories */
export default async function Products() {
  await requireAdmin('products');
  const products = await query(
    `SELECT p.*, c.name AS category, (SELECT MIN(price_cents) FROM variants v WHERE v.product_id = p.id AND v.active) AS from_cents,
            (SELECT COUNT(*) FROM variants v WHERE v.product_id = p.id)::int AS n_variants
       FROM products p LEFT JOIN categories c ON c.id = p.category_id ORDER BY p.sort_order, p.id`
  );
  const categories = await query(`SELECT * FROM categories ORDER BY sort_order, id`);
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Producten</h1>
        <Link href="/admin/products/new" className="btn btn-primary btn-sm">Nieuw product</Link>
      </div>
      <div className="panel tbl-wrap">
        <table className="tbl">
          <thead><tr><th>Naam</th><th>Categorie</th><th>Maten</th><th>Vanaf</th><th>Zichtbaar</th></tr></thead>
          <tbody>{products.map((p) => (
            <tr key={p.id}><td><Link href={`/admin/products/${p.id}`}>{p.name}</Link></td><td>{p.category || '—'}</td><td>{p.n_variants}</td>
              <td>{p.from_cents !== null ? euro(p.from_cents) : '—'}</td><td>{p.active ? 'Ja' : 'Nee'}</td></tr>
          ))}</tbody>
        </table>
      </div>

      <div className="panel">
        <h2>Categorieën</h2>
        <p className="small muted" style={{ marginBottom: 12 }}>Voeg hier later bijvoorbeeld “Wijnkisten” toe.</p>
        {[...categories, { id: '', name: '', slug: '', sort_order: categories.length + 1, active: true }].map((c) => (
          <form key={c.id || 'new'} action={saveCategory} className="row" style={{ marginBottom: 10 }}>
            <input type="hidden" name="id" value={c.id} />
            <div className="field"><label htmlFor={`cn-${c.id}`}>Naam</label><input id={`cn-${c.id}`} name="name" className="input" defaultValue={c.name} required placeholder="Nieuwe categorie" /></div>
            <div className="field"><label htmlFor={`cs-${c.id}`}>Slug</label><input id={`cs-${c.id}`} name="slug" className="input" defaultValue={c.slug} /></div>
            <div className="field" style={{ flex: '0 0 90px' }}><label htmlFor={`co-${c.id}`}>Volgorde</label><input id={`co-${c.id}`} name="sort_order" type="number" className="input" defaultValue={c.sort_order} /></div>
            <label className="check" style={{ marginBottom: 12 }}><input type="checkbox" name="active" defaultChecked={c.active} />Actief</label>
            <button className="btn btn-ghost btn-sm">{c.id ? 'Opslaan' : 'Toevoegen'}</button>
          </form>
        ))}
      </div>
    </>
  );
}
