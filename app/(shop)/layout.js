import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollReveal from '@/components/ScrollReveal';
import IntroLoader from '@/components/IntroLoader';
import Magnetic from '@/components/Magnetic';
import FloatingBox from '@/components/FloatingBox';
import Popups from '@/components/Popups';
import { getContent, getSettings, getCatalog, tagSlug, occasions as occasionList } from '@/lib/site';

const OCC_PHOTOS = { bruiloft: '/photos/bruiloft.jpg', jubileum: '/photos/jubileum.jpg', kerst: '/photos/kerst.jpg', relatiegeschenk: '/photos/relatiegeschenk.jpg', samenwonen: '/photos/woonkamer.jpg', verjaardag: '/products/kurkenbox-2.jpg' };

export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }) {
  const [content, settings, catalog] = await Promise.all([getContent(), getSettings(), getCatalog()]);
  const menuOcc = occasionList(content.gifts, catalog).filter((o) => o.count).map((o) => ({ name: o.name, slug: o.slug, count: o.count, photo: OCC_PHOTOS[o.slug] || o.image }));
  const occasions = (content.gifts || []).map((name) => ({ name, slug: tagSlug(name) }));
  return (
    <>
      <IntroLoader />
      <div className="kv-stage">
        <Header announcement={content.announcement?.text} occasions={menuOcc} />
        <main>{children}</main>
        <Footer content={content} />
      </div>
      <ScrollReveal />
      <Magnetic />
      <FloatingBox />
      <Popups config={{ ...settings.popups }} occasions={occasions} />
    </>
  );
}
