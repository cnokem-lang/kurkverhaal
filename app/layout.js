import '@fontsource-variable/bodoni-moda/standard.css';
import '@fontsource-variable/figtree';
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
