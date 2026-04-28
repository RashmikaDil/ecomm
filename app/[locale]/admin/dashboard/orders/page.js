'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, updateDoc, query, orderBy, getDoc } from 'firebase/firestore';
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  Truck, 
  XCircle, 
  Package, 
  Eye, 
  Calendar, 
  User, 
  MapPin, 
  Phone 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const ordersData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      }));
      setOrders(ordersData);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status: newStatus });
      
      // Update local state
      setOrders(orders.map(order => order.id === orderId ? { ...order, status: newStatus } : order));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
      alert(`Order status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating order status:", error);
      alert("Failed to update status");
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'Processing': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Shipped': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case 'Completed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Paid': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'Cancelled': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending': return <Clock className="w-3.5 h-3.5" />;
      case 'Processing': return <Package className="w-3.5 h-3.5" />;
      case 'Shipped': return <Truck className="w-3.5 h-3.5" />;
      case 'Completed': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'Paid': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'Cancelled': return <XCircle className="w-3.5 h-3.5" />;
      default: return null;
    }
  };

  return (
    <div className="font-sans space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Order Management</h1>
          <p className="text-slate-500 font-medium">Track and process your customer orders.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search Order ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-100 transition-all outline-none"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-100 transition-all outline-none uppercase tracking-widest"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Completed">Completed</option>
            <option value="Paid">Paid</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-20 flex justify-center"><div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-20 text-center text-slate-400">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-10" />
            <p className="font-bold uppercase tracking-widest text-xs">No orders matching your criteria.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-50 bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-8 py-5">Order ID</th>
                <th className="px-8 py-5">Customer</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Revenue</th>
                <th className="px-8 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-900 mb-1">{order.orderNumber}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {order.createdAt.toLocaleDateString()}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                            <User className="w-4 h-4" />
                         </div>
                         <span className="font-bold text-slate-700">User ID: {order.userId.slice(-6)}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-2 w-fit border ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right font-black text-slate-900 text-lg">
                    Rs. {order.totalAmount?.toLocaleString()}
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center justify-center gap-2">
                       <button 
                         onClick={() => setSelectedOrder(order)}
                         className="p-2.5 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                       >
                         <Eye className="w-5 h-5" />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[3rem] shadow-2xl relative z-10 p-8 md:p-12 border border-slate-100"
            >
              <div className="flex flex-col md:flex-row justify-between gap-8 mb-12">
                 <div>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-4 py-1 bg-blue-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest">Order Detail</span>
                      <span className="text-slate-300">/</span>
                      <span className="text-slate-900 font-black">{selectedOrder.orderNumber}</span>
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">Order Summary</h2>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                       <Calendar className="w-3.5 h-3.5" /> Placed on {selectedOrder.createdAt.toLocaleString()}
                    </p>
                 </div>
                 <div className="flex flex-col items-end gap-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Update status</p>
                    <div className="flex flex-wrap gap-2 justify-end">
                       {['Pending', 'Paid', 'Processing', 'Shipped', 'Completed', 'Cancelled'].map(status => (
                         <button 
                           key={status}
                           onClick={() => updateOrderStatus(selectedOrder.id, status)}
                           className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border ${
                              selectedOrder.status === status 
                              ? getStatusColor(status) 
                              : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300'
                           }`}
                         >
                           {status}
                         </button>
                       ))}
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                 <div className="lg:col-span-2 space-y-8">
                    <div className="space-y-4">
                       <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                          <Package className="w-5 h-5 text-blue-600" />
                          Purchased Items
                       </h3>
                       <div className="space-y-4">
                          {selectedOrder.items?.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-6 p-4 bg-slate-50 rounded-3xl border border-slate-100">
                               <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-200 shrink-0">
                                  <img src={item.image || null} alt="" className="w-full h-full object-cover" />
                               </div>
                               <div className="flex-grow">
                                  <h4 className="font-black text-slate-900">{item.name}</h4>
                                  <div className="flex gap-2 mt-1">
                                    {item.size && <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded">Size: {item.size}</span>}
                                    <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-slate-200 text-slate-500 rounded">Qty: {item.quantity}</span>
                                  </div>
                               </div>
                               <div className="text-right">
                                  <p className="text-sm font-black text-slate-900">Rs. {(parseFloat(item.price) * item.quantity).toLocaleString()}</p>
                                  <p className="text-[10px] font-bold text-slate-400">Unit: Rs. {parseFloat(item.price).toLocaleString()}</p>
                               </div>
                            </div>
                          ))}
                       </div>
                    </div>
                 </div>

                 <div className="space-y-8">
                    <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white space-y-6 shadow-2xl">
                       <h3 className="text-xl font-black">Financial Review</h3>
                       <div className="space-y-4 border-b border-slate-800 pb-6">
                          <div className="flex justify-between text-slate-400 font-bold text-sm">
                             <span>Subtotal</span>
                             <span>Rs. {selectedOrder.totalAmount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-slate-400 font-bold text-sm">
                             <span>Shipping Cost</span>
                             <span className="text-emerald-400">Rs. 0</span>
                          </div>
                       </div>
                       <div className="flex justify-between items-end">
                          <span className="text-sm font-black text-slate-400 uppercase">Grand Total</span>
                          <span className="text-3xl font-black tracking-tighter">Rs. {selectedOrder.totalAmount.toLocaleString()}</span>
                       </div>
                       {selectedOrder.paymentMethod && (
                          <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Payment Method</span>
                            <span className="px-3 py-1 bg-white/10 rounded-lg text-[10px] font-black uppercase tracking-wider">{selectedOrder.paymentMethod}</span>
                          </div>
                        )}
                        {selectedOrder.paymentDetails?.id && (
                          <div className="mt-2 flex justify-between items-center">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ref ID</span>
                            <span className="text-[10px] font-mono text-slate-300">{selectedOrder.paymentDetails.id.slice(0, 12)}...</span>
                          </div>
                        )}
                    </div>

                    <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
                       <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-blue-600" />
                          Delivery Target
                       </h3>
                       <div className="space-y-3">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-slate-100"><User className="w-3.5 h-3.5 text-slate-400" /></div>
                             <span className="text-xs font-bold text-slate-700">User ID: {selectedOrder.userId}</span>
                          </div>
                          <div className="p-4 bg-white rounded-2xl border border-slate-100 text-xs font-bold text-slate-900 leading-relaxed">
                             {selectedOrder.shippingAddress || "Address data is stored in User's global identity profile."}
                          </div>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="mt-12 pt-8 border-t border-slate-100 flex justify-center">
                 <button 
                   onClick={() => setSelectedOrder(null)}
                   className="px-12 py-4 bg-slate-100 text-slate-900 font-black rounded-2xl hover:bg-slate-200 transition-all active:scale-95"
                 >
                   Close Record
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
