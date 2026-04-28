import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import ProductCard from '@/components/ProductCard';
import { PackageSearch } from 'lucide-react';

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const categoryFilter = params?.cat;

  let products = [];
  try {
    const productsRef = collection(db, 'products');
    let q;
    
    if (categoryFilter) {
      q = query(
        productsRef, 
        where('category', '==', categoryFilter),
        where('isAdult', '==', false)
      );
    } else {
      q = query(
        productsRef, 
        where('isAdult', '==', false)
      );
    }
    
    const querySnapshot = await getDocs(q);
    products = querySnapshot.docs.map(doc => {
      const data = doc.data();
      // Convert Firebase Timestamps to serializable strings
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || null,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() || null,
      };
    });

    // Client-side sort as fallback for index requirement if needed
    // but here we just show what we get.
  } catch (error) {
    console.error("Error fetching products:", error);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 font-sans">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-2">
            {categoryFilter ? `${categoryFilter.charAt(0).toUpperCase() + categoryFilter.slice(1)}` : 'Our Products'}
          </h1>
          <p className="text-slate-500 font-medium">Discover our handpicked premium selection.</p>
        </div>
        <div className="text-sm font-bold text-slate-400 bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
          Showing {products.length} products
        </div>
      </div>
      
      {products.length === 0 ? (
        <div className="py-24 text-center bg-slate-50 rounded-[3rem] border border-slate-100">
          <PackageSearch className="w-20 h-20 mx-auto text-slate-200 mb-6" />
          <h2 className="text-2xl font-black text-slate-900 mb-2">No products found</h2>
          <p className="text-slate-500 max-w-sm mx-auto">We couldn't find any products in this category at the moment. Please check back later!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
