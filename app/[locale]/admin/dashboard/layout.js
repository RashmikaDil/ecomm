'use client';

import { useEffect, useState } from 'react';
import { useRouter } from '@/i18n/routing';
import AdminSidebar from '@/components/AdminSidebar';

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin');
    if (!isAdmin) {
      router.push('/admin');
    } else {
      setIsAuthenticated(true);
    }
  }, [router]);

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-gray-50 -mt-16">
      {/* Sidebar - fixed width */}
      <AdminSidebar />
      
      {/* Main Content - offset by sidebar width */}
      <div className="flex-1 ml-64 p-8">
        {children}
      </div>
    </div>
  );
}
