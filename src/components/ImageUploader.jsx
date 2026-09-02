import React, { useRef } from 'react';
import { Camera, X, Image as ImageIcon, RefreshCw } from 'lucide-react';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4MB

export default function ImageUploader({ imageBase64, imageMimeType, onImageSelected, onClearImage, onError }) {
  const fileInputRef = useRef(null);

  const processFile = (file) => {
    if (!file) return;

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      onError('Unsupported file type. Please upload a JPG, PNG, or WebP image.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Validate file size (< 4 MB)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      onError('Image size exceeds 4 MB. Please upload a smaller image.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Data = event.target?.result;
      if (typeof base64Data === 'string') {
        onImageSelected(base64Data, file.type);
      }
    };
    reader.onerror = () => {
      onError('Unable to process the image. Please try again or provide a text description.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
        3. Visual Evidence <span className="text-slate-500 font-normal lowercase">(optional photo of wound or hazard)</span>
      </label>

      {!imageBase64 ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
          tabIndex={0}
          role="button"
          aria-label="Upload photo of incident or hazard"
          className="cursor-pointer border-2 border-dashed border-slate-800 hover:border-slate-700 bg-slate-950/60 hover:bg-slate-900/80 rounded-2xl p-5 sm:p-6 text-center transition-all group focus:border-rose-500 focus:outline-none"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="w-12 h-12 rounded-2xl bg-slate-800/80 group-hover:bg-slate-800 text-slate-400 group-hover:text-rose-400 flex items-center justify-center mx-auto mb-3 transition-colors border border-slate-700/60">
            <Camera className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-200 group-hover:text-white">
            Click to upload or drag & drop photo
          </p>
          <p className="text-xs text-slate-500 mt-1">
            JPG, PNG, or WebP • Max 4 MB • Processed in-memory
          </p>
        </div>
      ) : (
        <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 p-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3.5 overflow-hidden">
            <img
              src={imageBase64}
              alt="Hazard / wound evidence"
              className="w-16 h-16 object-cover rounded-xl border border-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-200 truncate flex items-center space-x-1.5">
                <ImageIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Photo attached</span>
              </p>
              <p className="text-xs text-slate-400 font-mono mt-0.5 truncate">{imageMimeType}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs flex items-center space-x-1 transition-colors"
              title="Replace image"
              aria-label="Replace attached image"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onClearImage();
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 bg-slate-900 hover:bg-rose-950/40 border border-slate-800 hover:border-rose-500/30 transition-colors"
              title="Remove image"
              aria-label="Remove attached image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
