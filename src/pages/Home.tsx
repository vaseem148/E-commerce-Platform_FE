import { Hero } from '@/components/home/Hero';
import { BrandMarquee } from '@/components/home/BrandMarquee';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { FeaturedProducts } from '@/components/home/FeaturedProducts';
import { ValueProps } from '@/components/home/ValueProps';
import { DealBanner } from '@/components/home/DealBanner';
import { Testimonials } from '@/components/home/Testimonials';
import { Newsletter } from '@/components/home/Newsletter';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

/**
 * Storefront landing page. Every section owns its own data fetching, loading
 * skeleton and failure path, so one slow endpoint never blocks the rest.
 */
export function Home() {
  useDocumentTitle();

  return (
    <>
      <Hero />
      <BrandMarquee />
      <CategoryGrid />
      <FeaturedProducts />
      <ValueProps />
      <DealBanner />
      <Testimonials />
      <Newsletter />
    </>
  );
}

export default Home;
