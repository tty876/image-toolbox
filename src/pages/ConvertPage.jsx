 import { useState, useCallback } from 'react';
 import UploadZone from '../components/UploadZone';
 import ImagePreview from '../components/ImagePreview';
 import { useImageReducer } from '../hooks/useImageReducer';
 import { convertImage, canvasToBlob } from '../utils/canvasHelpers';
 import { SUPPORTED_OUTPUTS, getExt } from '../utils/fileUtils';
 import { useToast } from '../components/Toast';
 
 export default function ConvertPage() {
   const [state, dispatch] = useImageReducer();
   const { addToast } = useToast();
   const [format, setFormat] = useState('png');
 
   const processImage = useCallback(async (imgData, fmt) => {
     if (!imgData?.image) return;
     dispatch({ type: 'PROCESSING' });
     try {
       const canvas = convertImage(imgData.image, fmt);
       const blob = await canvasToBlob(canvas, fmt, 100);
       const url = URL.createObjectURL(blob);
       dispatch({ type: 'DONE', preview: url, size: blob.size });
     } catch {
       dispatch({ type: 'ERROR' });
       addToast('Conversion failed', 'error');
     }
   }, [addToast]);
 
   const handleImageLoaded = useCallback((data) => {
     dispatch({ type: 'LOAD_IMAGE', ...data });
     processImage(data, format);
   }, [processImage, format]);
 
   const handleFormatChange = (fmt) => {
     setFormat(fmt);
     if (state.image) processImage(state, fmt);
   };
 
   const handleDownload = () => {
     if (!state.preview) return;
     const a = document.createElement('a');
     a.href = state.preview;
     a.download = 'converted.' + getExt(format);
     a.click();
   };
 
   return (
     <div className="max-w-5xl mx-auto px-4 py-8">
       <h1 className="text-lg font-semibold text-zinc-200 mb-6">Format Convert</h1>
       <div className="mb-6">
         <UploadZone onImageLoaded={handleImageLoaded} />
       </div>
       {state.image && (
         <div className="flex gap-6">
           <div className="w-64 shrink-0 space-y-4">
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Output Format</label>
               <div className="grid grid-cols-2 gap-2">
                 {SUPPORTED_OUTPUTS.map(fmt => (
                   <button key={fmt}
                     onClick={() => handleFormatChange(fmt)}
                     className={`px-3 py-2 rounded text-sm font-medium border transition-colors ${
                       format === fmt
                         ? 'bg-emerald-600 border-emerald-500 text-white'
                         : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-zinc-200'
                     }`}>
                     {fmt.toUpperCase()}
                   </button>
                 ))}
               </div>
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
