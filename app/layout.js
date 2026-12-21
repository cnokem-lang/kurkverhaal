import '@fontsource-variable/bodoni-moda/standard.css';
import '@fontsource-variable/figtree';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/josefin-sans/latin-300.css';
import '@fontsource/oswald/latin-600.css';
import '@fontsource/anton/latin-400.css';
import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/dancing-script/latin-700.css';
import '@fontsource/playfair-display/latin-700.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/italiana/latin-400.css';
import '@fontsource/archivo-black/latin-400.css';
import '@fontsource/pacifico/latin-400.css';
import './globals.css';
import { siteUrl } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'Kurkverhaal · Gepersonaliseerde kurkenbox, handgemaakt', template: '%s · Kurkverhaal' },
  description: 'Houten kurkenbox met jullie namen, datum of logo. Met de hand gemaakt in Brabant van FSC-hout. Gratis verzending in Nederland.',
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
  openGraph: { images: ['/og-image.png'], locale: 'nl_NL', type: 'website' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
