'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, orderBy, query, limit } from 'firebase/firestore';
import { Users, Package, ShoppingCart, DollarSign, Clock, CheckCircle, PackageSearch, ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { motion } from 'framer-motion';

export default function AdminDashboard() {
  const [stats, setStats] = useState([
    { name: 'Total Revenue', value: 'Rs. 0', icon: DollarSign, color: 'bg-emerald-100 text-emerald-600' },
    { name: 'Total Orders', value: '0', icon: ShoppingCart, color: 'bg-blue-100 text-blue-600' },
    { name: 'Total Products', value: '0', icon: Package, color: 'bg-purple-100 text-purple-600' },
    { name: 'Total Users', value: '0', icon: Users, color: 'bg-orange-100 text-orange-600' },
  ]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch Products
        const productsSnap = await getDocs(collection(db, 'products'));
        const productCount = productsSnap.size;

        // 2. Fetch Users
        const usersSnap = await getDocs(collection(db, 'users'));
        const userCount = usersSnap.size;

        // 3. Fetch Orders
        const ordersSnap = await getDocs(collection(db, 'orders'));
        const orderCount = ordersSnap.size;
        
        let totalRevenue = 0;
        const ordersList = [];
        
        const allOrders = ordersSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date()
        })).sort((a,b) => b.createdAt - a.createdAt);

        allOrders.forEach(order => {
          totalRevenue += order.totalAmount || 0;
          if (ordersList.length < 5) {
            ordersList.push(order);
          }
        });

        setStats([
          { name: 'Total Revenue', value: `Rs. ${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'bg-emerald-100 text-emerald-600' },
          { name: 'Total Orders', value: orderCount.toLocaleString(), icon: ShoppingCart, color: 'bg-blue-100 text-blue-600' },
          { name: 'Total Products', value: productCount.toLocaleString(), icon: Package, color: 'bg-purple-100 text-purple-600' },
          { name: 'Total Users', value: userCount.toLocaleString(), icon: Users, color: 'bg-orange-100 text-orange-600' },
        ]);
        
        setRecentOrders(ordersList);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8 font-sans">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 mb-2">Dashboard Overview</h1>
          <p className="text-slate-500 font-medium">Real-time performance metrics for your store.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-6 rounded-[2rem] shadow-xl shadow-slate-200/40 border border-slate-100 group hover:border-blue-200 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-4 rounded-2xl ${stat.color} shadow-sm`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
              <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">{stat.name}</p>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
            </motion.div>
          );
        })}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            Recent Orders
          </h2>
          <Link href="/admin/dashboard/orders" className="text-blue-600 font-bold text-sm hover:underline flex items-center gap-1">
             Manage All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        
        <div className="overflow-x-auto">
          {loading ? (
             <div className="p-20 flex justify-center">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
             </div>
          ) : recentOrders.length === 0 ? (
            <div className="p-20 text-center text-slate-400">
               <PackageSearch className="w-16 h-16 mx-auto mb-4 opacity-20" />
               <p className="font-bold">No orders yet.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <th className="px-8 py-4">Order ID</th>
                  <th className="px-8 py-4">Date</th>
                  <th className="px-8 py-4">Items</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5 font-bold text-slate-900">{order.orderNumber}</td>
                    <td className="px-8 py-5 text-slate-500 font-medium">{order.createdAt.toLocaleDateString()}</td>
                    <td className="px-8 py-5">
                       <div className="flex -space-x-2">
                          {order.items?.slice(0, 3).map((item, i) => (
                            <div key={i} className="w-8 h-8 rounded-lg overflow-hidden border-2 border-white ring-1 ring-slate-100">
                               <img src={item.image || null} alt="" className="w-full h-full object-cover" />
                            </div>
                          ))}
                          {order.items?.length > 3 && (
                            <div className="w-8 h-8 rounded-lg bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-500">
                               +{order.items.length - 3}
                            </div>
                          )}
                       </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 w-fit ${
                        order.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                      }`}>
                        {order.status === 'Completed' ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        {order.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 font-black text-slate-900 text-right">Rs. {order.totalAmount?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
