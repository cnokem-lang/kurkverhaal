import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { moderateReview, addReview } from '../actions';

/* 6b. Reviews: only real reviews from real customers, approved before they show. */
export default async function Reviews() {
  await requireAdmin('reviews');
  const reviews = await query(`SELECT r.*, o.number FROM reviews r LEFT JOIN orders o ON o.id = r.order_id ORDER BY approved, created_at DESC`);
  return (
    <>
      <h1>Reviews</h1>
      <p className="notice">Plaats alleen echte reviews van echte klanten (bijvoorbeeld uit een mail of DM), met hun toestemming. Verzonnen reviews zijn in de EU verboden.</p>
      <div className="panel tbl-wrap">
        <table className="tbl">
          <thead><tr><th>Naam</th><th>Score</th><th>Review</th><th>Bestelling</th><th>Status</th><th /></tr></thead>
          <tbody>{reviews.map((r) => (
            <tr key={r.id}>
              <td>{r.name}</td><td>{r.rating}/5</td><td style={{ maxWidth: 420 }}>{r.body}</td><td>{r.number || '—'}</td>
              <td><span className={`badge ${r.approved ? 'completed' : ''}`}>{r.approved ? 'Zichtbaar' : 'Wacht'}</span></td>
              <td style={{ whiteSpace: 'nowrap' }}>
                <form action={moderateReview} style={{ display: 'inline' }}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value={r.approved ? 'hide' : 'approve'} /><button className="btn btn-ghost btn-sm">{r.approved ? 'Verbergen' : 'Goedkeuren'}</button></form>{' '}
                <form action={moderateReview} style={{ display: 'inline' }}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="delete" /><button className="btn btn-danger btn-sm">Verwijderen</button></form>
              </td>
            </tr>
          ))}
          {!reviews.length ? <tr><td colSpan={6} className="muted">Nog geen reviews.</td></tr> : null}</tbody>
        </table>
      </div>
      <form action={addReview} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2>Echte review toevoegen</h2>
        <div className="row">
          <div className="field"><label htmlFor="rn">Naam klant</label><input id="rn" name="name" required className="input" /></div>
          <div className="field" style={{ flex: '0 0 100px' }}><label htmlFor="rr">Score</label><input id="rr" name="rating" type="number" min={1} max={5} defaultValue={5} className="input" /></div>
          <div className="field"><label htmlFor="rp">Foto (link, optioneel)</label><input id="rp" name="photo" className="input" /></div>
        </div>
        <div className="field"><label htmlFor="rb">Review</label><textarea id="rb" name="body" rows={3} required className="input" /></div>
        <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>Toevoegen (nog niet zichtbaar)</button>
      </form>
    </>
  );
}
