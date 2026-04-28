'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert } from 'lucide-react';

export default function AgeVerificationGate({ children }) {
  const [isVerified, setIsVerified] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);
  const t = useTranslations('Gate');
  const router = useRouter();

  useEffect(() => {
    const verified = localStorage.getItem('isAdult18');
    if (verified === 'true') {
      setIsVerified(true);
    }
    setHasChecked(true);
  }, []);

  const handleVerify = (status) => {
    if (status) {
      localStorage.setItem('isAdult18', 'true');
      setIsVerified(true);
    } else {
      router.push('/');
    }
  };

  if (!hasChecked) return null;

  return (
    <>
      <AnimatePresence>
        {!isVerified && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} 
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-2xl max-w-md w-full p-8 text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('title')}</h2>
              <p className="text-gray-600 mb-8">{t('message')}</p>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => handleVerify(true)}
                  className="w-full py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-colors"
                >
                  {t('yes')}
                </button>
                <button 
                  onClick={() => handleVerify(false)}
                  className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                >
                  {t('no')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {isVerified && children}
    </>
  );
}
