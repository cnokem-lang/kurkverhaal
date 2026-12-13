'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/lib/cart-client';

export default function Header({ announcement }) {
  const { items } = useCart();
  const [open, setOpen] = useState(false);
  const count = items.reduce((n, i) => n + (i.quantity || 1), 0);
  const close = () => setOpen(false);
  return (
    <>
      {announcement ? <div className="topbar">{announcement}</div> : null}
      <header className="header">
        <div className="wrap header-in">
          <Link href="/" aria-label="Kurkverhaal, naar de homepage" onClick={close}>
            <img src="/brand/kurkverhaal-logo.svg" alt="Kurkverhaal" style={{ height: 30, width: 'auto' }} />
          </Link>
          <nav className="nav" aria-label="Hoofdmenu">
            <Link href="/kurkenboxen">Kurkenboxen</Link>
            <Link href="/#cadeaus">Cadeaus</Link>
            <Link href="/ons-verhaal">Ons verhaal</Link>
            <Link href="/klantenservice">Klantenservice</Link>
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Link href="/winkelmand" className="cart-link" aria-label={`Winkelmand, ${count} producten`} onClick={close}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1F3A2C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
              {count > 0 ? <span className="cart-count">{count}</span> : null}
            </Link>
            <Link href="/kurkenbox/kurkenbox" className="btn btn-primary header-cta" style={{ minHeight: 44, padding: '11px 20px', fontSize: 15 }}>
              Ontwerp jouw box
            </Link>
            <button type="button" className="menu-btn" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Menu sluiten' : 'Menu openen'} onClick={() => setOpen(!open)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                {open ? <><path d="M6 6l12 12" /><path d="M18 6L6 18" /></> : <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>}
              </svg>
            </button>
          </div>
        </div>
        {open ? (
          <nav id="mobile-nav" className="mobile-nav" aria-label="Mobiel menu">
            <Link href="/kurkenboxen" onClick={close}>Kurkenboxen</Link>
            <Link href="/#cadeaus" onClick={close}>Cadeaus</Link>
            <Link href="/ons-verhaal" onClick={close}>Ons verhaal</Link>
            <Link href="/klantenservice" onClick={close}>Klantenservice</Link>
            <Link href="/kurkenbox/kurkenbox" className="btn btn-primary btn-block" onClick={close}>Ontwerp jouw box</Link>
          </nav>
        ) : null}
      </header>
    </>
  );
}
