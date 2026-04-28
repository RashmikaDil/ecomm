'use client';

import { Link } from '@/i18n/routing';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export default function CategoryGrid({ categories }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: 'spring',
        bounce: 0.2,
        duration: 0.7
      }
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
    >
      {categories.map((cat, idx) => (
        <motion.div key={idx} variants={itemVariants} className="h-full">
          <Link href={cat.path} className="group cursor-pointer block h-full">
            <div className="bg-white border border-slate-100 rounded-3xl p-6 h-full flex flex-col hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500">
              <div className="relative h-48 w-full rounded-2xl overflow-hidden mb-6 bg-slate-50">
                <img 
                  src={cat.image} 
                  alt={cat.title}
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
              <div className="flex items-center justify-between mt-auto">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
                  {cat.title}
                </h3>
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white text-slate-400 transition-colors duration-300">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}
