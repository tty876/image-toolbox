 import { useState, useCallback } from 'react';
 import UploadZone from '../components/UploadZone';
 import ImagePreview from '../components/ImagePreview';
 import { useImageReducer } from '../hooks/useImageReducer';
 import { waterImage, canvasToBlob, loadImageFromFile } from '../utils/canvasHelpers';
 import { getExt } from '../utils/fileUtils';
 import { useToast } from '../components/Toast';
 
 export default function WatermarkPage() {
   const [state, dispatch] = useImageReducer();
   const { addToast } = useToast();
   const [mode, setMode] = useState('text');
   const [text, setText] = useState('Watermark');
   const [opacity, setOpacity] = useState(0.3);
   const [posX, setPosX] = useState(50);
   const [posY, setPosY] = useState(50);
   const [fontSize, setFontSize] = useState(40);
   const [watermarkImg, setWatermarkImg] = useState(null);
   const [outputFormat] = useState('png');
 
   const handleImageLoaded = useCallback((data) => {
     dispatch({ type: 'LOAD_IMAGE', ...data });
   }, []);
 
   const handleWatermarkFile = async (file) => {
     try {
       const img = await loadImageFromFile(file);
       setWatermarkImg(img);
     } catch {
       addToast('Failed to load watermark image', 'error');
     }
   };
 
   const handleApply = async () => {
     if (!state.image) return;
     dispatch({ type: 'PROCESSING' });
     try {
       const content = mode === 'text' ? text : watermarkImg;
       const canvas = waterImage(state.image, mode, content, {
         x: posX, y: posY, opacity, fontSize, color: '#ffffff'
       });
       const blob = await canvasToBlob(canvas, outputFormat, 100);
       const url = URL.createObjectURL(blob);
       dispatch({ type: 'DONE', preview: url, size: blob.size });
     } catch {
       dispatch({ type: 'ERROR' });
       addToast('Watermark failed', 'error');
     }
   };
 
   const handleDownload = () => {
     if (!state.preview) return;
     const a = document.createElement('a');
     a.href = state.preview;
     a.download = 'watermarked.' + getExt(outputFormat);
     a.click();
   };
 
   return (
     <div className="max-w-5xl mx-auto px-4 py-8">
       <h1 className="text-lg font-semibold text-zinc-200 mb-6">Watermark</h1>
       <div className="mb-6">
         <UploadZone onImageLoaded={handleImageLoaded} />
       </div>
       {state.image && (
         <div className="flex gap-6">
           <div className="w-64 shrink-0 space-y-3">
             <div className="flex bg-zinc-800 rounded p-0.5">
               {['text', 'image'].map(m => (
                 <button key={m} onClick={() => setMode(m)}
                   className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${
                     mode === m ? 'bg-zinc-700 text-zinc-200' : 'text-zinc-500'
                   }`}>{m === 'text' ? 'Text' : 'Image'}</button>
               ))}
             </div>
             {mode === 'text' ? (
               <>
                 <input type="text" value={text} onChange={e => setText(e.target.value)}
                   className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
                 <div>
                   <label className="block text-xs text-zinc-500 mb-1">Font Size: {fontSize}px</label>
                   <input type="range" min="12" max="120" value={fontSize}
                     onChange={e => setFontSize(Number(e.target.value))}
                     className="w-full accent-emerald-500" />
                 </div>
               </>
             ) : (
               <input type="file" accept="image/*" onChange={e => handleWatermarkFile(e.target.files[0])}
                 className="text-xs text-zinc-400" />
             )}
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Opacity: {(opacity * 100).toFixed(0)}%</label>
               <input type="range" min="0.05" max="1" step="0.05" value={opacity}
                 onChange={e => setOpacity(Number(e.target.value))}
                 className="w-full accent-emerald-500" />
             </div>
             <div className="grid grid-cols-2 gap-2">
               <div>
                 <label className="block text-xs text-zinc-500 mb-1">X</label>
                 <input type="number" value={posX} onChange={e => setPosX(Number(e.target.value))}
                   className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
               </div>
               <div>
                 <label className="block text-xs text-zinc-500 mb-1">Y</label>
                 <input type="number" value={posY} onChange={e => setPosY(Number(e.target.value))}
                   className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
               </div>
             </div>
             <button onClick={handleApply}
               className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-sm font-medium transition-colors">
               Apply Watermark
             </button>
             <button onClick={handleDownload}
               disabled={!state.preview}
               className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 disabled:text-zinc-600 text-zinc-300 rounded text-sm font-medium transition-colors">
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
