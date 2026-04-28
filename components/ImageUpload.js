'use client';

import { useState } from 'react';
import imageCompression from 'browser-image-compression';
import { UploadCloud, X } from 'lucide-react';

export default function ImageUpload({ images, setImages, storagePath = 'products' }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploading(true);
    setProgress(0);

    const options = {
      maxSizeMB: 0.5, // 500KB Max
      maxWidthOrHeight: 1200,
      useWebWorker: true
    };

    try {
      const newImages = [];
      let currentProgress = 0;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // 1. Compress Image
        const compressedFile = await imageCompression(file, options);
        
        // 2. Get Presigned URL from our API
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            fileName: compressedFile.name, 
            fileType: compressedFile.type 
          }),
        });
        
        if (!res.ok) throw new Error('Failed to get upload URL');
        const { signedUrl, publicUrl } = await res.json();
        
        // 3. Upload directly to Cloudflare R2 via Presigned URL
        const uploadRes = await fetch(signedUrl, {
          method: 'PUT',
          body: compressedFile,
          headers: { 'Content-Type': compressedFile.type },
        });

        if (!uploadRes.ok) throw new Error('Failed to upload to R2');

        newImages.push(publicUrl);
        currentProgress = ((i + 1) / files.length) * 100;
        setProgress(currentProgress);
      }

      setImages([...images, ...newImages]);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please check Cloudflare R2 configuration.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const removeImage = (indexToRemove) => {
    setImages(images.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        {images.map((url, idx) => (
          <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-200 group">
            <img src={url} alt={`Upload ${idx}`} className="w-full h-full object-cover" />
            <button
              onClick={() => removeImage(idx)}
              className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all"
              type="button"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
        
        <label className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 hover:border-blue-500 flex flex-col items-center justify-center cursor-pointer text-gray-500 hover:text-blue-500 transition-colors bg-gray-50">
          <UploadCloud className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">Upload</span>
          <input 
            type="file" 
            accept="image/*" 
            multiple 
            onChange={handleFileChange} 
            className="hidden" 
            disabled={uploading}
          />
        </label>
      </div>

      {uploading && (
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div className="bg-blue-600 h-2.5 rounded-full transition-all" style={{ width: `${progress}%` }}></div>
        </div>
      )}
    </div>
  );
}
