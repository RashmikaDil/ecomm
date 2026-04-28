'use client';

import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { ShoppingBag, Search, Filter, PackageOpen, ChevronRight, Clock, CheckCircle, Package } from 'lucide-react';
import { motion } from 'framer-motion';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!auth.currentUser) return;
      
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', auth.currentUser.uid)
        );
        
        const querySnapshot = await getDocs(q);
        const ordersData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date()
        })).sort((a, b) => b.createdAt - a.createdAt);
        
        setOrders(ordersData);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-black text-slate-900">Your Orders</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search orders..." 
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <button className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-slate-600">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 p-12 border border-slate-100 min-h-[400px] flex flex-col items-center justify-center text-center">
          <motion.div
             initial={{ scale: 0.8, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center mb-6"
          >
            <PackageOpen className="w-12 h-12 text-slate-200" />
          </motion.div>
          <h2 className="text-xl font-black text-slate-900 mb-2">No orders found</h2>
          <p className="text-slate-500 font-medium max-w-xs font-sans">
            Looks like you haven't placed any orders yet. When you do, they will appear here!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-[2rem] shadow-lg shadow-slate-200/40 border border-slate-100 overflow-hidden hover:border-blue-100 transition-all"
            >
              <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center shadow-sm">
                      <Package className="w-6 h-6 text-blue-600" />
                   </div>
                   <div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Order ID</p>
                      <h3 className="font-bold text-slate-900">{order.orderNumber}</h3>
                   </div>
                </div>
                
                <div className="flex items-center gap-8">
                   <div className="hidden sm:block">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest text-right">Date</p>
                      <p className="font-bold text-slate-700">{order.createdAt.toLocaleDateString()}</p>
                   </div>
                   <div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest text-right">Amount</p>
                      <p className="font-black text-slate-900">Rs. {order.totalAmount.toLocaleString()}</p>
                   </div>
                   <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-2 ${
                     order.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                   }`}>
                      {order.status === 'Completed' ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      {order.status}
                   </div>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex flex-wrap gap-4 items-center justify-between">
                  <div className="flex -space-x-4 overflow-hidden">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="inline-block h-12 w-12 rounded-xl ring-4 ring-white overflow-hidden bg-white border border-slate-100">
                        <img src={item.image || null} alt={item.name} className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                  <button className="flex items-center gap-2 px-6 py-2 bg-slate-50 hover:bg-slate-100 text-slate-900 font-bold rounded-xl transition-all text-sm group">
                    Track Order
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
