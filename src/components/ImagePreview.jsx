 import { formatSize } from '../utils/fileUtils';
 
 export default function ImagePreview({ original, originalSize, processed, processedSize, isProcessing }) {
   return (
     <div className="grid grid-cols-2 gap-4">
       <div>
         <div className="text-xs text-zinc-500 mb-2">Original</div>
         <div className="bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800">
           {original && <img src={original} alt="Original" className="w-full object-contain max-h-[400px]" />}
         </div>
         <div className="text-xs text-zinc-600 mt-1">{formatSize(originalSize)}</div>
       </div>
       <div>
         <div className="text-xs text-zinc-500 mb-2">Processed</div>
         <div className="bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800 relative">
           {isProcessing ? (
             <div className="flex items-center justify-center h-[200px] text-zinc-500 text-sm">Processing...</div>
           ) : processed ? (
             <img src={processed} alt="Processed" className="w-full object-contain max-h-[400px]" />
           ) : (
             <div className="flex items-center justify-center h-[200px] text-zinc-700 text-sm">Awaiting image</div>
           )}
         </div>
         {processed && originalSize > 0 && (
           <div className="text-xs mt-1">
             <span className="text-zinc-600">{formatSize(processedSize)}</span>
             <span className="text-emerald-500 ml-2">
               Saved {((1 - processedSize / originalSize) * 100).toFixed(0)}%
             </span>
           </div>
         )}
       </div>
     </div>
   );
 }
