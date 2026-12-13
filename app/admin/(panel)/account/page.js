import QRCode from 'qrcode';
import { generateURI } from 'otplib';
import { requireAdmin } from '@/lib/auth';
import { one } from '@/lib/db';
import { startTotp, confirmTotp, changePassword } from '../actions';

const MSG = {
  code: 'Deze code klopt niet. Probeer het opnieuw.',
  wachtwoord: 'Je huidige wachtwoord klopt niet.',
  kort: 'Je nieuwe wachtwoord moet minstens 12 tekens zijn.',
};
const OK = { '2fa': 'Tweestapsverificatie staat aan.', wachtwoord: 'Je wachtwoord is gewijzigd.' };

/* 9b. Own account: password and two-step verification */
export default async function Account({ searchParams }) {
  const me = await requireAdmin('account');
  const sp = await searchParams;
  const row = await one(`SELECT totp_secret, totp_enabled FROM admin_users WHERE id = $1`, [me.id]);
  let qr = null;
  if (row.totp_secret && !row.totp_enabled) {
    qr = await QRCode.toDataURL(generateURI({ secret: row.totp_secret, label: me.email, issuer: 'Kurkverhaal' }), { margin: 1, width: 200 });
  }
  return (
    <>
      <h1>Mijn account</h1>
      {sp?.fout && MSG[sp.fout] ? <p className="notice" style={{ background: '#FBE9E9' }}>{MSG[sp.fout]}</p> : null}
      {sp?.ok && OK[sp.ok] ? <p className="notice">{OK[sp.ok]}</p> : null}
      <div className="panel">
        <h2>Tweestapsverificatie</h2>
        {row.totp_enabled ? (
          <p>Staat aan. Bij het inloggen vraagt de site om een code uit je authenticator-app.</p>
        ) : qr ? (
          <form action={confirmTotp} style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
            <p>Scan deze code met Google Authenticator, Microsoft Authenticator of 1Password en vul de code van 6 cijfers in.</p>
            <img src={qr} alt="QR-code voor je authenticator-app" width={200} height={200} />
            <p className="small muted">Lukt scannen niet? Vul deze sleutel in: <code>{row.totp_secret}</code></p>
            <div className="field"><label htmlFor="code">Code</label><input id="code" name="code" inputMode="numeric" required className="input" style={{ width: 160 }} /></div>
            <button className="btn btn-primary btn-sm">Aanzetten</button>
          </form>
        ) : (
          <form action={startTotp}><p style={{ marginBottom: 12 }}>Beveilig je account met een code uit een app op je telefoon.</p><button className="btn btn-primary btn-sm">Instellen</button></form>
        )}
      </div>
      <form action={changePassword} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 420 }}>
        <h2>Wachtwoord wijzigen</h2>
        <div className="field"><label htmlFor="cur">Huidig wachtwoord</label><input id="cur" name="current" type="password" required autoComplete="current-password" className="input" /></div>
        <div className="field"><label htmlFor="nxt">Nieuw wachtwoord (12+ tekens)</label><input id="nxt" name="next" type="password" minLength={12} required autoComplete="new-password" className="input" /></div>
        <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>Wijzigen</button>
      </form>
    </>
  );
}
