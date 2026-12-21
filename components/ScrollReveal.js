'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Scroll animations for every section (mobile and desktop).
// Blocks fade and slide in as they enter the screen; cards in a grid arrive one after
// another; two-column rows come in from the left and right; photos zoom in softly.
// Content is only hidden once this script runs, so the site still works without JS,
// and nothing moves for people who turned on "reduce motion".
const ROOTS = 'main section:not(.hero):not(.hero2):not(.hero3):not(.mq):not(.story3), main article, main > div > div, footer.footer > div';

function blocksOf(container, out) {
  for (const child of container.children) {
    if (child.tagName === 'SCRIPT' || child.tagName === 'STYLE') continue;
    const cs = getComputedStyle(child);
    if (cs.position === 'fixed' || cs.display === 'none') continue;
    const isGrid = cs.display === 'grid' && child.children.length >= 2;
    const isRow = cs.display === 'flex' && cs.flexDirection.startsWith('row') && cs.flexWrap === 'wrap' && child.children.length === 2;
    if (isGrid) {
      [...child.children].forEach((g, i) => out.push({ el: g, kind: 'up', delay: Math.min(i, 8) * 90 }));
    } else if (isRow) {
      const [a, b] = child.children;
      out.push({ el: a, kind: 'left', delay: 0 }, { el: b, kind: 'right', delay: 120 });
    } else if (child.children.length > 1 && child.tagName === 'DIV' && !child.matches('[data-picture-slot]') && child.getBoundingClientRect().height > window.innerHeight * 0.9) {
      blocksOf(child, out); // a tall wrapper: animate what is inside it instead
    } else {
      const kind = child.matches('[data-picture-slot], img, figure') ? 'zoom' : 'up';
      out.push({ el: child, kind, delay: 0 });
    }
  }
}

export default function ScrollReveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const items = [];
    document.querySelectorAll(ROOTS).forEach((root) => {
      // A root that is itself a row of two columns (e.g. the story section).
      const target = root.children.length === 1 && root.firstElementChild.tagName === 'DIV' ? root.firstElementChild : root;
      const cs = getComputedStyle(target);
      if (cs.display === 'flex' && cs.flexDirection.startsWith('row') && cs.flexWrap === 'wrap' && target.children.length === 2) {
        const [a, b] = target.children;
        items.push({ el: a, kind: 'left', delay: 0 }, { el: b, kind: 'right', delay: 120 });
      } else {
        blocksOf(target, items);
      }
    });

    const seen = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('rv-in');
          observer.unobserve(e.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );

    items.forEach(({ el, kind, delay }) => {
      if (seen.has(el) || [...seen].some((s) => s.contains(el) || el.contains(s))) return;
      seen.add(el);
      el.classList.add('rv', `rv-${kind}`);
      el.style.setProperty('--rv-delay', `${delay}ms`);
      // Already on screen at load: show without waiting for a scroll.
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && r.bottom > 0) {
        requestAnimationFrame(() => el.classList.add('rv-in'));
      } else {
        observer.observe(el);
      }
    });

    // The last lines of a page can never cross the trigger line: show them at the bottom.
    const atBottom = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        seen.forEach((el) => el.classList.add('rv-in'));
      }
    };
    window.addEventListener('scroll', atBottom, { passive: true });

    return () => {
      window.removeEventListener('scroll', atBottom);
      observer.disconnect();
      seen.forEach((el) => el.classList.remove('rv', 'rv-up', 'rv-left', 'rv-right', 'rv-zoom', 'rv-in'));
    };
  }, [pathname]);
  return null;
}
