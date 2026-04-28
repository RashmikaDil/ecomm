import HeroSlider from '@/components/HeroSlider';
import CategoryGrid from '@/components/CategoryGrid';
import { getTranslations } from 'next-intl/server';

export default async function Home() {
  const t = await getTranslations('Categories');

  const categories = [
    { title: t('graphicDesign'), path: '/services', image: 'https://images.unsplash.com/photo-1626785773985-9486c43494bb?q=80&w=800&auto=format&fit=crop' },
    { title: t('astrology'), path: '/services', image: 'https://images.unsplash.com/photo-1515206277636-6aa6ce3baafb?q=80&w=800&auto=format&fit=crop' },
    { title: t('crafts'), path: '/products?cat=crafts', image: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?q=80&w=800&auto=format&fit=crop' },
    { title: t('clothes'), path: '/products?cat=clothes', image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=800&auto=format&fit=crop' },
    { title: t('supplements'), path: '/adult-products', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=800&auto=format&fit=crop' }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <HeroSlider />
      
      <section className="py-24 px-4 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tighter">Our Core Categories</h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full" />
        </div>
        
        <CategoryGrid categories={categories} />
      </section>
    </div>
  );
}
