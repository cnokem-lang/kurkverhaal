import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { euro } from '@/lib/site';
import { saveDiscount } from '../actions';

const PURPOSE = { manual: 'Handmatig', welcome: 'Welkomstcode (cork reveal)', second_box: 'Tweede box (automatisch)' };

/* 3. Discount codes */
export default async function Discounts({ searchParams }) {
  const sp = await searchParams;
  const dup = typeof sp?.fout === 'string' ? sp.fout.slice(0, 40) : '';
  await requireAdmin('discounts');
  const codes = await query(`SELECT * FROM discount_codes WHERE purpose <> 'second_box' ORDER BY active DESC, created_at DESC`);
  const auto = await query(
    `SELECT COUNT(*)::int AS made, COALESCE(SUM(used_count), 0)::int AS used FROM discount_codes WHERE purpose = 'second_box'`
  );
  const blank = { id: '', code: '', kind: 'percent', value: '', min_order_cents: 0, usage_limit: '', per_email_once: false, expires_at: null, purpose: 'manual', active: true };

  return (
    <>
      <h1>Kortingscodes</h1>
      {dup ? <p className="error" role="alert">De code {dup} bestaat al. Kies een andere code of pas de bestaande aan.</p> : null}
      <p className="notice">De welkomstcode wordt gemaild aan iedereen die zich inschrijft via “Trek de kurk eruit”. Iedereen krijgt hetzelfde cadeau. Codes voor een tweede box worden automatisch gemaakt na elke betaalde bestelling: {auto[0].made} gemaakt, {auto[0].used} gebruikt.</p>
      {[...codes, blank].map((d) => (
        <form key={d.id || 'new'} action={saveDiscount} className="panel row">
          <input type="hidden" name="id" value={d.id} />
          <div className="field"><label htmlFor={`c-${d.id}`}>Code</label><input id={`c-${d.id}`} name="code" required className="input" defaultValue={d.code} placeholder="NIEUWECODE" /></div>
          <div className="field" style={{ flex: '0 0 140px' }}><label htmlFor={`k-${d.id}`}>Soort</label>
            <select id={`k-${d.id}`} name="kind" className="input" defaultValue={d.kind}><option value="percent">Procent</option><option value="fixed">Vast bedrag (€)</option></select></div>
          <div className="field" style={{ flex: '0 0 110px' }}><label htmlFor={`v-${d.id}`}>Waarde</label><input id={`v-${d.id}`} name="value" required className="input" defaultValue={d.kind === 'fixed' && d.value ? (d.value / 100).toFixed(2) : d.value} /></div>
          <div className="field" style={{ flex: '0 0 130px' }}><label htmlFor={`m-${d.id}`}>Min. bestelling (€)</label><input id={`m-${d.id}`} name="min_order" className="input" defaultValue={d.min_order_cents ? (d.min_order_cents / 100).toFixed(2) : ''} /></div>
          <div className="field" style={{ flex: '0 0 110px' }}><label htmlFor={`u-${d.id}`}>Max. gebruik</label><input id={`u-${d.id}`} name="usage_limit" type="number" className="input" defaultValue={d.usage_limit ?? ''} /></div>
          <div className="field" style={{ flex: '0 0 170px' }}><label htmlFor={`e-${d.id}`}>Verloopt op</label><input id={`e-${d.id}`} name="expires_at" type="date" className="input" defaultValue={d.expires_at ? new Date(d.expires_at).toISOString().slice(0, 10) : ''} /></div>
          <div className="field" style={{ flex: '0 0 200px' }}><label htmlFor={`p-${d.id}`}>Doel</label>
            <select id={`p-${d.id}`} name="purpose" className="input" defaultValue={d.purpose}><option value="manual">{PURPOSE.manual}</option><option value="welcome">{PURPOSE.welcome}</option></select></div>
          <label className="check" style={{ marginBottom: 12 }}><input type="checkbox" name="per_email_once" defaultChecked={d.per_email_once} />1× per klant</label>
          <label className="check" style={{ marginBottom: 12 }}><input type="checkbox" name="active" defaultChecked={d.active} />Actief</label>
          <button className="btn btn-ghost btn-sm">{d.id ? 'Opslaan' : 'Toevoegen'}</button>
          {d.id ? <p className="small muted" style={{ flexBasis: '100%' }}>{d.used_count}× gebruikt{d.kind === 'fixed' ? ` · ${euro(d.value)} korting` : ` · ${d.value}% korting`}</p> : null}
        </form>
      ))}
    </>
  );
}
