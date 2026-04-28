'use client';

import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { Link } from '@/i18n/routing';
import { Trash2, Plus, Minus, Package, MapPin, Edit3, Loader2, CheckCircle2, ChevronRight, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useRouter } from '@/i18n/routing';
import { motion, AnimatePresence } from 'framer-motion';
import { PayPalButtons } from "@paypal/react-paypal-js";

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const { items, removeItem, updateQuantity, getCartTotal, clearCart } = useCartStore();
  const { profile, updateProfile } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddressStep, setShowAddressStep] = useState(false);
  const [checkoutAddress, setCheckoutAddress] = useState('');
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    if (profile?.address) {
      setCheckoutAddress(profile.address);
    }
  }, [profile]);

  if (!mounted) return <div className="min-h-screen pt-24 px-4 max-w-7xl mx-auto"><div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-4 py-1"><div className="h-4 bg-gray-200 rounded w-3/4"></div><div className="space-y-2"><div className="h-4 bg-gray-200 rounded"></div><div className="h-4 bg-gray-200 rounded w-5/6"></div></div></div></div></div>;

  const total = getCartTotal();
  
  const startCheckout = () => {
    if (!auth.currentUser) {
      alert('Please login to place an order.');
      router.push('/login');
      return;
    }
    setShowAddressStep(true);
  };

  const handleFinalOrder = async (details = null) => {
    if (!checkoutAddress) {
      alert('Please provides a shipping address');
      setIsEditingAddress(true);
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Update profile address if it's new/changed
      if (checkoutAddress !== profile?.address) {
        await updateProfile({ address: checkoutAddress });
      }

      const orderData = {
        userId: auth.currentUser.uid,
        items: items.map(item => ({
          id: item.id,
          cartItemId: item.cartItemId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image || item.images?.[0] || '',
          variant: item.selectedVariant || null,
          size: item.selectedSize || null
        })),
        totalAmount: total,
        shippingAddress: checkoutAddress,
        status: details ? 'Paid' : 'Pending',
        paymentMethod: details ? 'PayPal' : 'COD',
        paymentDetails: details || null,
        currency: 'USD',
        createdAt: serverTimestamp(),
        orderNumber: `ORD-${Math.floor(100000 + Math.random() * 900000)}`
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      alert(details ? 'Payment successful and order placed!' : 'Order placed successfully!');
      clearCart();
      router.push('/dashboard/orders');
    } catch (error) {
      console.error("Error creating order:", error);
      alert('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 font-sans min-h-screen">
      <h1 className="text-4xl font-black text-slate-900 mb-8 tracking-tighter">Shopping Bag</h1>

      {items.length === 0 ? (
        <div className="text-center py-24 bg-slate-50 rounded-[3rem] border border-slate-100">
           <Package className="w-20 h-20 mx-auto text-slate-200 mb-6" />
           <p className="text-xl text-slate-400 font-bold mb-8">Your bag is empty.</p>
           <Link href="/products" className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10">
             Explore Products
           </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            {items.map((item) => (
              <div key={item.cartItemId} className="flex flex-col sm:flex-row items-center gap-6 p-6 border border-slate-100 rounded-[2rem] bg-white shadow-xl shadow-slate-200/40 relative group">
                <div className="w-32 h-32 shrink-0 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                  <img src={item.image || item.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop'} alt={item.name} className="w-full h-full object-cover" />
                </div>
                
                <div className="flex-grow text-center sm:text-left">
                  <h3 className="text-lg font-black text-slate-900 mb-1">{item.name}</h3>
                  <div className="flex flex-wrap gap-2 mb-4 justify-center sm:justify-start font-black text-[10px] uppercase tracking-widest">
                     <span className="px-2 py-1 bg-slate-100 text-slate-500 rounded-md">{item.category}</span>
                     {item.selectedSize && <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-md">Size: {item.selectedSize}</span>}
                  </div>
                  
                  <div className="flex items-center gap-4 justify-center sm:justify-start">
                    <div className="flex items-center gap-3 bg-slate-50 p-1.5 rounded-xl border border-slate-100">
                      <button onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)} className="p-1.5 rounded-lg hover:bg-white hover:shadow-sm text-slate-600 transition-all">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-black w-6 text-center text-slate-900">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)} className="p-1.5 rounded-lg hover:bg-white hover:shadow-sm text-slate-600 transition-all">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-black text-slate-900">USD {(parseFloat(item.price) * item.quantity).toLocaleString()}</span>
                  </div>
                </div>

                <button onClick={() => removeItem(item.cartItemId)} className="absolute top-6 right-6 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="p-8 border border-slate-100 rounded-[2.5rem] bg-slate-50 sticky top-24 shadow-xl shadow-slate-200/20">
              <h2 className="text-2xl font-black text-slate-900 mb-8">Order Summary</h2>
              
              <div className="space-y-4 mb-8 border-b border-slate-200 pb-8">
                <div className="flex justify-between text-slate-500 font-bold">
                  <span>Subtotal</span>
                  <span>USD {total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500 font-bold">
                  <span>Shipping</span>
                  <span className="text-emerald-600 font-black">FREE</span>
                </div>
                <div className="pt-2 flex justify-between font-black text-2xl text-slate-900">
                  <span>Total</span>
                  <span>USD {total.toLocaleString()}</span>
                </div>
              </div>

              <button 
                onClick={startCheckout} 
                disabled={items.length === 0}
                className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-lg hover:bg-slate-800 transition-all shadow-2xl shadow-slate-900/20 disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95"
              >
                Proceed to Checkout
                <ChevronRight className="w-5 h-5" />
              </button>
              <p className="text-[10px] text-slate-400 mt-6 text-center font-bold uppercase tracking-widest">
                Secure SSL Encrypted Checkout
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Address Confirmation Step */}
      <AnimatePresence>
        {showAddressStep && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }} 
               onClick={() => !isSubmitting && setShowAddressStep(false)}
               className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
             />
             <motion.div 
               initial={{ scale: 0.9, opacity: 0, y: 20 }}
               animate={{ scale: 1, opacity: 1, y: 0 }}
               exit={{ scale: 0.9, opacity: 0, y: 20 }}
               className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl relative z-10 p-8 border border-slate-100"
             >
                <div className="flex justify-between items-center mb-8">
                   <h2 className="text-2xl font-black text-slate-900 tracking-tight">Delivery Address</h2>
                   <button onClick={() => setShowAddressStep(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400"><X className="w-6 h-6" /></button>
                </div>

                {!isEditingAddress && checkoutAddress ? (
                  <div className="space-y-6">
                     <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-start gap-4">
                        <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-lg">
                           <MapPin className="w-6 h-6" />
                        </div>
                        <div className="flex-grow">
                           <div className="flex items-center justify-between mb-2">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Saved Address</span>
                              <button onClick={() => setIsEditingAddress(true)} className="text-blue-600 font-bold text-xs flex items-center gap-1 hover:underline">
                                <Edit3 className="w-3.5 h-3.5" /> Edit
                              </button>
                           </div>
                           <p className="text-slate-900 font-bold leading-relaxed">{checkoutAddress}</p>
                        </div>
                     </div>
                     
                     <div className="space-y-4">
                        <div className="relative">
                          <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-slate-100"></span>
                          </div>
                          <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white px-4 text-slate-400 font-black tracking-widest">Pay Securely With</span>
                          </div>
                        </div>

                        <div className="min-h-[150px]">
                          <PayPalButtons 
                            style={{ 
                              layout: 'vertical',
                              color: 'gold',
                              shape: 'rect',
                              label: 'pay'
                            }}
                            createOrder={(data, actions) => {
                              return actions.order.create({
                                purchase_units: [
                                  {
                                    amount: {
                                      currency_code: "USD",
                                      value: total.toString(),
                                    },
                                    description: `Order for ${auth.currentUser.email}`
                                  },
                                ],
                              });
                            }}
                            onApprove={async (data, actions) => {
                              const details = await actions.order.capture();
                              await handleFinalOrder(details);
                            }}
                            onError={(err) => {
                              console.error("PayPal Error:", err);
                              alert("An error occurred with PayPal. Please try again.");
                            }}
                          />
                        </div>

                        <button 
                          onClick={() => handleFinalOrder()}
                          disabled={isSubmitting}
                          className="w-full py-4 text-slate-500 rounded-2xl font-black text-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-3 border border-dashed border-slate-200"
                        >
                          {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                          Pay with Cash on Delivery
                        </button>
                     </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Shipping Details</label>
                       <textarea 
                          rows="4"
                          value={checkoutAddress}
                          onChange={(e) => setCheckoutAddress(e.target.value)}
                          placeholder="Street, City, Zip, State, Country"
                          className="w-full p-6 bg-slate-50 border border-slate-100 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition-all font-bold text-slate-900"
                       />
                    </div>
                    <button 
                      onClick={() => setIsEditingAddress(false)}
                      className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-lg hover:bg-slate-800 transition-all shadow-xl"
                    >
                      Use This Address
                    </button>
                  </div>
                )}

                <div className="mt-8 flex items-center gap-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                   <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                   </div>
                   <p className="text-[10px] font-bold text-emerald-800 leading-tight">Your address is saved for future orders and can be changed in your profile.</p>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
