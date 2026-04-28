'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import ImageUpload from '@/components/ImageUpload';
import { Plus, Trash2, Package, Layers, Ruler, Image as ImageIcon, X, Edit3, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('crafts');
  const [isAdult, setIsAdult] = useState(false);
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([]);
  const [globalSizes, setGlobalSizes] = useState([]);
  const [customBtnLabel, setCustomBtnLabel] = useState('');
  const [customBtnLink, setCustomBtnLink] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'products'));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setName(product.name || '');
    setDescription(product.description || '');
    setPrice(product.price?.toString() || '');
    setCategory(product.category || 'crafts');
    setIsAdult(product.isAdult || false);
    setImages(product.images || []);
    setVariants(product.variants || []);
    setGlobalSizes(product.sizes || []);
    setCustomBtnLabel(product.customBtnLabel || '');
    setCustomBtnLink(product.customBtnLink || '');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setPrice('');
    setCategory('crafts');
    setIsAdult(false);
    setImages([]);
    setVariants([]);
    setGlobalSizes([]);
    setCustomBtnLabel('');
    setCustomBtnLink('');
    setShowForm(false);
  };

  const addVariant = () => {
    setVariants([...variants, { name: '', price: '', image: '' }]);
  };

  const removeVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariant = (index, field, value) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;
    setVariants(newVariants);
  };

  const toggleGlobalSize = (size) => {
    if (globalSizes.includes(size)) {
      setGlobalSizes(globalSizes.filter(s => s !== size));
    } else {
      setGlobalSizes([...globalSizes, size]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const productData = {
        name,
        description,
        price: parseFloat(price),
        category,
        isAdult,
        images,
        variants: variants.map(v => ({
          ...v,
          price: parseFloat(v.price) || parseFloat(price)
        })),
        sizes: category === 'clothes' ? globalSizes : [],
        customBtnLabel,
        customBtnLink,
        updatedAt: new Date()
      };

      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), productData);
        alert('Product updated successfully!');
      } else {
        productData.createdAt = new Date();
        await addDoc(collection(db, 'products'), productData);
        alert('Product added successfully!');
      }
      
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error('Error saving product: ', error);
      alert('Error saving product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteDoc(doc(db, 'products', id));
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product', error);
      }
    }
  };

  const availableSizes = ['S', 'M', 'L', 'XL', 'XXL', '3XL'];

  return (
    <div className="font-sans">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Inventory</h1>
          <p className="text-slate-500 font-medium">Manage your products and variants.</p>
        </div>
        <button
          onClick={() => {
            if(showForm) resetForm();
            else setShowForm(true);
          }}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all shadow-lg active:scale-95 ${
            showForm ? 'bg-white text-slate-900 border border-slate-200' : 'bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          {showForm ? 'Cancel' : <><Plus className="w-5 h-5"/> Add Product</>}
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 p-8 mb-12"
          >
            <h2 className="text-2xl font-black text-slate-900 mb-8">
              {editingId ? 'Edit Product' : 'Product Configuration'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-black text-slate-700 mb-3 ml-1 uppercase tracking-widest">Base Information</label>
                    <div className="space-y-4">
                      <input type="text" value={name} onChange={e=>setName(e.target.value)} required placeholder="Product Name" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-blue-100 focus:border-blue-400 focus:bg-white transition-all font-bold" />
                      <textarea value={description} onChange={e=>setDescription(e.target.value)} required rows="4" placeholder="Description" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-blue-100 focus:border-blue-400 focus:bg-white transition-all font-medium" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-black text-slate-700 mb-2 ml-1">BASE PRICE (RS.)</label>
                      <input type="number" value={price} onChange={e=>setPrice(e.target.value)} required className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 font-black text-lg" />
                    </div>
                    <div>
                      <label className="block text-sm font-black text-slate-700 mb-2 ml-1">CATEGORY</label>
                      <select value={category} onChange={e=>setCategory(e.target.value)} className="w-full px-5 py-4 rounded-2xl border border-slate-100 bg-slate-50 font-bold uppercase tracking-tight">
                        <option value="crafts">Craft Items</option>
                        <option value="clothes">Clothes</option>
                        <option value="supplements">Supplements</option>
                        <option value="astrology">Astrology</option>
                        <option value="design">Graphic Design</option>
                      </select>
                    </div>
                  </div>

                  {category === 'clothes' && (
                    <div className="p-6 bg-blue-50/30 rounded-2xl border border-blue-100">
                      <label className="block text-[10px] font-black text-blue-400 mb-3 uppercase flex items-center gap-2">
                        <Ruler className="w-3.5 h-3.5" /> Available Sizes (Global)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {availableSizes.map(size => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => toggleGlobalSize(size)}
                            className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                              globalSizes.includes(size)
                              ? 'bg-blue-600 text-white shadow-md'
                              : 'bg-white text-slate-400 border border-slate-100 hover:border-blue-200'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-5 bg-red-50/50 rounded-2xl border border-red-100 flex items-center justify-between">
                    <div>
                      <h4 className="font-black text-slate-900">Adult Product (18+)</h4>
                      <p className="text-xs text-slate-500 font-medium">Enable for age-restricted items</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={isAdult} onChange={e=>setIsAdult(e.target.checked)} className="sr-only peer" />
                      <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                    </label>
                  </div>

                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <label className="block text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">Optional Custom Button</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input 
                        type="text" 
                        value={customBtnLabel} 
                        onChange={e=>setCustomBtnLabel(e.target.value)} 
                        placeholder="Button Label (e.g. Visit Website)" 
                        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-100 font-bold text-sm" 
                      />
                      <input 
                        type="text" 
                        value={customBtnLink} 
                        onChange={e=>setCustomBtnLink(e.target.value)} 
                        placeholder="Link (https://...)" 
                        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-100 font-medium text-sm" 
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                   <label className="block text-sm font-black text-slate-700 mb-1 ml-1 uppercase tracking-widest">General Images</label>
                   <ImageUpload images={images} setImages={setImages} storagePath="products" />
                </div>
              </div>

              {/* Variants Section */}
              <div className="pt-8 border-t border-slate-100">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Layers className="w-6 h-6 text-blue-600" />
                    <h3 className="text-xl font-black text-slate-900">Product Variants</h3>
                  </div>
                  <button type="button" onClick={addVariant} className="text-blue-600 font-black text-sm flex items-center gap-1 hover:bg-blue-50 px-4 py-2 rounded-xl transition-all">
                    <Plus className="w-4 h-4" /> Add Variant
                  </button>
                </div>

                <div className="grid gap-6">
                  {variants.map((variant, vIdx) => (
                    <motion.div 
                      key={vIdx} 
                      initial={{ opacity: 0, x: -10 }} 
                      animate={{ opacity: 1, x: 0 }}
                      className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-6 relative"
                    >
                      <button onClick={()=>removeVariant(vIdx)} className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 transition-colors">
                        <X className="w-5 h-5" />
                      </button>

                      <div className="grid md:grid-cols-3 gap-6">
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase">Variant Name (e.g. Red, Large Bundle)</label>
                          <input type="text" value={variant.name} onChange={e=>updateVariant(vIdx, 'name', e.target.value)} required className="w-full px-4 py-3 rounded-xl bg-white border border-slate-100 font-bold" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase">Price override</label>
                          <input type="number" value={variant.price} onChange={e=>updateVariant(vIdx, 'price', e.target.value)} placeholder="Same as base" className="w-full px-4 py-3 rounded-xl bg-white border border-slate-100 font-bold" />
                        </div>
                        <div>
                           <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase">Image URL (Optional)</label>
                           <input type="text" value={variant.image} onChange={e=>updateVariant(vIdx, 'image', e.target.value)} placeholder="https://" className="w-full px-4 py-3 rounded-xl bg-white border border-slate-100 font-medium text-xs" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full py-5 bg-slate-900 text-white rounded-[2rem] font-black text-lg hover:bg-slate-800 transition-all shadow-2xl shadow-slate-900/20 active:scale-95 flex items-center justify-center gap-3"
              >
                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <ImageIcon className="w-6 h-6" />}
                {editingId ? 'Update Product' : 'Save Complete Product'}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-20 flex justify-center"><div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : products.length === 0 ? (
          <div className="p-20 text-center text-slate-400">No products in database.</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-50 bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-8 py-4">Product</th>
                <th className="px-8 py-4">Price</th>
                <th className="px-8 py-4">Details</th>
                <th className="px-8 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {products.map((product) => (
                <tr key={product.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-6 flex items-center gap-4">
                    {product.images?.[0] ? (
                      <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-100 shadow-sm relative shrink-0">
                        <img src={product.images[0] || null} alt="" className="w-full h-full object-cover" />
                        {product.images.length > 1 && <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[8px] px-1.5 py-0.5 rounded-md font-bold">+{product.images.length-1}</span>}
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center border border-slate-200 text-slate-400 shrink-0"><ImageIcon className="w-6 h-6 opacity-30" /></div>
                    )}
                    <div>
                      <h4 className="font-black text-slate-900 leading-tight">{product.name}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{product.category}</p>
                    </div>
                  </td>
                  <td className="px-8 py-6 font-black text-slate-900 text-lg">Rs. {product.price.toLocaleString()}</td>
                  <td className="px-8 py-6">
                     <div className="flex flex-col gap-1">
                        <div className="flex gap-1.5">
                           {product.variants?.length > 0 && <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[10px] font-black uppercase tracking-tight">{product.variants.length} Variants</span>}
                           {product.isAdult && <span className="px-2 py-0.5 bg-red-50 text-red-600 rounded-md text-[10px] font-black uppercase tracking-tight">18+ Security</span>}
                           {product.sizes?.length > 0 && <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md text-[10px] font-black uppercase tracking-tight">{product.sizes.length} Sizes</span>}
                        </div>
                        <p className="text-xs text-slate-400 font-medium line-clamp-1 max-w-[200px]">{product.description}</p>
                     </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                       <button 
                         onClick={() => handleEdit(product)} 
                         className="p-2.5 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                       >
                         <Edit3 className="w-5 h-5" />
                       </button>
                       <button 
                         onClick={() => handleDelete(product.id)} 
                         className="p-2.5 bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                       >
                         <Trash2 className="w-5 h-5" />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
