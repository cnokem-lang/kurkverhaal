import { requireAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { saveUser, resetUser2fa } from '../actions';

const ROLES = { owner: 'Eigenaar (alles)', admin: 'Beheerder (alles behalve gebruikers)', production: 'Werkplaats (alleen bestellingen en printbestanden)' };

/* 9. Admin users and roles */
export default async function Users() {
  const me = await requireAdmin('users');
  const users = await query(`SELECT id, email, name, role, active, totp_enabled, last_login_at FROM admin_users ORDER BY id`);
  return (
    <>
      <h1>Gebruikers</h1>
      <p className="notice">Rollen: eigenaar ziet alles. Beheerder ziet alles behalve gebruikers. Werkplaats ziet alleen bestellingen om te maken, het bezorgadres en de printbestanden, zonder bedragen of klantgegevens daarbuiten.</p>
      {[...users, { id: '', email: '', name: '', role: 'production', active: true }].map((u) => (
        <form key={u.id || 'new'} action={saveUser} className="panel row">
          <input type="hidden" name="id" value={u.id} />
          <div className="field"><label htmlFor={`e-${u.id}`}>E-mail</label><input id={`e-${u.id}`} name="email" type="email" required={!u.id} disabled={Boolean(u.id)} className="input" defaultValue={u.email} placeholder="nieuw@kurkverhaal.nl" /></div>
          <div className="field"><label htmlFor={`n-${u.id}`}>Naam</label><input id={`n-${u.id}`} name="name" className="input" defaultValue={u.name} /></div>
          <div className="field"><label htmlFor={`r-${u.id}`}>Rol</label>
            <select id={`r-${u.id}`} name="role" className="input" defaultValue={u.role}>{Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div className="field"><label htmlFor={`p-${u.id}`}>{u.id ? 'Nieuw wachtwoord (optioneel)' : 'Wachtwoord (12+ tekens)'}</label><input id={`p-${u.id}`} name="password" type="password" minLength={12} required={!u.id} autoComplete="new-password" className="input" /></div>
          {u.id && u.id !== me.id ? <label className="check" style={{ marginBottom: 12 }}><input type="checkbox" name="active" defaultChecked={u.active} />Actief</label> : null}
          <button className="btn btn-ghost btn-sm">{u.id ? 'Opslaan' : 'Gebruiker toevoegen'}</button>
          {u.id ? (
            <p className="small muted" style={{ flexBasis: '100%' }}>
              Tweestapsverificatie: {u.totp_enabled ? 'aan' : 'uit'} · laatst ingelogd: {u.last_login_at ? new Date(u.last_login_at).toLocaleString('nl-NL') : 'nooit'}
            </p>
          ) : null}
        </form>
      ))}
      {users.filter((u) => u.totp_enabled && u.id !== me.id).map((u) => (
        <form key={`r${u.id}`} action={resetUser2fa} className="row" style={{ marginBottom: 8 }}>
          <input type="hidden" name="id" value={u.id} />
          <button className="btn btn-ghost btn-sm">Tweestapsverificatie resetten voor {u.email}</button>
        </form>
      ))}
    </>
  );
}
