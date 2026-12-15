import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollReveal from '@/components/ScrollReveal';
import IntroLoader from '@/components/IntroLoader';
import Popups from '@/components/Popups';
import { getContent, getSettings, tagSlug } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }) {
  const [content, settings] = await Promise.all([getContent(), getSettings()]);
  const occasions = (content.gifts || []).map((name) => ({ name, slug: tagSlug(name) }));
  return (
    <>
      <IntroLoader />
      <Header announcement={content.announcement?.text} />
      <main>{children}</main>
      <Footer content={content} />
      <ScrollReveal />
      <Popups config={{ ...settings.popups }} occasions={occasions} />
    </>
  );
}
