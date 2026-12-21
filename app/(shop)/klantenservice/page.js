import { getContent, getSettings } from '@/lib/site';

export const metadata = {
  title: 'Veelgestelde vragen, verzending en retourneren',
  description: 'Alles over onze kurkenboxen: hout, bedrukking, levertijd, betalen en retourneren.',
};

export default async function ServicePage() {
  const [{ faq }, { company }] = await Promise.all([getContent(), getSettings()]);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((q) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } })),
  };
  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '56px 20px 96px', display: 'flex', flexDirection: 'column', gap: 40 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)' }}>Klantenservice</h1>

      <section id="formaten" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: 28 }}>Formaten vergelijken</h2>
        <p className="lead"><b>Klein:</b> voor 60 tot 80 kurken, [afmetingen klein]. <b>Groot:</b> voor ongeveer 300 kurken, [afmetingen groot]. Beide formaten zijn van grenen, walnoot gebeitst, met een full colour bedrukking. Je kiest het formaat bij het ontwerpen van je box.</p>
      </section>

      <section id="verzending" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: 28 }}>Verzending</h2>
        <p className="lead">We versturen elke box vanuit onze werkplaats in Brabant. Verzending binnen Nederland is gratis en zit al in de prijs. Omdat we elke box voor je maken, is de levertijd [levertijd]. Zodra je pakket onderweg is, krijg je een e-mail met een track-and-trace-code.</p>
      </section>

      <section id="retourneren" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: 28 }}>Retourneren</h2>
        <p className="lead"><b>Gepersonaliseerde producten:</b> een box met jouw tekst, datum of logo maken we speciaal voor jou. Deze kun je daarom niet retourneren.</p>
        <p className="lead"><b>Producten zonder personalisatie:</b> je hebt 14 dagen bedenktijd na ontvangst. Meld je retour binnen die 14 dagen via {company.email}. Stuur het product daarna binnen 14 dagen onbeschadigd terug. De kosten van het terugsturen zijn voor jezelf. We betalen het aankoopbedrag binnen 14 dagen na je melding terug.</p>
        <p className="lead"><b>Beschadigd of fout geleverd?</b> Stuur binnen 7 dagen een foto naar {company.email} en we zorgen voor een nieuwe, ook bij een gepersonaliseerde box.</p>
      </section>

      <section id="zakelijk" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: 28 }}>Zakelijk bestellen</h2>
        <p className="lead">Een box met je bedrijfslogo is een mooi relatiegeschenk. Mail ons voor grotere aantallen via {company.email}.</p>
      </section>

      <section id="contact" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: 28 }}>Contact</h2>
        <p className="lead">Vragen over je box of je bestelling? Mail ons via {company.email}. We reageren op werkdagen binnen één werkdag.</p>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ fontSize: 28, marginBottom: 12 }}>Veelgestelde vragen</h2>
        {faq.map((q) => (
          <details key={q.q} style={{ borderTop: '1px solid var(--line)', padding: '18px 0' }}>
            <summary style={{ fontWeight: 700, fontSize: 17, color: 'var(--green)', cursor: 'pointer' }}>{q.q}</summary>
            <p className="muted" style={{ marginTop: 8, lineHeight: 1.55 }}>{q.a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
