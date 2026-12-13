import './globals.css';
import { siteUrl } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'Kurkverhaal · Gepersonaliseerde kurkenbox, handgemaakt', template: '%s · Kurkverhaal' },
  description: 'Houten kurkenbox met jullie namen, datum of logo. Met de hand gemaakt in Brabant van FSC-hout. Gratis verzending in Nederland.',
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  openGraph: { images: ['/og-image.png'], locale: 'nl_NL', type: 'website' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
