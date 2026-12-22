import { requireAdmin } from '@/lib/auth';
import { getContent } from '@/lib/site';
import { saveContentForm } from '../actions';

function Block({ k, title, hint, children }) {
  return (
    <form action={saveContentForm} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <input type="hidden" name="key" value={k} />
      <h2>{title}</h2>
      {hint ? <p className="small muted">{hint}</p> : null}
      {children}
      <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>Opslaan</button>
    </form>
  );
}
const F = ({ id, label, ...rest }) => (
  <div className="field"><label htmlFor={id}>{label}</label>{rest.rows ? <textarea id={id} className="input" {...rest} /> : <input id={id} className="input" {...rest} />}</div>
);

/* 6. Content: homepage, story, FAQ, hero gallery photos, social links */
export default async function Content() {
  await requireAdmin('content');
  const c = await getContent();
  const gallery = [...c.hero_gallery, ...Array(Math.max(0, 9 - c.hero_gallery.length)).fill({ label: '', src: '', color: '#5A3A24' })];
  return (
    <>
      <h1>Content</h1>
      <Block k="announcement" title="Balk bovenaan"><F id="ann" name="text" label="Tekst" defaultValue={c.announcement.text} /></Block>
      <Block k="hero" title="Hero (bovenaan de homepage)">
        <F id="h1" name="title" label="Kop" defaultValue={c.hero.title} />
        <F id="h2" name="subtitle" label="Ondertitel" rows={2} defaultValue={c.hero.subtitle} />
        <div className="row"><F id="h3" name="button" label="Knoptekst" defaultValue={c.hero.button} /><F id="h4" name="microcopy" label="Kleine regel onder de knop" defaultValue={c.hero.microcopy} /></div>
      </Block>
      <Block k="hero_gallery" title="Scroll-galerij in de hero" hint="Foto’s vliegen een voor een voorbij tijdens het scrollen. Plak een fotolink (https://…). Zonder foto toont de site een gekleurd vlak met het label.">
        {gallery.map((g, i) => (
          <div key={i} className="row">
            <F id={`gl${i}`} name={`label_${i}`} label={`Frame ${i + 1}: omschrijving`} defaultValue={g.label} />
            <div className="field" style={{ flex: '2 1 320px' }}><label htmlFor={`gs${i}`}>Fotolink</label><input id={`gs${i}`} name={`src_${i}`} className="input" defaultValue={g.src} placeholder="https://images.unsplash.com/…" /></div>
            <div className="field" style={{ flex: '0 0 90px' }}><label htmlFor={`gc${i}`}>Kleur</label><input id={`gc${i}`} name={`color_${i}`} type="color" className="input" style={{ padding: 4 }} defaultValue={g.color} /></div>
          </div>
        ))}
      </Block>
      <Block k="usps" title="Verkoopargumenten (4 regels)"><F id="usps" name="items" label="Eén per regel" rows={4} defaultValue={c.usps.join('\n')} /></Block>
      <Block k="steps" title="Zo werkt het" hint="Eén stap per regel: Titel | Tekst"><F id="steps" name="items" label="Stappen" rows={4} defaultValue={c.steps.map((s) => `${s.title} | ${s.text}`).join('\n')} /></Block>
      <Block k="product_tabs" title="Info op elke productpagina" hint="Eén blok per regel: Titel | Tekst"><F id="ptabs" name="items" label="Blokken" rows={5} defaultValue={(c.product_tabs || []).map((s) => `${s.title} | ${s.body}`).join('\n')} /></Block>
      <Block k="story" title="Ons verhaal" hint="Laat een lege regel tussen alinea’s.">
        <F id="st1" name="title" label="Kop" defaultValue={c.story.title} />
        <F id="st2" name="teaser" label="Korte tekst op de homepage" rows={2} defaultValue={c.story.teaser} />
        <F id="st3" name="image" label="Foto (link)" defaultValue={c.story.image || ''} />
        <F id="st4" name="body" label="Volledig verhaal" rows={10} defaultValue={c.story.body.join('\n\n')} />
      </Block>
      <Block k="gifts" title="Cadeau-gelegenheden"><F id="gifts" name="items" label="Eén per regel" rows={5} defaultValue={c.gifts.join('\n')} /></Block>
      <Block k="faq" title="Veelgestelde vragen" hint="Eén vraag per regel: Vraag | Antwoord"><F id="faq" name="items" label="Vragen" rows={8} defaultValue={c.faq.map((q) => `${q.q} | ${q.a}`).join('\n')} /></Block>
      <Block k="newsletter" title="Nieuwsbrief en welkomstcadeau">
        <F id="nl1" name="title" label="Kop" defaultValue={c.newsletter.title} />
        <F id="nl2" name="text" label="Tekst" rows={2} defaultValue={c.newsletter.text} />
      </Block>
      <Block k="social" title="Social media" hint="Alleen ingevulde accounts krijgen een knop op de site.">
        <div className="row">{['instagram', 'facebook', 'linkedin', 'pinterest', 'tiktok'].map((k) => <F key={k} id={`so-${k}`} name={k} label={k === 'linkedin' ? 'LinkedIn' : k[0].toUpperCase() + k.slice(1)} defaultValue={c.social[k]} placeholder="https://…" />)}</div>
      </Block>
      <Block k="footer" title="Footer">
        <F id="f1" name="tagline" label="Korte tekst" defaultValue={c.footer.tagline} />
        <F id="f2" name="legal" label="KvK en btw" defaultValue={c.footer.legal} />
        <F id="f3" name="partner" label="Kleine regel onderaan" defaultValue={c.footer.partner} />
      </Block>
    </>
  );
}
