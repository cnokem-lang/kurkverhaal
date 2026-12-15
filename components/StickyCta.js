'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

// Mobile bottom bar. Hidden while the hero (which has its own button) is on screen,
// and near the page bottom, so it never covers another button.
export default function StickyCta({ fromPrice }) {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const update = () => {
      const hero = document.querySelector('.hero2');
      const heroEnd = hero ? hero.getBoundingClientRect().bottom : 0;
      const nearBottom = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 500;
      setHidden(heroEnd > window.innerHeight * 0.3 || nearBottom);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return (
    <div className="sticky-cta" data-hidden={hidden ? 'true' : 'false'} aria-hidden={hidden}>
      <Link href="/kurkenbox/kurkenbox" className="btn btn-primary btn-block" tabIndex={hidden ? -1 : 0}
        style={{ boxShadow: '0 10px 30px rgba(20,39,29,.3)' }}>
        Ontwerp jouw box, vanaf {fromPrice}
      </Link>
    </div>
  );
}
