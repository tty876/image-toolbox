 import { useState, useCallback } from 'react';
 import UploadZone from '../components/UploadZone';
 import ImagePreview from '../components/ImagePreview';
 import { useImageReducer } from '../hooks/useImageReducer';
 import { compressImage, canvasToBlob } from '../utils/canvasHelpers';
 import { getExt } from '../utils/fileUtils';
 import { useToast } from '../components/Toast';
 
 export default function CompressPage() {
   const [state, dispatch] = useImageReducer();
   const { addToast } = useToast();
   const [quality, setQuality] = useState(80);
   const [maxWidth, setMaxWidth] = useState(0);
   const [format, setFormat] = useState('jpeg');
 
   const processImage = useCallback(async (imgData, q, fmt, mw) => {
     if (!imgData?.image) return;
     dispatch({ type: 'PROCESSING' });
     try {
       const canvas = compressImage(imgData.image, q, fmt, mw);
       const blob = await canvasToBlob(canvas, fmt, q);
       const url = URL.createObjectURL(blob);
       dispatch({ type: 'DONE', preview: url, size: blob.size });
     } catch {
       dispatch({ type: 'ERROR' });
       addToast('Processing failed', 'error');
     }
   }, [addToast]);
 
   const handleImageLoaded = useCallback((data) => {
     dispatch({ type: 'LOAD_IMAGE', ...data });
     processImage(data, quality, format, maxWidth);
   }, [processImage, quality, format, maxWidth]);
 
   const handleParamChange = (q, fmt, mw) => {
     setQuality(q);
     setFormat(fmt);
     setMaxWidth(mw);
     if (state.status === 'done' || state.status === 'loaded') {
       processImage(state, q, fmt, mw);
     }
   };
 
   const handleDownload = () => {
     if (!state.preview) return;
     const a = document.createElement('a');
     a.href = state.preview;
     a.download = 'compressed.' + getExt(format);
     a.click();
   };
 
   return (
     <div className="max-w-5xl mx-auto px-4 py-8">
       <h1 className="text-lg font-semibold text-zinc-200 mb-6">Image Compress</h1>
       <div className="mb-6">
         <UploadZone onImageLoaded={handleImageLoaded} />
       </div>
       {state.image && (
         <div className="flex gap-6">
           <div className="w-64 shrink-0 space-y-4">
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Quality: {quality}%</label>
               <input type="range" min="1" max="100" value={quality}
                 onChange={e => handleParamChange(Number(e.target.value), format, maxWidth)}
                 className="w-full accent-emerald-500" />
             </div>
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Format</label>
               <select value={format} onChange={e => handleParamChange(quality, e.target.value, maxWidth)}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200">
                 <option value="jpeg">JPEG</option>
                 <option value="webp">WebP</option>
               </select>
             </div>
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Max Width (px, 0=original)</label>
               <input type="number" min="0" value={maxWidth}
                 onChange={e => handleParamChange(quality, format, Number(e.target.value))}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
             </div>
             <button onClick={handleDownload}
               disabled={!state.preview}
               className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white rounded text-sm font-medium transition-colors">
               Download
             </button>
           </div>
           <div className="flex-1 min-w-0">
             <ImagePreview
               original={state.image.src}
               originalSize={state.originalSize}
               processed={state.status === 'done' ? state.preview : null}
               processedSize={state.processedSize}
               isProcessing={state.status === 'processing'}
             />
           </div>
         </div>
       )}
     </div>
   );
 }
