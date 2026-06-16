 import { useState, useCallback } from 'react';
 import UploadZone from '../components/UploadZone';
 import { useImageReducer } from '../hooks/useImageReducer';
 import { cropImage, canvasToBlob } from '../utils/canvasHelpers';
 import { getExt } from '../utils/fileUtils';
 import { useToast } from '../components/Toast';
 
 export default function CropPage() {
   const [state, dispatch] = useImageReducer();
   const { addToast } = useToast();
   const [crop, setCrop] = useState({ x: 0, y: 0, w: 100, h: 100 });
   const [outputFormat] = useState('png');
 
   const handleImageLoaded = useCallback((data) => {
     dispatch({ type: 'LOAD_IMAGE', ...data });
     setCrop({ x: 0, y: 0, w: data.image.width, h: data.image.height });
   }, []);
 
   const handleCrop = async () => {
     if (!state.image) return;
     dispatch({ type: 'PROCESSING' });
     try {
       const canvas = cropImage(state.image, crop.x, crop.y, crop.w, crop.h);
       const blob = await canvasToBlob(canvas, outputFormat, 100);
       const url = URL.createObjectURL(blob);
       dispatch({ type: 'DONE', preview: url, size: blob.size });
     } catch {
       dispatch({ type: 'ERROR' });
       addToast('Crop failed', 'error');
     }
   };
 
   const handleDownload = () => {
     if (!state.preview) return;
     const a = document.createElement('a');
     a.href = state.preview;
     a.download = 'cropped.' + getExt(outputFormat);
     a.click();
   };
 
   return (
     <div className="max-w-5xl mx-auto px-4 py-8">
       <h1 className="text-lg font-semibold text-zinc-200 mb-6">Crop &amp; Resize</h1>
       <div className="mb-6">
         <UploadZone onImageLoaded={handleImageLoaded} />
       </div>
       {state.image && (
         <div className="flex gap-6">
           <div className="w-64 shrink-0 space-y-3">
             <div>
               <label className="block text-xs text-zinc-500 mb-1">X</label>
               <input type="number" min="0" max={state.image.width} value={crop.x}
                 onChange={e => setCrop({ ...crop, x: Number(e.target.value) })}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
             </div>
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Y</label>
               <input type="number" min="0" max={state.image.height} value={crop.y}
                 onChange={e => setCrop({ ...crop, y: Number(e.target.value) })}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
             </div>
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Width</label>
               <input type="number" min="1" max={state.image.width} value={crop.w}
                 onChange={e => setCrop({ ...crop, w: Number(e.target.value) })}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
             </div>
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Height</label>
               <input type="number" min="1" max={state.image.height} value={crop.h}
                 onChange={e => setCrop({ ...crop, h: Number(e.target.value) })}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
             </div>
             <button onClick={handleCrop}
               className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-sm font-medium transition-colors">
               Apply Crop
             </button>
             <button onClick={handleDownload}
               disabled={!state.preview}
               className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 disabled:text-zinc-600 text-zinc-300 rounded text-sm font-medium transition-colors">
               Download
             </button>
           </div>
           <div className="flex-1 bg-zinc-900 rounded-lg border border-zinc-800 p-4 flex items-center justify-center">
             <div className="relative inline-block">
               <img src={state.image.src} alt="Crop" className="max-h-[400px] max-w-full" />
               <div
                 className="absolute border-2 border-emerald-500 bg-emerald-500/10 cursor-move"
                 style={{ left: crop.x, top: crop.y, width: crop.w, height: crop.h }}
               />
             </div>
           </div>
         </div>
       )}
     </div>
   );
 }
