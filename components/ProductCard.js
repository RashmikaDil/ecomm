'use client';

import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { useCartStore } from '@/store/cartStore';
import { ShoppingBag, ArrowUpRight, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

export default function ProductCard({ product }) {
  const t = useTranslations('Categories');
  const addItem = useCartStore((state) => state.addItem);
  const [isAdding, setIsAdding] = useState(false);
  
  const hasOptions = product.variants?.length > 0 || product.category === 'clothes';

  return (
    <div className="group bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 flex flex-col h-full font-sans relative">
      <Link href={`/products/${product.id}`} className="block relative aspect-[4/5] overflow-hidden bg-slate-50">
        <img 
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop'} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
        
        {product.isAdult && (
           <span className="absolute top-4 left-4 px-3 py-1 bg-red-600 text-white text-[8px] font-black uppercase tracking-widest rounded-full shadow-lg">18+</span>
        )}
        
        <div className="absolute bottom-4 right-4 translate-y-12 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
           <div className="bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-xl text-slate-900">
              <ArrowUpRight className="w-5 h-5" />
           </div>
        </div>
      </Link>

      <div className="p-6 flex flex-col flex-grow">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest px-2 py-0.5 bg-blue-50 rounded-md shrink-0">
               {product.category}
            </span>
            {product.variants?.length > 0 && (
              <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md uppercase tracking-widest">
                {product.variants.length} Variants
              </span>
            )}
          </div>
          <Link href={`/products/${product.id}`}>
            <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors leading-tight line-clamp-1">
              {product.name}
            </h3>
          </Link>
        </div>

        {product.customBtnLabel && product.customBtnLink && (
           <div className="mb-6">
              <a 
                href={product.customBtnLink.startsWith('http') ? product.customBtnLink : `https://${product.customBtnLink}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all active:scale-95 shadow-xl shadow-slate-900/20"
                onClick={(e) => e.stopPropagation()}
              >
                {product.customBtnLabel}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
           </div>
        )}

        <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Starting at</span>
            <span className="text-xl font-black text-slate-900 tracking-tighter">
              Rs. {product.price.toLocaleString()}
            </span>
          </div>
          
          {hasOptions ? (
             <Link 
               href={`/products/${product.id}`}
               className="p-4 bg-slate-50 text-slate-900 rounded-2xl hover:bg-slate-900 hover:text-white transition-all shadow-sm active:scale-95"
             >
               <ArrowUpRight className="w-5 h-5" />
             </Link>
          ) : (
             <button 
               onClick={(e) => {
                 e.preventDefault();
                 addItem(product);
                 setIsAdding(true);
                 setTimeout(() => setIsAdding(false), 2000);
               }}
               disabled={isAdding}
               className={`p-4 rounded-2xl transition-all shadow-xl active:scale-95 flex items-center justify-center overflow-hidden h-12 w-12 ${
                 isAdding ? 'bg-emerald-600 text-white shadow-emerald-200' : 'bg-slate-900 text-white hover:bg-blue-600 shadow-slate-900/10'
               }`}
             >
               <AnimatePresence mode="wait">
                 {isAdding ? (
                   <motion.div
                     key="check"
                     initial={{ scale: 0.5, opacity: 0 }}
                     animate={{ scale: 1, opacity: 1 }}
                     exit={{ scale: 0.5, opacity: 0 }}
                   >
                     <Check className="w-5 h-5" />
                   </motion.div>
                 ) : (
                   <motion.div
                     key="bag"
                     initial={{ scale: 0.5, opacity: 0 }}
                     animate={{ scale: 1, opacity: 1 }}
                     exit={{ scale: 0.5, opacity: 0 }}
                   >
                     <ShoppingBag className="w-5 h-5" />
                   </motion.div>
                 )}
               </AnimatePresence>
             </button>
          )}
        </div>
      </div>
    </div>
  );
}
