'use client';

import { useAuthStore } from '@/store/authStore';
import { Link, useRouter, usePathname } from '@/i18n/routing';
import { useEffect } from 'react';
import { 
  User, 
  ShoppingBag, 
  MapPin, 
  Settings, 
  LogOut, 
  LayoutDashboard,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function DashboardLayout({ children }) {
  const { user, profile, loading, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const menuItems = [
    { name: 'Overview', icon: LayoutDashboard, href: '/dashboard' },
    { name: 'Profile', icon: User, href: '/dashboard/profile' },
    { name: 'Orders', icon: ShoppingBag, href: '/dashboard/orders' },
    { name: 'Addresses', icon: MapPin, href: '/dashboard/address' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20 pt-10 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-3 mb-8 lg:mb-0">
            <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 p-6 border border-slate-100 overflow-hidden sticky top-24">
              <div className="flex flex-col items-center mb-8">
                <div className="w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center mb-4 relative overflow-hidden group">
                  {profile?.photoURL ? (
                    <img src={profile.photoURL || null} alt={profile.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-blue-600" />
                  )}
                  <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h2 className="font-black text-slate-900 text-lg text-center leading-tight">{profile?.name || 'User'}</h2>
                <p className="text-slate-400 text-sm font-medium">{profile?.email}</p>
              </div>

              <nav className="space-y-2">
                {menuItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center justify-between px-4 py-3 rounded-2xl transition-all group ${
                        isActive 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                        : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'}`} />
                        <span className="font-bold">{item.name}</span>
                      </div>
                      {isActive && <ChevronRight className="w-4 h-4" />}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-8 pt-8 border-t border-slate-100">
                <button
                  onClick={() => logout()}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-500 hover:bg-red-50 transition-all group"
                >
                  <LogOut className="w-5 h-5 text-red-400 group-hover:text-red-500" />
                  <span className="font-bold">Logout</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}
