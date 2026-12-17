'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BoxFront from '@/components/BoxFront';

// A small box in the corner that fills with corks as you scroll down any page.
// When the page is read to the end, the box is full and invites you to design your own.
const MAX = 15;
const HIDE_ON = ['/winkelmand', '/afrekenen', '/bedankt'];

export default function FloatingBox() {
  const pathname = usePathname() || '/';
  const [p, setP] = useState(0);
  const [storyInView, setStoryInView] = useState(false);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [pathname]);

  // On the homepage the big story box takes over while it is on screen.
  useEffect(() => {
    const story = document.querySelector('.story3');
    if (!story) { setStoryInView(false); return undefined; }
    const io = new IntersectionObserver(([e]) => setStoryInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(story);
    return () => io.disconnect();
  }, [pathname]);

  if (HIDE_ON.some((x) => pathname.startsWith(x)) || pathname.startsWith('/admin')) return null;
  const corks = Math.round(p * MAX);
  const full = p > 0.97;
  const shown = p > 0.02 && !storyInView;
  return (
    <Link href="/kurkenbox/kurkenbox" className={`fbox${shown ? ' is-on' : ''}${full ? ' is-full' : ''}`} tabIndex={shown ? 0 : -1}
      aria-label={full ? 'Je box is vol. Ontwerp jullie eigen kurkenbox' : `Je box vult zich terwijl je leest: ${corks} kurken. Ontwerp jullie eigen kurkenbox`}>
      <BoxFront corks={corks} big text="" date="" className="fbox-box" />
      <span className="fbox-label">{full ? 'Vol! Ontwerp die van jullie' : `${corks} ${corks === 1 ? 'kurk' : 'kurken'}`}</span>
    </Link>
  );
}
