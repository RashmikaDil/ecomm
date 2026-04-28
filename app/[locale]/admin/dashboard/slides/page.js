'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import ImageUpload from '@/components/ImageUpload';
import { Plus, Trash2, GripVertical } from 'lucide-react';

export default function AdminSlides() {
  const [slides, setSlides] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form State
  const [titleEn, setTitleEn] = useState('');
  const [titleSi, setTitleSi] = useState('');
  const [subtitleEn, setSubtitleEn] = useState('');
  const [subtitleSi, setSubtitleSi] = useState('');
  const [btnLabelEn, setBtnLabelEn] = useState('');
  const [btnLabelSi, setBtnLabelSi] = useState('');
  const [btnLink, setBtnLink] = useState('');
  const [images, setImages] = useState([]);

  useEffect(() => {
    fetchSlides();
  }, []);

  const fetchSlides = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'slides'));
      // Sort by order manually or arbitrarily for now
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a,b) => a.order - b.order);
      setSlides(data);
    } catch (error) {
      console.error("Error fetching slides", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if(images.length === 0) {
        alert("Please upload an image for the slide.");
        return;
      }
      
      const newSlide = {
        titleEn,
        titleSi,
        subtitleEn,
        subtitleSi,
        btnLabelEn,
        btnLabelSi,
        btnLink,
        image: images[0], // Slideshow uses single image per slide
        order: slides.length,
        createdAt: new Date()
      };

      await addDoc(collection(db, 'slides'), newSlide);
      
      resetForm();
      fetchSlides();
      alert('Slide added successfully!');
    } catch (error) {
      console.error('Error adding slide: ', error);
      alert('Error adding slide. Check Firebase App configuration.');
    }
  };

  const resetForm = () => {
    setTitleEn('');
    setTitleSi('');
    setSubtitleEn('');
    setSubtitleSi('');
    setBtnLabelEn('');
    setBtnLabelSi('');
    setBtnLink('');
    setImages([]);
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this slide?')) {
      try {
        await deleteDoc(doc(db, 'slides', id));
        fetchSlides();
      } catch (error) {
        console.error('Error deleting slide', error);
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Slideshow</h1>
          <p className="text-gray-500 mt-1">Add, edit or remove slides from your Homepage Hero Slider.</p>
        </div>
        <button
          onClick={() => showForm ? resetForm() : setShowForm(true)}
          className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-xl hover:bg-gray-800 transition-colors"
        >
          {showForm ? 'Cancel' : <><Plus className="w-5 h-5"/> Add Slide</>}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Create New Slide</h2>
          <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-2xl border border-gray-200">
              <div className="md:col-span-2 pb-2 border-b border-gray-200">
                <h3 className="font-bold text-blue-600">English Content</h3>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title (English)</label>
                <input type="text" value={titleEn} onChange={e=>setTitleEn(e.target.value)} required className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white" placeholder="Premium Experience" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle (English)</label>
                <input type="text" value={subtitleEn} onChange={e=>setSubtitleEn(e.target.value)} required className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white" placeholder="Discover the best crafted items..." />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-2xl border border-gray-200">
              <div className="md:col-span-2 pb-2 border-b border-gray-200">
                <h3 className="font-bold text-blue-600">Sinhala Content</h3>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title (Sinhala)</label>
                <input type="text" value={titleSi} onChange={e=>setTitleSi(e.target.value)} required className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white" placeholder="වාරික අත්දැකීමක්..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle (Sinhala)</label>
                <input type="text" value={subtitleSi} onChange={e=>setSubtitleSi(e.target.value)} required className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white" placeholder="හොඳම අත්කම් භාණ්ඩ සොයා ගන්න..." />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-blue-50 p-6 rounded-2xl border border-blue-100">
               <div className="md:col-span-2 pb-2 border-b border-blue-200">
                  <h3 className="font-bold text-blue-700">Call to Action (Optional Button)</h3>
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Button Label (EN)</label>
                  <input type="text" value={btnLabelEn} onChange={e=>setBtnLabelEn(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white" placeholder="Explore More" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Button Label (SI)</label>
                  <input type="text" value={btnLabelSi} onChange={e=>setBtnLabelSi(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white" placeholder="තව සොයන්න" />
               </div>
               <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Button Link (URL)</label>
                  <input type="text" value={btnLink} onChange={e=>setBtnLink(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white" placeholder="https://..." />
               </div>
            </div>

            <div className="p-6">
              <label className="block text-sm font-medium text-gray-700 mb-4">Slide Background Image</label>
              <ImageUpload images={images} setImages={setImages} storagePath="slides" />
            </div>

            <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
              Publish Slide
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading slides...</div>
        ) : slides.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No slides found. The homepage won't show anything. Add one!</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-sm text-gray-500">
                <th className="p-4 font-medium w-16"></th>
                <th className="p-4 font-medium">Image</th>
                <th className="p-4 font-medium">Title (EN)</th>
                <th className="p-4 font-medium">Title (SI)</th>
                <th className="p-4 font-medium content-end text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {slides.map((slide, idx) => (
                <tr key={slide.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="p-4 text-gray-300">
                    <GripVertical className="w-5 h-5 cursor-grab" />
                  </td>
                  <td className="p-4">
                    {slide.image ? (
                      <div className="w-24 h-14 rounded-lg bg-gray-200 overflow-hidden shadow-sm">
                        <img src={slide.image} alt="Slide" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-24 h-14 rounded-lg bg-gray-200" />
                    )}
                  </td>
                  <td className="p-4 font-bold text-gray-900">{slide.titleEn}</td>
                  <td className="p-4 font-bold text-gray-600 font-sans">{slide.titleSi}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDelete(slide.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors inline-block">
                      <Trash2 className="w-5 h-5" />
                    </button>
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
