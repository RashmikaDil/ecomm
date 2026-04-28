'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { MapPin, Plus, Trash2, Edit3, CheckCircle2, Loader2, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AddressPage() {
  const { profile, updateProfile } = useAuthStore();
  const [address, setAddress] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (profile) {
      setAddress(profile.address || '');
    }
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile({ address });
      setShowForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black text-slate-900">Shipping Addresses</h1>
        <button 
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add New Address
        </button>
      </div>

      <div className="grid gap-6">
        {profile?.address ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex items-start justify-between group"
          >
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-black text-slate-900">Default Shipping Address</h3>
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-600 text-[10px] font-black uppercase tracking-wider rounded-md">Active</span>
                </div>
                <p className="text-slate-500 font-medium leading-relaxed max-w-md font-sans">
                  {profile.address}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowForm(true)}
                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
              >
                <Edit3 className="w-5 h-5" />
              </button>
              <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 p-12 border border-slate-100 text-center flex flex-col items-center">
             <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
               <MapPin className="w-8 h-8 text-slate-200" />
             </div>
             <p className="text-slate-400 font-medium font-sans">No addresses saved yet.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowForm(false)}
               className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-8 relative z-10 border border-slate-100"
            >
              <h2 className="text-2xl font-black text-slate-900 mb-6">Edit Shipping Address</h2>
              <form onSubmit={handleSave} className="space-y-6">
                <div>
                  <label className="block text-sm font-black text-slate-700 mb-2 ml-1">Full Address</label>
                  <textarea 
                    rows="5"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition-all font-medium"
                    placeholder="Street, City, Postal Code, Country"
                  />
                </div>
                <div className="flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 py-4 text-slate-600 font-black rounded-2xl hover:bg-slate-100 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    Save Address
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
