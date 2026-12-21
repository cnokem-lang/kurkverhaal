import { PRINT_FONTS } from '@/lib/fonts';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { one, query } from '@/lib/db';
import { saveProduct, saveVariant } from '../../actions';

export default async function ProductEdit({ params }) {
  await requireAdmin('products');
  const { id } = await params;
  if (id !== 'new' && !/^\d+$/.test(id)) notFound();
  const isNew = id === 'new';
  const p = isNew
    ? { id: '', name: '', slug: '', subtitle: '', description: '', personalizable: true, images: [], tags: [], badge: '', preset: {}, active: false, sort_order: 0, category_id: null }
    : await one(`SELECT * FROM products WHERE id = $1`, [Number(id)]);
  if (!p) notFound();
  const categories = await query(`SELECT id, name FROM categories ORDER BY sort_order, id`);
  const variants = isNew ? [] : await query(`SELECT * FROM variants WHERE product_id = $1 ORDER BY sort_order, id`, [p.id]);

  return (
    <>
      <p className="small"><Link href="/admin/products">← Alle producten</Link></p>
      <h1>{isNew ? 'Nieuw product' : p.name}</h1>
      <form action={saveProduct} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input type="hidden" name="id" value={p.id} />
        <div className="row">
          <div className="field"><label htmlFor="name">Naam</label><input id="name" name="name" required className="input" defaultValue={p.name} /></div>
          <div className="field"><label htmlFor="slug">Slug (in de link)</label><input id="slug" name="slug" className="input" defaultValue={p.slug} /></div>
          <div className="field"><label htmlFor="cat">Categorie</label>
            <select id="cat" name="category_id" className="input" defaultValue={p.category_id || ''}><option value="">Geen</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        </div>
        <div className="row">
          <div className="field"><label htmlFor="sub">Ondertitel (onder de naam in de winkel)</label><input id="sub" name="subtitle" className="input" maxLength={80} defaultValue={p.subtitle || ''} /></div>
          <div className="field"><label htmlFor="badge">Label op de foto (leeg = geen)</label><input id="badge" name="badge" className="input" maxLength={30} defaultValue={p.badge || ''} placeholder="Bestseller" /></div>
        </div>
        <div className="field"><label htmlFor="tags">Gelegenheden (komma’s ertussen, zoals in de Cadeaus-lijst)</label><input id="tags" name="tags" className="input" defaultValue={(p.tags || []).join(', ')} placeholder="bruiloft, jubileum" /></div>
        <div className="row">
          <div className="field"><label htmlFor="pt">Voorbeeldtekst in het ontwerp</label><input id="pt" name="preset_text" className="input" maxLength={60} defaultValue={p.preset?.text || ''} /></div>
          <div className="field"><label htmlFor="pd">Voorbeelddatum of tweede regel</label><input id="pd" name="preset_date" className="input" maxLength={30} defaultValue={p.preset?.date || ''} /></div>
          <div className="field"><label htmlFor="pf">Lettertype</label><select id="pf" name="preset_font" className="input" defaultValue={p.preset?.font || 'modern'}>{PRINT_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label} ({f.name})</option>)}</select></div>
        </div>
        <div className="field"><label htmlFor="desc">Omschrijving</label><textarea id="desc" name="description" rows={4} className="input" defaultValue={p.description} /></div>
        <div className="field"><label htmlFor="imgs">Foto’s (één link per regel)</label><textarea id="imgs" name="images" rows={3} className="input" defaultValue={(p.images || []).join('\n')} placeholder="https://images.unsplash.com/..." /></div>
        <div className="row">
          <label className="check"><input type="checkbox" name="personalizable" defaultChecked={p.personalizable} />Klant kan tekst, datum en logo toevoegen</label>
          <label className="check"><input type="checkbox" name="active" defaultChecked={p.active} />Zichtbaar in de winkel</label>
          <div className="field" style={{ flex: '0 0 120px' }}><label htmlFor="so">Volgorde</label><input id="so" name="sort_order" type="number" className="input" defaultValue={p.sort_order} /></div>
        </div>
        <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>Product opslaan</button>
      </form>

      {!isNew ? (
        <div className="panel">
          <h2>Maten en prijzen</h2>
          <p className="small muted" style={{ marginBottom: 12 }}>Prijzen inclusief btw. Printformaat bepaalt het printbestand voor de werkplaats.</p>
          {[...variants, { id: '', name: '', capacity: '', dimensions: '', price_cents: '', print_width_mm: 200, print_height_mm: 60, active: true, sort_order: variants.length + 1 }].map((v) => (
            <form key={v.id || 'new'} action={saveVariant} className="row" style={{ borderBottom: '1px solid #F1E9DC', paddingBottom: 12, marginBottom: 12 }}>
              <input type="hidden" name="id" value={v.id} /><input type="hidden" name="product_id" value={p.id} />
              <div className="field"><label htmlFor={`vn-${v.id}`}>Maat</label><input id={`vn-${v.id}`} name="name" required className="input" defaultValue={v.name} placeholder="Nieuwe maat" /></div>
              <div className="field"><label htmlFor={`vc-${v.id}`}>Inhoud</label><input id={`vc-${v.id}`} name="capacity" className="input" defaultValue={v.capacity} /></div>
              <div className="field"><label htmlFor={`vd-${v.id}`}>Afmetingen</label><input id={`vd-${v.id}`} name="dimensions" className="input" defaultValue={v.dimensions} /></div>
              <div className="field" style={{ flex: '0 0 110px' }}><label htmlFor={`vp-${v.id}`}>Prijs (€)</label><input id={`vp-${v.id}`} name="price" required inputMode="decimal" className="input" defaultValue={v.price_cents !== '' ? (v.price_cents / 100).toFixed(2) : ''} /></div>
              <div className="field" style={{ flex: '0 0 110px' }}><label htmlFor={`vw-${v.id}`}>Print b (mm)</label><input id={`vw-${v.id}`} name="print_width_mm" type="number" className="input" defaultValue={v.print_width_mm} /></div>
              <div className="field" style={{ flex: '0 0 110px' }}><label htmlFor={`vh-${v.id}`}>Print h (mm)</label><input id={`vh-${v.id}`} name="print_height_mm" type="number" className="input" defaultValue={v.print_height_mm} /></div>
              <div className="field" style={{ flex: '0 0 80px' }}><label htmlFor={`vo-${v.id}`}>Volgorde</label><input id={`vo-${v.id}`} name="sort_order" type="number" className="input" defaultValue={v.sort_order} /></div>
              <label className="check" style={{ marginBottom: 12 }}><input type="checkbox" name="active" defaultChecked={v.active} />Actief</label>
              <button className="btn btn-ghost btn-sm">{v.id ? 'Opslaan' : 'Toevoegen'}</button>
            </form>
          ))}
        </div>
      ) : null}
    </>
  );
}
