'use client';

import { Link, usePathname, useRouter } from '@/i18n/routing';
import { 
  LayoutDashboard, 
  Package, 
  Briefcase, 
  ShoppingCart, 
  FolderTree, 
  LogOut,
  Image as ImageIcon
} from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    router.push('/admin');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Slideshow', path: '/admin/dashboard/slides', icon: ImageIcon },
    { name: 'Products', path: '/admin/dashboard/products', icon: Package },
    { name: 'Services', path: '/admin/dashboard/services', icon: Briefcase },
    { name: 'Categories', path: '/admin/dashboard/categories', icon: FolderTree },
    { name: 'Orders', path: '/admin/dashboard/orders', icon: ShoppingCart },
  ];

  return (
    <div className="w-64 bg-gray-900 min-h-screen fixed left-0 top-0 text-white flex flex-col">
      <div className="p-6">
        <h2 className="text-2xl font-bold tracking-tighter">PREMIUM ADMIN</h2>
        <p className="text-gray-400 text-sm mt-1">Management Panel</p>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-6">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                isActive 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-gray-300 hover:bg-red-500/10 hover:text-red-500 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
