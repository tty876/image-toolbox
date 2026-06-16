import { formatSize } from '../utils/fileUtils';

export default function ImagePreview({ original, originalSize, processed, processedSize, isProcessing }) {
  const savedPercent = processed && originalSize > 0 ? ((1 - processedSize / originalSize) * 100).toFixed(0) : 0;

  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <div className="text-xs text-zinc-500 mb-2.5 font-medium tracking-wide">原始图片</div>
        <div className="bg-zinc-900/80 rounded-xl overflow-hidden border border-zinc-800/70 shadow-lg shadow-black/20">
          {original && <img src={original} alt="Original" className="w-full object-contain max-h-[380px]" />}
        </div>
        <div className="text-xs text-zinc-600 mt-1.5 ml-0.5">{formatSize(originalSize)}</div>
      </div>
      <div>
        <div className="text-xs text-zinc-500 mb-2.5 font-medium tracking-wide">处理后</div>
        <div className="bg-zinc-900/80 rounded-xl overflow-hidden border border-zinc-800/70 shadow-lg shadow-black/20 relative">
          {isProcessing ? (
            <div className="flex flex-col items-center justify-center h-[200px] text-zinc-500 text-sm gap-2">
              <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
              处理中...
            </div>
          ) : processed ? (
            <img src={processed} alt="Processed" className="w-full object-contain max-h-[380px]" />
          ) : (
            <div className="flex items-center justify-center h-[200px] text-zinc-700 text-sm">等待上传图片</div>
          )}
        </div>
        {processed && originalSize > 0 && (
          <div className="flex items-baseline gap-2 text-xs mt-1.5 ml-0.5">
            <span className="text-zinc-500">{formatSize(processedSize)}</span>
            <span className="text-emerald-400 font-semibold">
              节省 {savedPercent}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}