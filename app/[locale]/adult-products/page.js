import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import ProductCard from '@/components/ProductCard';
import AgeVerificationGate from '@/components/AgeVerificationGate';
import { PackageSearch, ShieldAlert } from 'lucide-react';

export default async function AdultProductsPage() {
  let products = [];
  try {
    const q = query(
      collection(db, 'products'),
      where('isAdult', '==', true)
    );
    
    const querySnapshot = await getDocs(q);
    products = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || null,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() || null,
      };
    });
  } catch (error) {
    console.error("Error fetching adult products:", error);
  }

  return (
    <AgeVerificationGate>
      <div className="max-w-7xl mx-auto px-4 py-20 font-sans">
        <div className="bg-slate-900 text-white rounded-[3rem] p-10 mb-16 relative overflow-hidden shadow-2xl">
           <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                 <ShieldAlert className="w-6 h-6 text-red-500" />
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-red-500">Restricted Access</span>
              </div>
              <h1 className="text-5xl font-black tracking-tighter mb-4">Adult Selection</h1>
              <p className="text-slate-400 font-medium max-w-lg leading-relaxed">
                Premium wellness blends and supplements designed exclusively for adults. 
                Age verification is strictly enforced for these products.
              </p>
           </div>
           
           <div className="absolute top-1/2 right-[10%] -translate-y-1/2 hidden md:block">
              <span className="text-[12rem] font-black text-white/[0.03] leading-none select-none">18+</span>
           </div>
        </div>

        {products.length === 0 ? (
          <div className="py-24 text-center bg-slate-50 rounded-[3rem] border border-slate-100">
            <PackageSearch className="w-20 h-20 mx-auto text-slate-200 mb-6" />
            <h2 className="text-2xl font-black text-slate-900 mb-2">No products available</h2>
            <p className="text-slate-500 max-w-sm mx-auto">Our adult-restricted inventory is currently being restocked. Please check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </AgeVerificationGate>
  );
}
