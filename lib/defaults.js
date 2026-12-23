// Default site content and settings. The admin "Content" and "Verzending" pages edit these.
// Placeholders in [brackets] must be filled in before launch.

const defaultContent = {
  announcement: {
    text: 'Gratis verzending in heel Nederland · Bestel voor [datum] en hij is er op tijd voor [feestdag]',
  },
  hero: {
    title: 'Elke kurk een verhaal.',
    subtitle: 'Een houten kurkenbox, met de hand gemaakt in Brabant en bedrukt met jullie namen, datum of logo.',
    button: 'Ontwerp jouw box',
    microcopy: 'Gratis verzending · Betaal met iDEAL · Met de hand gemaakt',
  },
  // Scroll gallery in the hero. Stock photos via Unsplash's stable download links
  // (Unsplash License, free to use). Swap for real product photos in the admin in January.
  hero_gallery: [
    { label: 'Kurkenbox Sanne & Daan', src: '/hero/corkbox-sanne-daan.jpg', color: '#E9DCC7' },
    { label: 'Grote kurkenbox aan de muur', src: '/hero/corkbox-groot-wall.jpg', color: '#C9D9E4' },
    { label: 'Kurkenbox voor een bruiloft', src: '/hero/corkbox-wedding.jpg', color: '#F2E8DA' },
    { label: 'Kurkenbox voor een wijnclub', src: '/hero/corkbox-wijnclub.jpg', color: '#8E5B3E' },
    { label: 'Kurkenbox close-up', src: '/hero/corkbox-closeup.jpg', color: '#D9B98A' },
    { label: 'Kurkenbox in de keuken', src: '/hero/corkbox-kitchen.jpg', color: '#DCE7DD' },
    { label: 'Jubileum kurkenbox', src: '/hero/corkbox-dark.jpg', color: '#2C4A3A' },
  ],
  usps: ['Ambachtelijk handwerk', 'Nederlandse productie', 'FSC-hout uit productiebossen', 'Duurzaam en dichtbij gemaakt'],
  steps: [
    { title: 'Ontwerp', text: 'Kies je formaat en zet jullie namen, een datum of je logo op de box. Je ziet direct hoe hij eruitziet.' },
    { title: 'Wij maken', text: 'In onze werkplaats in Brabant zagen, schuren en beitsen we jouw box met de hand.' },
    { title: 'Verzamel', text: 'Hang hem op en vul hem, kurk voor kurk. Elke fles krijgt een plekje.' },
  ],
  story: {
    title: 'Gemaakt in Brabant, afgewerkt met de hand',
    teaser: 'Wij werken al jaren met hout. Elke box maken we zelf in onze werkplaats in Brabant, van de eerste zaagsnede tot de laatste laag beits.',
    body: [
      'Wij werken al jaren met hout. In onze eigen werkplaats in Brabant maken we elke kurkenbox zelf, van de eerste zaagsnede tot de laatste laag beits, die onze meubelmaker met de hand aanbrengt. Geen fabriek ver weg, geen standaardwerk: een box die jaren aan de muur hangt en elke keer dat je hem ziet laat zien wat je samen hebt gevierd. Geproost en bewaard.',
      'Een kurk is meer dan een stukje schors. Hij hoort bij een avond, een etentje, een bruiloft of gewoon een goede dinsdag. Wij vonden dat die momenten een mooie plek verdienen.',
      'We gebruiken FSC-grenenhout uit productiebossen. Onze meubelmaker beitst iedere box met de hand in de kleur Noten en werkt hem af met een zijdeglans lak. Daarom is geen enkele box precies hetzelfde.',
      'We maken en versturen alles vanuit Brabant. Dat betekent korte lijnen, korte transportafstanden en geen voorraad vanuit het buitenland. We maken wat er besteld wordt.',
    ],
  },
  gifts: ['Bruiloft', 'Samenwonen', 'Jubileum', 'Verjaardag', 'Kerst', 'Relatiegeschenk'],
  // Shown as accordions on every product page.
  product_tabs: [
    { title: 'Materiaal en afwerking', body: 'FSC-grenenhout uit productiebossen, met de hand gebeitst in de kleur Noten en afgewerkt met een zijdeglans lak. Jullie ontwerp drukken we in volle kleur.' },
    { title: 'Formaten', body: 'Klein: voor zo’n 60 tot 80 kurken. Groot: voor zo’n 300 kurken. Afmetingen: [afmetingen klein] en [afmetingen groot]. Bovenin zit een gleuf, dus je bewaart je kurken terwijl de box aan de muur hangt.' },
    { title: 'Verzending en levering', body: 'Gratis verzending in heel Nederland. We maken je box op bestelling, levering binnen [levertijd]. Je krijgt een track-en-trace code zodra hij onderweg is.' },
    { title: 'Retourneren', body: 'Een box met jullie eigen ontwerp maken we speciaal voor jou, die kun je niet retourneren. Komt hij beschadigd aan? Stuur ons een foto, dan maken we een nieuwe.' },
  ],
  faq: [
    { q: 'Hoeveel kurken passen erin?', a: 'In de kleine box zo’n 60 tot 80, in de grote box zo’n 300.' },
    { q: 'Wordt mijn ontwerp gegraveerd?', a: 'Nee, we drukken je tekst, datum en logo in volle kleur. Je ziet het resultaat live voordat je bestelt.' },
    { q: 'Wanneer is hij er?', a: 'We maken elke box voor je. De levertijd is [levertijd], verzending in Nederland is gratis.' },
    { q: 'Hoe kan ik betalen?', a: 'Met iDEAL, Bancontact, creditcard, Apple Pay, Google Pay of achteraf met Klarna.' },
    { q: 'Kan ik een gepersonaliseerde box retourneren?', a: 'Nee, die maken we speciaal voor jou. Producten zonder personalisatie kun je binnen 14 dagen retourneren; de kosten van terugsturen zijn voor jezelf.' },
    { q: 'Komt hij beschadigd aan?', a: 'Stuur binnen 7 dagen een foto naar info@kurkverhaal.nl, dan maken we een nieuwe. Ook bij een gepersonaliseerde box.' },
  ],
  newsletter: {
    title: 'Trek de kurk eruit',
    text: 'Schrijf je in voor nieuwe ontwerpen, tips en cadeau-ideeën.',
  },
  social: {
    instagram: 'https://www.instagram.com/kurkverhaal/',
    facebook: 'https://www.facebook.com/profile.php?id=61597774686804',
    linkedin: 'https://www.linkedin.com/company/kurkverhaal/',
    pinterest: '',
    tiktok: '',
  },
  footer: {
    tagline: 'Ambachtelijke kurkenboxen, met de hand gemaakt in Brabant.',
    legal: 'Kurkverhaal · Landweerstraat-Zuid 147, 5349 AK Oss · KvK 71584811 · btw NL858772693B01',
    partner: 'In samenwerking met Brabowood',
  },
};

// Design products for the shop. Each one starts the configurator with an example design.
// Photos are illustrations until the real product photos arrive (Admin > Producten).
const designProducts = [
  { slug: 'kurkenbox', name: 'Kurkenbox eigen ontwerp', subtitle: 'Jouw tekst, datum of logo', tags: ['bruiloft', 'samenwonen', 'jubileum', 'verjaardag', 'kerst', 'relatiegeschenk'], badge: 'Bestseller', preset: {} },
  { slug: 'kurkenbox-bruiloft', name: 'Kurkenbox Bruiloft', subtitle: 'Namen en trouwdatum', tags: ['bruiloft', 'jubileum'], badge: 'Populair cadeau', preset: { text: 'Sanne & Daan', date: '14 · 06 · 2025', font: 'klassiek' } },
  { slug: 'kurkenbox-samen', name: 'Kurkenbox Ons huis', subtitle: 'Voor jullie eerste huis', tags: ['samenwonen', 'kerst'], badge: '', preset: { text: 'Lisa & Tom', date: 'ONS EERSTE HUIS', font: 'modern' } },
  { slug: 'kurkenbox-jubileum', name: 'Kurkenbox Jubileum', subtitle: 'Jaren samen, in kurken', tags: ['jubileum'], badge: '', preset: { text: 'Jubileum 25', date: '1999 · 2024', font: 'klassiek' } },
  { slug: 'kurkenbox-familie', name: 'Kurkenbox Familie', subtitle: 'Voor de hele familie', tags: ['kerst', 'samenwonen'], badge: '', preset: { text: 'Familie de Vries', date: 'SINDS 1998', font: 'modern' } },
  { slug: 'kurkenbox-vrienden', name: 'Kurkenbox Vrienden', subtitle: 'Voor de wijnclub of vriendengroep', tags: ['verjaardag', 'kerst'], badge: '', preset: { text: 'Wijnclub Proost', date: 'ELKE KURK EEN VERHAAL', font: 'modern' } },
  { slug: 'kurkenbox-verjaardag', name: 'Kurkenbox Verjaardag', subtitle: 'Voor een mijlpaal', tags: ['verjaardag'], badge: '', preset: { text: 'Mark 50', date: 'PROOST OP 50 JAAR', font: 'modern' } },
  { slug: 'kurkenbox-zakelijk', name: 'Kurkenbox Zakelijk', subtitle: 'Met jullie logo', tags: ['relatiegeschenk'], badge: '', preset: { text: 'Studio Noord', date: 'PROOST OP 10 JAAR', font: 'modern' } },
].map((p, i) => ({ ...p, images: [`/products/${p.slug}-1.jpg`, `/products/${p.slug}-2.jpg`], sort_order: i + 1 }));

const defaultSettings = {
  shipping: {
    NL: { enabled: true, price_cents: 0, label: 'Nederland' },
    BE: { enabled: false, price_cents: 0, label: 'België' },
  },
  gift_wrap_cents: 0, // set a price in the admin; 0 hides the option
  second_box: { enabled: true, percent: 10, hours: 48 },
  anniversary: { enabled: true, days_before: 7 },
  // Pop-ups while browsing. At most one per visit; a closed pop-up stays away for a week.
  popups: {
    welcome: { enabled: false, scroll: 50, title: 'Een welkomstcadeau voor je eerste box', text: 'Laat je e-mailadres achter en we sturen je een code voor je eerste kurkenbox, plus cadeau-ideeën.' },
    quiz: { enabled: true, title: 'Voor wie is de box?' },
    helper: { enabled: true, seconds: 25 },
  },
  company: {
    name: 'Kurkverhaal',
    address: 'Landweerstraat-Zuid 147, 5349 AK Oss',
    kvk: '71584811',
    vat: 'NL858772693B01',
    email: 'info@kurkverhaal.nl',
    iban: '[IBAN]',
  },
};

module.exports = { defaultContent, defaultSettings, designProducts };
