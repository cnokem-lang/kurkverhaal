import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/site';
import { saveShipping } from '../actions';

const eur = (c) => (c ? (c / 100).toFixed(2) : '0.00');

/* 4. Shipping, gift wrap, LTV settings and company details (used on invoices) */
export default async function Shipping() {
  await requireAdmin('shipping');
  const s = await getSettings();
  return (
    <>
      <h1>Verzending en instellingen</h1>
      <form action={saveShipping}>
        <div className="panel">
          <h2>Verzending</h2>
          {['NL', 'BE'].map((c) => (
            <div key={c} className="row" style={{ marginBottom: 10 }}>
              <label className="check" style={{ flex: '0 0 220px', marginBottom: 12 }}><input type="checkbox" name={`${c}_enabled`} defaultChecked={s.shipping?.[c]?.enabled} />Leveren in {s.shipping?.[c]?.label || c}</label>
              <div className="field" style={{ flex: '0 0 160px' }}><label htmlFor={`${c}p`}>Verzendkosten (€)</label><input id={`${c}p`} name={`${c}_price`} className="input" defaultValue={eur(s.shipping?.[c]?.price_cents)} /></div>
            </div>
          ))}
          <p className="small muted">België staat uit tot de verzending geregeld is. Zet het hier aan; het land verschijnt dan vanzelf bij afrekenen.</p>
        </div>
        <div className="panel">
          <h2>Extra’s en klantwaarde</h2>
          <div className="row">
            <div className="field" style={{ flex: '0 0 200px' }}><label htmlFor="gw">Cadeauverpakking (€, 0 = uit)</label><input id="gw" name="gift_wrap" className="input" defaultValue={eur(s.gift_wrap_cents)} /></div>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <label className="check" style={{ marginBottom: 12 }}><input type="checkbox" name="sb_enabled" defaultChecked={s.second_box?.enabled} />Code voor tweede box na bestelling</label>
            <div className="field" style={{ flex: '0 0 120px' }}><label htmlFor="sbp">Korting %</label><input id="sbp" name="sb_percent" type="number" className="input" defaultValue={s.second_box?.percent} /></div>
            <div className="field" style={{ flex: '0 0 120px' }}><label htmlFor="sbh">Geldig (uren)</label><input id="sbh" name="sb_hours" type="number" className="input" defaultValue={s.second_box?.hours} /></div>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <label className="check" style={{ marginBottom: 12 }}><input type="checkbox" name="ann_enabled" defaultChecked={s.anniversary?.enabled} />Jaarlijkse jubileummail</label>
            <div className="field" style={{ flex: '0 0 160px' }}><label htmlFor="ad">Dagen van tevoren</label><input id="ad" name="ann_days" type="number" className="input" defaultValue={s.anniversary?.days_before} /></div>
          </div>
        </div>
        <div className="panel">
          <h2>Pop-ups in de winkel</h2>
          <p className="small muted">Een bezoeker ziet hooguit één pop-up per bezoek. Wie er een wegklikt, ziet hem een week niet. Nooit in de winkelmand of bij afrekenen.</p>
          <label className="check" style={{ marginTop: 12 }}><input type="checkbox" name="pw_enabled" defaultChecked={s.popups?.welcome?.enabled} />Welkomstcode als iemand ver genoeg scrolt (homepage en info-pagina’s)</label>
          <div className="row">
            <div className="field" style={{ flex: '0 0 160px' }}><label htmlFor="pws">Na % van de pagina</label><input id="pws" name="pw_scroll" type="number" min="10" max="90" className="input" defaultValue={s.popups?.welcome?.scroll} /></div>
            <div className="field"><label htmlFor="pwt">Titel</label><input id="pwt" name="pw_title" className="input" maxLength={90} defaultValue={s.popups?.welcome?.title} /></div>
          </div>
          <div className="field"><label htmlFor="pwx">Tekst</label><input id="pwx" name="pw_text" className="input" maxLength={240} defaultValue={s.popups?.welcome?.text} /></div>
          <p className="small muted">De code zelf komt uit Kortingscodes: de actieve code met het doel “welkom”. Staat er geen aan, dan schrijft de bezoeker zich alleen in voor de nieuwsbrief.</p>
          <label className="check" style={{ marginTop: 16 }}><input type="checkbox" name="pq_enabled" defaultChecked={s.popups?.quiz?.enabled} />Keuzehulp op de pagina Alle kurkenboxen (knoppen per gelegenheid)</label>
          <div className="field"><label htmlFor="pqt">Vraag</label><input id="pqt" name="pq_title" className="input" maxLength={60} defaultValue={s.popups?.quiz?.title} /></div>
          <label className="check" style={{ marginTop: 16 }}><input type="checkbox" name="ph_enabled" defaultChecked={s.popups?.helper?.enabled} />Tip op de productpagina als iemand nog niets heeft ingevuld</label>
          <div className="field" style={{ maxWidth: 200 }}><label htmlFor="phs">Na hoeveel seconden</label><input id="phs" name="ph_seconds" type="number" min="5" max="120" className="input" defaultValue={s.popups?.helper?.seconds} /></div>
        </div>
        <div className="panel">
          <h2>Bedrijfsgegevens (op facturen)</h2>
          <div className="row">
            {[['c_name', 'Naam', 'name'], ['c_address', 'Adres', 'address'], ['c_kvk', 'KvK', 'kvk'], ['c_vat', 'Btw-nummer', 'vat'], ['c_email', 'E-mail', 'email'], ['c_iban', 'IBAN', 'iban']].map(([n, l, k]) => (
              <div key={n} className="field"><label htmlFor={n}>{l}</label><input id={n} name={n} className="input" defaultValue={s.company?.[k]} /></div>
            ))}
          </div>
        </div>
        <button className="btn btn-primary">Alles opslaan</button>
      </form>
    </>
  );
}
