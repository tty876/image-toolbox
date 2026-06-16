 import { useCallback, useRef, useState } from 'react';
 import { useToast } from './Toast';
 import { SUPPORTED_INPUTS, MAX_FILE_SIZE } from '../utils/fileUtils';
 import { loadImageFromFile } from '../utils/canvasHelpers';
 
 export default function UploadZone({ onImageLoaded }) {
   const { addToast } = useToast();
   const inputRef = useRef();
   const [dragOver, setDragOver] = useState(false);
   const [fileName, setFileName] = useState('');
 
   const processFile = useCallback(async (file) => {
     if (!SUPPORTED_INPUTS.includes(file.type)) {
       addToast('Format not supported', 'error');
       return;
     }
     if (file.size > MAX_FILE_SIZE) {
       addToast('File exceeds 50 MB limit', 'error');
       return;
     }
     try {
       const img = await loadImageFromFile(file);
       setFileName(file.name);
       onImageLoaded({ file, image: img, preview: img.src, originalSize: file.size });
     } catch {
       addToast('Failed to load image', 'error');
     }
   }, [onImageLoaded, addToast]);
 
   const handleFile = (e) => {
     const file = e.target.files?.[0];
     if (file) processFile(file);
   };
 
   const handleDrop = (e) => {
     e.preventDefault();
     setDragOver(false);
     const file = e.dataTransfer.files[0];
     if (file) processFile(file);
   };
 
   return (
     <div
       className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
         dragOver ? 'border-emerald-500 bg-emerald-500/5' : 'border-zinc-700 hover:border-zinc-500'
       }`}
       onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
       onDragLeave={() => setDragOver(false)}
       onDrop={handleDrop}
       onClick={() => inputRef.current?.click()}
       tabIndex={0}
     >
       {fileName ? (
         <div className="flex items-center justify-center gap-2 text-zinc-400">
           <span className="text-zinc-300">{fileName}</span>
           <button
             className="text-zinc-600 hover:text-red-400 text-lg"
             onClick={(e) => { e.stopPropagation(); setFileName(''); }}
           >&times;</button>
         </div>
       ) : (
         <div>
           <div className="text-zinc-500 mb-2">Drop image here, click, or paste</div>
           <div className="text-xs text-zinc-600">JPEG, PNG, WebP, BMP, GIF, AVIF - up to 50 MB</div>
         </div>
       )}
       <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
     </div>
   );
 }
