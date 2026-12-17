import HeroSlider from '../components/home/HeroSlider';
import {
  TrustStrip, CategoryShowcase, ProductSection, SpecialOffers, WhyChooseUs, Newsletter,
} from '../components/home/HomeSections';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { catalogApi } from '../services';

export default function Home() {
  useDocumentTitle();
  const banners = useAsync(() => catalogApi.banners(), []);
  const categories = useAsync(() => catalogApi.categories(), []);

  return (
    <>
      <HeroSlider banners={banners.data} loading={banners.loading} />
      <TrustStrip />
      <CategoryShowcase tree={categories.data || []} />
      <ProductSection
        className="section--grey"
        eyebrow="Most loved"
        title="Trending Now"
        subtitle="Our best-selling pieces this season."
        params={{ sort: 'popular' }}
        action={{ label: 'View all', to: '/shop?sort=popular' }}
      />
      <SpecialOffers />
      <ProductSection
        eyebrow="Just in"
        title="New Arrivals"
        subtitle="The latest additions to our collection."
        params={{ newArrival: 'true', sort: 'newest' }}
        action={{ label: 'View all', to: '/shop?sort=newest' }}
      />
      <WhyChooseUs />
      <Newsletter />
    </>
  );
}
