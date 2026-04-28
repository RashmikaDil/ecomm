'use client';

import { useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Link } from '@/i18n/routing';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';

export default function HeroSlider() {
  const locale = useLocale();
  const [current, setCurrent] = useState(0);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const q = query(collection(db, 'slides'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a,b) => a.order - b.order);
        if (data.length === 0) {
          setSlides([
            {
              id: 'sample-1',
              titleEn: 'Next-Gen Technologies\nFor Your Lifestyle',
              titleSi: 'ඔබේ ජීවන රටාව සඳහා\nඊළඟ පරම්පරාවේ තාක්ෂණය',
              subtitleEn: 'Discover our premium collection of smart devices and electronics designed to elevate your everyday experiences.',
              subtitleSi: 'ඔබගේ එදිනෙදා අත්දැකීම් ඉහළ නැංවීමට සැලසුම් කර ඇති අපගේ උසස් තත්ත්වයේ ස්මාර්ට් උපාංග සහ ඉලෙක්ට්‍රොනික උපකරණ එකතුව සොයා ගන්න.',
              image: 'https://images.unsplash.com/photo-1550009158-9fdf6c8bea01?auto=format&fit=crop&q=80&w=1200'
            },
            {
              id: 'sample-2',
              titleEn: 'Immersive Audio\nUncompromised Quality',
              titleSi: 'ගිලී යන ශ්‍රව්‍ය අත්දැකීමක්\nඋසස් තත්ත්වයේ ශබ්ද',
              subtitleEn: 'Experience crystal clear sound with our latest range of noise-cancelling headphones and wireless earbuds.',
              subtitleSi: 'අපගේ නවතම ශබ්දය අවලංගු කිරීමේ හෙඩ්ෆෝන් සහ රැහැන් රහිත ඉයර්බඩ් සමඟ පැහැදිලි ශබ්දයක් අත්විඳින්න.',
              image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=1200'
            },
            {
              id: 'sample-3',
              titleEn: 'Smart Computing\nMaximum Performance',
              titleSi: 'ස්මාර්ට් පරිගණකකරණය\nඋපරිම ක්‍රියාකාරිත්වය',
              subtitleEn: 'Power through your tasks with our cutting-edge laptops and powerful desktop workstations.',
              subtitleSi: 'අපගේ අති නවීන ලැප්ටොප් සහ බලවත් ඩෙස්ක්ටොප් එකතුව සමඟින් ඔබගේ කාර්යයන් වඩාත් කාර්යක්ෂම කරන්න.',
              image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&q=80&w=1200'
            }
          ]);
        } else {
          setSlides(data);
        }
      } catch (error) {
        console.error("Error fetching slides:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSlides();
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length, current]);

  const nextSlide = () => {
    setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  if (loading) {
    return <div className="w-full bg-slate-50 h-[40vh] min-h-[400px]" />;
  }

  // Graceful fallback if no slides exist
  if (slides.length === 0) {
    return (
      <div className="w-full bg-slate-50 pb-16 pt-32 lg:pt-40 lg:pb-32 text-center text-gray-400">
        <p>No slides available. Please configure slides in the Admin Dashboard.</p>
      </div>
    );
  }

  const currentSlide = slides[current];
  const title = locale === 'si' ? currentSlide.titleSi : currentSlide.titleEn;
  const subtitle = locale === 'si' ? currentSlide.subtitleSi : currentSlide.subtitleEn;

  return (
    <div className="w-full bg-slate-50 overflow-hidden relative pb-16 pt-16 lg:pt-20 lg:pb-32">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[50%] h-[50%] bg-blue-100 rounded-full blur-[120px] opacity-60" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-purple-100 rounded-full blur-[100px] opacity-60" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          
          <div className="flex flex-col justify-center min-h-[500px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide.id}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={{
                  initial: { opacity: 0 },
                  animate: { opacity: 1, transition: { staggerChildren: 0.1 } },
                  exit: { opacity: 0, transition: { duration: 0.3 } }
                }}
                className="flex flex-col items-start text-left"
              >
                <motion.div 
                  variants={{
                    initial: { opacity: 0, y: 10 },
                    animate: { opacity: 1, y: 0 }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm border border-gray-100 text-sm font-semibold text-blue-600 mb-8"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{locale === 'si' ? 'වාරික අත්දැකීමක්' : 'Premium Experience'}</span>
                </motion.div>
                
                <motion.h1 
                  variants={{
                    initial: { opacity: 0, y: 30, filter: "blur(10px)" },
                    animate: { opacity: 1, y: 0, filter: "blur(0px)" }
                  }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="text-5xl lg:text-7xl font-black text-slate-900 mb-6 tracking-tight leading-[1.1]"
                >
                  {title}
                </motion.h1>
                
                <motion.p
                  variants={{
                    initial: { opacity: 0, y: 20 },
                    animate: { opacity: 1, y: 0 }
                  }}
                  transition={{ duration: 0.6 }}
                  className="text-lg lg:text-xl text-slate-600 mb-10 max-w-xl leading-relaxed whitespace-pre-wrap min-h-[4.5em]"
                >
                  {subtitle}
                </motion.p>

                <motion.div 
                  variants={{
                    initial: { opacity: 0, scale: 0.9 },
                    animate: { opacity: 1, scale: 1 }
                  }}
                  className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
                >
                  <Link
                    href="/products"
                    className="group flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all hover:shadow-lg hover:shadow-slate-900/20 active:scale-95"
                  >
                    {locale === 'si' ? 'දැන් සාප්පු යන්න' : 'Shop Now'}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  {currentSlide.btnLabelEn && currentSlide.btnLink ? (
                    <a
                      href={currentSlide.btnLink.startsWith('http') ? currentSlide.btnLink : `https://${currentSlide.btnLink}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center px-8 py-4 bg-white text-slate-900 font-bold rounded-2xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all active:scale-95 shadow-sm gap-2"
                    >
                      {locale === 'si' ? (currentSlide.btnLabelSi || currentSlide.btnLabelEn) : currentSlide.btnLabelEn}
                      <ArrowRight className="w-4 h-4 text-blue-600" />
                    </a>
                  ) : (
                    <Link
                      href="/services"
                      className="flex items-center justify-center px-8 py-4 bg-white text-slate-900 font-bold rounded-2xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all active:scale-95 shadow-sm"
                    >
                      {locale === 'si' ? 'සේවා බලන්න' : 'View Services'}
                    </Link>
                  )}
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Column: Image Slider */}
          <div className="relative h-[400px] lg:h-[600px] w-full max-w-lg mx-auto lg:max-w-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={`img-${currentSlide.id}`}
                initial={{ opacity: 0, scale: 1.1, rotate: 1 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9, rotate: -1 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-slate-300/50 border-8 border-white bg-white"
              >
                <img 
                  src={currentSlide.image} 
                  alt="Hero Showcase" 
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            {slides.length > 1 && (
              <>
                <button
                  onClick={prevSlide}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-2xl bg-white/80 backdrop-blur-md border border-white/20 shadow-lg text-slate-900 hover:bg-white hover:scale-110 transition-all z-30 active:scale-95"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={nextSlide}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-2xl bg-white/80 backdrop-blur-md border border-white/20 shadow-lg text-slate-900 hover:bg-white hover:scale-110 transition-all z-30 active:scale-95"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            {/* Floating Context Nav */}
            {slides.length > 1 && (
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-md px-6 py-4 rounded-full shadow-xl border border-white/20 flex gap-4 z-20">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrent(index)}
                    className={`transition-all duration-300 rounded-full h-2.5 ${
                      current === index 
                        ? 'w-8 bg-blue-600' 
                        : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
