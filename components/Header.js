'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart, euro } from '@/lib/cart-client';
import CartThumb from '@/components/CartThumb';

// Header with three moments, all borrowed from the cork box:
// - hover a link and the logo's three little lines pop above it;
// - "Kurkenboxen" opens a panel where each occasion swaps the photo, like flipping through boxes;
// - on mobile the menu pours open from the button and the links drop in like corks.
// It tucks away while you scroll down and comes back when you scroll up.

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/kurkenboxen', label: 'Kurkenboxen', drop: true },
  { href: '/#cadeaus', label: 'Cadeaus' },
  { href: '/ons-verhaal', label: 'Ons verhaal' },
  { href: '/klantenservice', label: 'Klantenservice' },
];

function Pops() {
  return (
    <svg className="hpop" viewBox="0 0 22 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path pathLength="1" d="M11 7V1" /><path pathLength="1" d="M4 9 1 5" /><path pathLength="1" d="M18 9l3-4" />
    </svg>
  );
}

function CartIcon({ color }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 3.5h2.6l2.3 11.2a1.6 1.6 0 0 0 1.6 1.3h8.1a1.6 1.6 0 0 0 1.6-1.2L20.5 7H6" /><path d="M9.5 10.5h8.6M10.2 13.3h7.3M12 7v9M15.6 7v9" strokeWidth="1.4" />
      <circle cx="9.6" cy="19.7" r="1.4" fill={color} stroke="none" /><circle cx="17.2" cy="19.7" r="1.4" fill={color} stroke="none" />
    </svg>
  );
}

export default function Header({ announcement, occasions = [] }) {
  const { items, setItems: setCart } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [subtotal, setSubtotal] = useState(null);
  const [bump, setBump] = useState(0);
  const cartHover = useRef(false);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [active, setActive] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [origin, setOrigin] = useState(null);
  const lastY = useRef(0);
  const btnRef = useRef(null);
  const count = items.reduce((n, i) => n + (i.quantity || 1), 0);
  const close = () => { setOpen(false); setDrop(false); setCartOpen(false); };
  const openCart = () => {
    if (pathname === '/winkelmand' || pathname === '/afrekenen') return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (min-width: 961px)').matches) return;
    setDrop(false);
    setCartOpen(true);
  };

  useEffect(() => {
    let t = 0;
    const show = () => setHidden(false);
    const added = () => {
      setHidden(false);
      setBump((n) => n + 1);
      if (window.matchMedia('(hover: hover) and (min-width: 961px)').matches) {
        setDrop(false); setCartOpen(true);
        clearTimeout(t);
        t = setTimeout(() => { if (!cartHover.current) setCartOpen(false); }, 4000);
      }
    };
    window.addEventListener('kv-fly-start', show);
    window.addEventListener('kv-cart-added', added);
    return () => { clearTimeout(t); window.removeEventListener('kv-fly-start', show); window.removeEventListener('kv-cart-added', added); };
  }, []);

  useEffect(() => {
    if (!cartOpen || !items.length) return undefined;
    let live = true;
    setSubtotal(null);
    fetch('/api/price', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items }) })
      .then((r) => r.json()).then((d) => { if (live) setSubtotal(d.error ? items.reduce((n, i) => n + i.priceCents * (i.quantity || 1), 0) : d.subtotal); })
      .catch(() => { if (live) setSubtotal(items.reduce((n, i) => n + i.priceCents * (i.quantity || 1), 0)); });
    return () => { live = false; };
  }, [cartOpen, items]);

  useEffect(() => { close(); }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - lastY.current) > 6) {
        setHidden(y > lastY.current && y > 160);
        lastY.current = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const html = document.documentElement;
    html.classList.add('kv-menu-open');
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => { html.classList.remove('kv-menu-open'); window.removeEventListener('keydown', onKey); };
  }, [open]);

  useEffect(() => {
    if (!drop) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setDrop(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drop]);

  const occ = occasions.filter((o) => o.photo);
  const cls = ['header', 'hdr', scrolled && 'is-scrolled', hidden && !open && !drop && !cartOpen && 'is-hidden', drop && 'is-drop'].filter(Boolean).join(' ');

  return (
    <>
      {announcement ? <div className="topbar">{announcement}</div> : null}
      <header className={cls} onMouseLeave={() => setDrop(false)}>
        <div className="wrap header-in">
          <Link href="/" className="hdr-logo" aria-label="Kurkverhaal, naar de homepage" onClick={close}>
            <img src="/brand/kurkverhaal-logo.svg" alt="Kurkverhaal" />
          </Link>
          <nav className="nav hnav" aria-label="Hoofdmenu">
            {LINKS.map((l) => (
              l.drop && occ.length ? (
                <div key={l.href} className="hnav-drop" onMouseEnter={() => setDrop(true)}>
                  <Link href={l.href} className="hnav-link" aria-current={pathname === l.href ? 'page' : undefined}><Pops />{l.label}</Link>
                  <button type="button" className="hnav-caret" aria-expanded={drop} aria-controls="hdr-panel" aria-label="Gelegenheden tonen" onClick={() => setDrop(!drop)}>
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4.5 6 7.5l3-3" /></svg>
                  </button>
                </div>
              ) : (
                <Link key={l.href} href={l.href} className="hnav-link" onMouseEnter={() => setDrop(false)} aria-current={pathname === l.href ? 'page' : undefined}><Pops />{l.label}</Link>
              )
            ))}
          </nav>
          <div className="hdr-actions">
            <div className={`hcart${cartOpen ? ' is-open' : ''}`} onMouseEnter={() => { cartHover.current = true; openCart(); }} onMouseLeave={() => { cartHover.current = false; setCartOpen(false); }}
              onFocus={openCart} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setCartOpen(false); }}>
              <Link href="/winkelmand" className={`cart-link${bump ? ' is-bump' : ''}`} key={`c${bump}`} aria-label={`Winkelmand, ${count} producten`} onClick={close}>
                <CartIcon color="currentColor" />
                {count > 0 ? <span className="cart-count" key={count}>{count}</span> : null}
              </Link>
              <div className="hcart-panel" aria-hidden={!cartOpen}>
                {items.length ? (
                  <>
                    <p className="hcart-title">Jouw winkelmand <span>({count})</span></p>
                    <ul className="hcart-list">
                      {items.map((i) => (
                        <li key={i.key}>
                          <CartThumb item={i} className="cthumb--mini" />
                          <div className="hcart-info">
                            <p className="hcart-name">Kurkenbox {i.variantName}</p>
                            {i.design?.text || i.design?.date ? <p className="hcart-meta">{[i.design.text && `"${i.design.text}"`, i.design.date].filter(Boolean).join(', ')}</p> : null}
                            <p className="hcart-meta">Aantal {i.quantity || 1}{i.giftWrap ? ', met cadeauverpakking' : ''}</p>
                            <button type="button" className="hcart-remove" tabIndex={cartOpen ? 0 : -1} onClick={() => setCart(items.filter((x) => x.key !== i.key))}>Verwijderen</button>
                          </div>
                          <p className="hcart-price">{euro(i.priceCents * (i.quantity || 1))}</p>
                        </li>
                      ))}
                    </ul>
                    <div className="hcart-total"><span>Subtotaal</span><span>{subtotal == null ? '…' : euro(subtotal)}</span></div>
                    <p className="hcart-note">Gratis verzonden in Nederland</p>
                    <div className="hcart-actions">
                      <Link href="/winkelmand" className="btn hcart-view" tabIndex={cartOpen ? 0 : -1} onClick={() => setCartOpen(false)}><span>Bekijk winkelmand</span></Link>
                      <Link href="/afrekenen" className="btn btn-primary" tabIndex={cartOpen ? 0 : -1} onClick={() => setCartOpen(false)}><span>Afrekenen</span></Link>
                    </div>
                  </>
                ) : (
                  <div className="hcart-empty">
                    <p className="hcart-title">Je winkelmand is nog leeg</p>
                    <p className="hcart-meta">Ontwerp je eigen kurkenbox en zie hem live voor je.</p>
                    <Link href="/kurkenbox/kurkenbox" className="btn btn-primary" tabIndex={cartOpen ? 0 : -1} onClick={() => setCartOpen(false)}><span>Ontwerp jouw box</span></Link>
                  </div>
                )}
              </div>
            </div>
            <Link href="/kurkenbox/kurkenbox" className="btn btn-primary header-cta"><span>Ontwerp jouw box</span></Link>
            <button ref={btnRef} type="button" className={`menu-btn hburger${open ? ' is-open' : ''}`} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Menu sluiten' : 'Menu openen'} onClick={() => {
              const r = btnRef.current?.getBoundingClientRect();
              if (r) setOrigin({ '--mx': `${r.left + r.width / 2}px`, '--my': `${r.top + r.height / 2}px` });
              setOpen(!open);
            }}>
              <span /><span /><span />
            </button>
          </div>
        </div>

        {occ.length ? (
          <div id="hdr-panel" className={`hpanel${drop ? ' is-open' : ''}`} aria-hidden={!drop}>
            <div className="wrap hpanel-in">
              <div className="hpanel-list">
                <p className="hpanel-kicker">Voor welk moment?</p>
                <ul>
                  {occ.map((o, i) => (
                    <li key={o.slug} style={{ '--i': i }}>
                      <Link href={`/kurkenboxen?gelegenheid=${o.slug}`} tabIndex={drop ? 0 : -1} className={i === active ? 'is-active' : ''}
                        onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={close}>
                        <span className="hpanel-name">{o.name}</span>
                        <span className="hpanel-count">{o.count} {o.count === 1 ? 'ontwerp' : 'ontwerpen'}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/kurkenboxen" className="tlink" tabIndex={drop ? 0 : -1} onClick={close}>Bekijk alle ontwerpen</Link>
              </div>
              <div className="hpanel-media" aria-hidden="true">
                {occ.map((o, i) => (
                  <img key={o.slug} src={o.photo} alt="" loading="lazy" className={i === active ? 'is-active' : ''} />
                ))}
                <span className="hpanel-caption">{occ[active]?.name}</span>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <div id="mobile-nav" style={origin || undefined} className={`mmenu${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
        <div className="mmenu-top">
          <Link href="/" aria-label="Kurkverhaal, naar de homepage" onClick={close}>
            <img src="/brand/kurkverhaal-logo.svg" alt="Kurkverhaal" className="mmenu-logo" />
          </Link>
          <button type="button" className="hburger is-open mmenu-close" aria-label="Menu sluiten" onClick={() => { setOpen(false); btnRef.current?.focus(); }}>
            <span /><span /><span />
          </button>
        </div>
        <nav className="mmenu-links" aria-label="Mobiel menu">
          {LINKS.map((l, i) => (
            <Link key={l.href} href={l.href} onClick={close} style={{ '--i': i }}>{l.label}</Link>
          ))}
        </nav>
        {occ.length ? (
          <div className="mmenu-occ" style={{ '--i': LINKS.length }}>
            <p>Voor welk moment?</p>
            <div className="mmenu-chips">
              {occ.map((o) => (
                <Link key={o.slug} href={`/kurkenboxen?gelegenheid=${o.slug}`} onClick={close}>
                  <img src={o.photo} alt="" loading="lazy" /><span>{o.name}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
        <div className="mmenu-foot" style={{ '--i': LINKS.length + 1 }}>
          <Link href="/kurkenbox/kurkenbox" className="btn mmenu-cta" onClick={close}><span>Ontwerp jouw box</span></Link>
          <Link href="/winkelmand" className="mmenu-cart" onClick={close}>
            <CartIcon color="currentColor" /> Winkelmand{count > 0 ? ` (${count})` : ''}
          </Link>
        </div>
      </div>
    </>
  );
}
