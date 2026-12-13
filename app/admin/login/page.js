'use client';
import { useActionState } from 'react';
import { loginAction, verifyTotpAction } from './actions';
import '../admin.css';

export default function LoginPage() {
  const [state, login, pending] = useActionState(loginAction, {});
  const [state2, verify, pending2] = useActionState(verifyTotpAction, {});
  const needs2fa = state?.step === '2fa' || state2?.step === '2fa';

  return (
    <div className="adm-login">
      {!needs2fa ? (
        <form action={login}>
          <img src="/brand/kurkverhaal-logo.svg" alt="Kurkverhaal" style={{ height: 28, width: 'auto', alignSelf: 'flex-start' }} />
          <h1 style={{ fontSize: 26 }}>Inloggen beheer</h1>
          <div className="field"><label htmlFor="email">E-mailadres</label><input id="email" name="email" type="email" required autoComplete="username" className="input" defaultValue={state?.email || ''} key={state?.email || 'empty'} /></div>
          <div className="field"><label htmlFor="password">Wachtwoord</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
          {state?.error ? <p className="error" role="alert">{state.error}</p> : null}
          <button className="btn btn-primary" disabled={pending}>{pending ? 'Bezig…' : 'Inloggen'}</button>
        </form>
      ) : (
        <form action={verify}>
          <h1 style={{ fontSize: 26 }}>Verificatiecode</h1>
          <p className="muted small">Open je authenticator-app en vul de code van 6 cijfers in.</p>
          <div className="field"><label htmlFor="code">Code</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" required className="input" autoFocus /></div>
          {state2?.error ? <p className="error" role="alert">{state2.error}</p> : null}
          <button className="btn btn-primary" disabled={pending2}>{pending2 ? 'Bezig…' : 'Bevestigen'}</button>
        </form>
      )}
    </div>
  );
}
