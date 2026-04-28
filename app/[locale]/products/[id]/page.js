'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, limit, getDocs } from 'firebase/firestore';
import { useCartStore } from '@/store/cartStore';
import ProductCard from '@/components/ProductCard';
import { ChevronRight, ShoppingBag, CheckCircle2, Ruler, Layers, ArrowLeft, Truck, ShieldCheck, RefreshCcw, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useRouter } from '@/i18n/routing';
import { use } from 'react';

export default function ProductDetailPage({ params }) {
  const { id } = use(params);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [mainImage, setMainImage] = useState(null);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [isAdding, setIsAdding] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const addItem = useCartStore((state) => state.addItem);
  const router = useRouter();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProduct({ id: docSnap.id, ...data });
          setMainImage(data.images?.[0] || '');
          setCurrentPrice(data.price || 0);
          
          // Fetch Related Products
          fetchRelated(data.category, docSnap.id);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchRelated = async (category, currentId) => {
      try {
        setRelatedLoading(true);
        const q = query(
          collection(db, 'products'),
          where('category', '==', category),
          limit(5)
        );
        const querySnapshot = await getDocs(q);
        const products = querySnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(p => p.id !== currentId)
          .slice(0, 4);
        setRelatedProducts(products);
      } catch (error) {
        console.error("Error fetching related products:", error);
      } finally {
        setRelatedLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (selectedVariant) {
      if (selectedVariant.image) {
        setMainImage(selectedVariant.image);
      }
      if (selectedVariant.price) {
        setCurrentPrice(selectedVariant.price);
      }
    } else if (product) {
      setMainImage(product.images?.[0] || '');
      setCurrentPrice(product.price);
    }
  }, [selectedVariant, product]);

  const handleAddToCart = () => {
    if (product.category === 'clothes' && product.sizes?.length > 0 && !selectedSize) {
      alert("Please select a size");
      return;
    }
    
    addItem(product, selectedVariant, selectedSize);
    setIsAdding(true);
    setTimeout(() => setIsAdding(false), 2000);
    // Removed router.push('/cart') as requested
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-black text-slate-900 mb-4">Product Not Found</h1>
        <Link href="/products" className="text-blue-600 font-bold hover:underline">Return to Shop</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 md:py-24 font-sans">
      <Link href="/products" className="inline-flex items-center gap-2 text-slate-400 font-bold hover:text-slate-900 transition-colors mb-12 group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Collection
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Gallery */}
        <div className="space-y-6">
          <div className="aspect-[4/5] rounded-[3rem] overflow-hidden bg-slate-50 border border-slate-100 shadow-2xl relative">
            <motion.img 
              key={mainImage}
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              src={mainImage || null} 
              alt={product.name} 
              className="w-full h-full object-cover" 
            />
            {product.isAdult && (
              <div className="absolute top-6 left-6 px-4 py-2 bg-red-600 text-white rounded-full text-xs font-black uppercase tracking-widest shadow-lg">
                18+ Restricted
              </div>
            )}
          </div>
          
          {product.images?.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-4 px-2">
              {product.images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => {
                    setMainImage(img);
                    setSelectedVariant(null);
                  }}
                  className={`w-24 h-24 shrink-0 rounded-2xl overflow-hidden border-2 transition-all ${
                    mainImage === img ? 'border-blue-600 scale-105 shadow-lg' : 'border-slate-100 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img || null} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">
                {product.category}
              </span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-400 font-bold text-sm">Official Premium Store</span>
            </div>
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-4 leading-none text-balance">
              {product.name}
            </h1>
            <p className="text-2xl font-black text-slate-900 mb-6">
              USD {currentPrice.toLocaleString()}
            </p>
            <p className="text-slate-500 font-medium leading-relaxed max-w-lg">
              {product.description}
            </p>
          </div>

          {/* Global Sizes for Clothes */}
          {product.category === 'clothes' && product.sizes?.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-slate-400 uppercase text-[10px] font-black tracking-widest">
                <Ruler className="w-3.5 h-3.5" /> Select Size
              </div>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-14 h-14 rounded-2xl font-black transition-all border text-sm flex items-center justify-center ${
                      selectedSize === size
                      ? 'bg-blue-600 text-white border-blue-600 shadow-lg'
                      : 'bg-white text-slate-600 border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-slate-400 uppercase text-[10px] font-black tracking-widest">
                <Layers className="w-3.5 h-3.5" /> Select Variant
              </div>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((v, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedVariant(v);
                    }}
                    className={`px-6 py-4 rounded-2xl font-black transition-all border flex flex-col items-start ${
                      selectedVariant?.name === v.name
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xl'
                      : 'bg-white text-slate-900 border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <span className="text-sm">{v.name}</span>
                    <span className={`text-[10px] mt-1 ${selectedVariant?.name === v.name ? 'text-slate-300' : 'text-slate-400'}`}>
                      USD {v.price?.toLocaleString()}
                    </span>
                  </button>
                ))}
                <button
                  onClick={() => setSelectedVariant(null)}
                  className={`px-6 py-4 rounded-2xl font-black transition-all border text-sm ${
                    !selectedVariant
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xl'
                    : 'bg-white text-slate-900 border-slate-100 hover:border-slate-200'
                  }`}
                >
                  Base Model
                </button>
              </div>
            </div>
          )}

          <div className="pt-8 flex flex-col sm:flex-row gap-4">
             <button 
               onClick={handleAddToCart}
               disabled={isAdding}
               className={`flex-1 py-5 rounded-[2rem] font-black text-lg transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3 overflow-hidden relative ${
                 isAdding ? 'bg-emerald-600 text-white shadow-emerald-200' : 'bg-slate-900 text-white shadow-slate-900/20 hover:bg-slate-800'
               }`}
             >
               <AnimatePresence mode="wait">
                 {isAdding ? (
                   <motion.div
                     key="added"
                     initial={{ y: 20, opacity: 0 }}
                     animate={{ y: 0, opacity: 1 }}
                     exit={{ y: -20, opacity: 0 }}
                     className="flex items-center gap-3"
                   >
                     <CheckCircle2 className="w-6 h-6" />
                     <span>Added Successfully</span>
                   </motion.div>
                 ) : (
                   <motion.div
                     key="add"
                     initial={{ y: 20, opacity: 0 }}
                     animate={{ y: 0, opacity: 1 }}
                     exit={{ y: -20, opacity: 0 }}
                     className="flex items-center gap-3"
                   >
                     <ShoppingBag className="w-6 h-6" />
                     <span>Add to Bag</span>
                   </motion.div>
                 )}
               </AnimatePresence>
             </button>
          </div>

          {product.customBtnLabel && product.customBtnLink && (
             <div className="pt-2">
                <a 
                  href={product.customBtnLink.startsWith('http') ? product.customBtnLink : `https://${product.customBtnLink}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 px-10 py-5 bg-white text-slate-900 border-2 border-slate-100 rounded-[2.5rem] font-black uppercase tracking-widest text-xs hover:border-slate-900 transition-all active:scale-95 shadow-sm"
                >
                  {product.customBtnLabel}
                  <ArrowUpRight className="w-5 h-5" />
                </a>
             </div>
          )}

          <div className="pt-8 grid grid-cols-2 gap-4">
            <div className="p-4 bg-emerald-50 rounded-2xl flex items-center gap-3 border border-emerald-100">
               <Truck className="w-5 h-5 text-emerald-600" />
               <span className="text-xs font-black text-emerald-700 uppercase tracking-tight">Express Shipping</span>
            </div>
            <div className="p-4 bg-blue-50 rounded-2xl flex items-center gap-3 border border-blue-100">
               <ShieldCheck className="w-5 h-5 text-blue-600" />
               <span className="text-xs font-black text-blue-700 uppercase tracking-tight">Genuine Product</span>
            </div>
          </div>

          {/* Extra Info Tabs/Accordion Style */}
          <div className="pt-10 space-y-6 border-t border-slate-100">
             <div className="flex items-center gap-4 group cursor-help">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                   <RefreshCcw className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                </div>
                <div>
                   <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Easy Returns</h4>
                   <p className="text-xs text-slate-500 font-medium font-sans">Return within 30 days for a full refund.</p>
                </div>
             </div>
             <div className="flex items-center gap-4 group cursor-help">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-emerald-50 transition-colors">
                   <Star className="w-5 h-5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                </div>
                <div>
                   <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Premium Quality</h4>
                   <p className="text-xs text-slate-500 font-medium font-sans">Our products meet the highest industry standards.</p>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <div className="mt-32 pt-20 border-t border-slate-100">
         <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
               <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">You Might Also Like</h2>
               <p className="text-slate-500 font-medium font-sans">Handpicked related products from the {product.category} collection.</p>
            </div>
            <Link href="/products" className="text-blue-600 font-black text-sm hover:underline flex items-center gap-1 group">
               View All Collection <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
         </div>

         {relatedLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
               {[1,2,3,4].map(i => (
                  <div key={i} className="aspect-[4/5] rounded-[2.5rem] bg-slate-100 animate-pulse" />
               ))}
            </div>
         ) : relatedProducts.length === 0 ? (
            <div className="py-20 text-center bg-slate-50 rounded-[3rem] border border-slate-100">
               <p className="text-slate-400 font-bold italic">No other products found in this category yet.</p>
            </div>
         ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
               {relatedProducts.map(p => (
                  <ProductCard key={p.id} product={p} />
               ))}
            </div>
         )}
      </div>
    </div>
  );
}
