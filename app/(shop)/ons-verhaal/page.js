import Link from 'next/link';
import { getContent } from '@/lib/site';

export const metadata = {
  title: 'Ons verhaal · Handgemaakt in Brabant',
  description: 'Wij werken al jaren met hout. In onze werkplaats in Brabant maken en beitsen we elke kurkenbox met de hand.',
};

export default async function StoryPage() {
  const { story } = await getContent();
  return (
    <article style={{ maxWidth: 820, margin: '0 auto', padding: '56px 20px 96px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--blue-ink)' }}>Ons verhaal</p>
      <h1 style={{ fontSize: 'clamp(40px, 6vw, 64px)', lineHeight: 1 }}>Kurkverhaal: elke kurk een verhaal</h1>
      {story.image ? <img src={story.image} alt="Onze werkplaats" style={{ borderRadius: 24 }} /> : null}
      {story.body.map((p, i) => (
        <p key={i} className="lead" style={{ fontSize: i === 0 ? 21 : 18, color: i === 0 ? 'var(--ink)' : undefined }}>{p}</p>
      ))}
      <p style={{ fontFamily: 'var(--display)', fontStretch: '115%', fontWeight: 900, fontSize: 28, color: 'var(--green)' }}>Proost op jullie verhaal.</p>
      <Link href="/kurkenbox/kurkenbox" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Ontwerp jouw box</Link>
    </article>
  );
}
