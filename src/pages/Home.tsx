import { useEffect } from 'react';
import { Hero } from '@/components/home/Hero';
import { BrandMarquee } from '@/components/home/BrandMarquee';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { FeaturedProducts } from '@/components/home/FeaturedProducts';
import { ValueProps } from '@/components/home/ValueProps';
import { DealBanner } from '@/components/home/DealBanner';
import { Testimonials } from '@/components/home/Testimonials';
import { Newsletter } from '@/components/home/Newsletter';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';

/**
 * Storefront landing page. Every section owns its own data fetching, loading
 * skeleton and failure path, so one slow endpoint never blocks the rest.
 */
export function Home() {
  useEffect(() => {
    document.title = `${APP_NAME} - ${APP_TAGLINE}`;
  }, []);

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
