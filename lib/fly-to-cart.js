'use client';
// The customer's own box shrinks and flies along a curve into the cart icon.
// The header listens for the events, shows itself, bounces the icon and opens the mini cart.
export function flyToCart(source, done) {
  const finish = () => { window.dispatchEvent(new CustomEvent('kv-cart-added')); done?.(); };
  if (!source || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
  window.dispatchEvent(new CustomEvent('kv-fly-start'));
  setTimeout(() => {
    const target = [...document.querySelectorAll('.hcart .cart-link')].find((el) => el.getBoundingClientRect().width > 0);
    if (!target) { finish(); return; }
    const a = source.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const ghost = source.cloneNode(true);
    ghost.classList.add('fly-ghost');
    ghost.querySelectorAll('button, .b3d-tools, .pdp-live').forEach((n) => n.remove());
    Object.assign(ghost.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, margin: 0, zIndex: 2000, pointerEvents: 'none', transformOrigin: '0 0' });
    document.body.appendChild(ghost);
    const s = Math.max(0.06, 34 / a.width);
    const tx = b.left + b.width / 2 - (a.left + (a.width * s) / 2);
    const ty = b.top + b.height / 2 - (a.top + (a.height * s) / 2);
    const anim = ghost.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)', borderRadius: '16px', opacity: 1, offset: 0 },
      { transform: `translate(${tx * 0.35}px, ${ty * 0.35 - 120}px) scale(${0.55}) rotate(-6deg)`, borderRadius: '18px', opacity: 1, offset: 0.4 },
      { transform: `translate(${tx}px, ${ty}px) scale(${s}) rotate(4deg)`, borderRadius: '40px', opacity: 0.85, offset: 1 },
    ], { duration: 900, easing: 'cubic-bezier(.55,.05,.35,1)', fill: 'forwards' });
    anim.onfinish = () => { ghost.remove(); finish(); };
  }, 90);
}
