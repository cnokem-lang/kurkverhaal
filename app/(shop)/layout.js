import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollReveal from '@/components/ScrollReveal';
import IntroLoader from '@/components/IntroLoader';
import { getContent } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }) {
  const content = await getContent();
  return (
    <>
      <IntroLoader />
      <Header announcement={content.announcement?.text} />
      <main>{children}</main>
      <Footer content={content} />
      <ScrollReveal />
    </>
  );
}
