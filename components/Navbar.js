'use client';

import { Link, usePathname } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import LanguageSwitcher from './LanguageSwitcher';
import { ShoppingCart, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { motion, AnimatePresence } from 'framer-motion';
import { User, LogIn } from 'lucide-react';

export default function Navbar() {
  const t = useTranslations('Navigation');
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cartItems = useCartStore((state) => state.items);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const { user, profile } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const navLinks = [
    { name: t('home'), path: '/' },
    { name: t('services'), path: '/services' },
    { name: t('products'), path: '/products' },
    { name: t('adultProducts'), path: '/adult-products', className: 'text-red-500 font-bold' },
    { name: t('about'), path: '/about' },
    { name: t('contact'), path: '/contact' },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-40 bg-white border-b border-gray-200 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-12">
            <div className="flex-shrink-0 flex items-center">
              <Link href="/" className="text-2xl font-black tracking-tighter text-gray-900 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                PREMIUM
              </Link>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-10 items-center">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`text-sm font-semibold hover:text-blue-600 transition-colors uppercase tracking-wide ${link.className || 'text-gray-800'}`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <LanguageSwitcher />
              <Link href="/cart" className="relative text-gray-800 hover:text-blue-600 transition-transform hover:scale-110 active:scale-95 duration-200">
                <ShoppingCart className="w-6 h-6" />
                {mounted && cartCount > 0 && (
                  <motion.span 
                    initial={{ scale: 0 }} 
                    animate={{ scale: 1 }} 
                    className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full min-w-[1.25rem] h-5 flex items-center justify-center font-bold px-1"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </Link>

              {user ? (
                <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 rounded-full border border-slate-200 transition-all">
                  <div className="w-7 h-7 bg-blue-600 text-white rounded-full flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-bold text-slate-700">{profile?.name?.split(' ')[0] || 'User'}</span>
                </Link>
              ) : (
                <Link href="/login" className="flex items-center gap-2 px-5 py-2 bg-slate-900 text-white rounded-full hover:bg-slate-800 transition-all text-sm font-bold shadow-lg shadow-slate-900/10">
                  <LogIn className="w-4 h-4" />
                  <span>{t('login') || 'Login'}</span>
                </Link>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center space-x-5">
              <LanguageSwitcher />
              <Link href="/cart" className="relative text-gray-800 hover:text-blue-600">
                <ShoppingCart className="w-6 h-6" />
                {mounted && cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] rounded-full min-w-[1rem] h-4 flex items-center justify-center font-bold px-1">
                    {cartCount}
                  </span>
                )}
              </Link>
              <button 
                onClick={() => setIsOpen(true)} 
                className="text-gray-800 p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Menu className="w-7 h-7" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Operative Side Bar (Mobile Drawer) */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 md:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              className="fixed top-0 right-0 w-[80%] max-w-sm h-full bg-white shadow-2xl z-50 md:hidden flex flex-col pt-6 pb-8 px-6"
            >
              <div className="flex justify-between items-center mb-10 border-b border-gray-100 pb-4">
                <span className="text-xl font-black tracking-tighter text-gray-900">MENU</span>
                <button 
                  onClick={() => setIsOpen(false)} 
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-800" />
                </button>
              </div>

              <div className="flex flex-col space-y-6 flex-grow">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    href={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`text-2xl font-bold transition-colors ${link.className || 'text-gray-800 hover:text-blue-600'}`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>

              <div className="mt-auto border-t border-gray-100 pt-6 space-y-4">
                {user ? (
                  <Link 
                    href="/dashboard" 
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between w-full p-4 bg-slate-50 rounded-2xl border border-slate-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center">
                        <User className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-slate-900">{profile?.name || 'My Dashboard'}</span>
                    </div>
                  </Link>
                ) : (
                  <Link 
                    href="/login" 
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-2 w-full p-4 bg-slate-900 text-white rounded-2xl font-bold"
                  >
                    <LogIn className="w-5 h-5" />
                    <span>Login / Signup</span>
                  </Link>
                )}
                
                <p className="text-sm text-gray-500 pt-2">Select Language</p>
                <div className="bg-gray-50 rounded-xl p-4 inline-block">
                  <LanguageSwitcher />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
