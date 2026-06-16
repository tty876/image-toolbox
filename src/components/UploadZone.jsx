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
      addToast('不支持的图片格式', 'error');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      addToast('文件超过 50MB 限制', 'error');
      return;
    }
    try {
      const img = await loadImageFromFile(file);
      setFileName(file.name);
      onImageLoaded({ file, image: img, preview: img.src, originalSize: file.size });
    } catch {
      addToast('图片加载失败', 'error');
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
      className={`relative border-2 border-dashed rounded-xl p-14 text-center cursor-pointer transition-all duration-200 ${
        dragOver
          ? 'border-emerald-400/80 bg-emerald-500/5 scale-[1.01] shadow-lg shadow-emerald-500/5'
          : 'border-zinc-700/60 hover:border-zinc-500/80 hover:bg-zinc-900/50'
      }`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      tabIndex={0}
    >
      {fileName ? (
        <div className="flex flex-col items-center gap-2">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400">
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          <span className="text-zinc-300 text-sm font-medium">{fileName}</span>
          <button
            className="text-zinc-500 hover:text-red-400 mt-1 transition-colors"
            onClick={(e) => { e.stopPropagation(); setFileName(''); }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>
            </svg>
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-zinc-800/60 flex items-center justify-center mb-1">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </div>
          <div className="text-zinc-400 text-sm font-medium">拖放图片、点击或粘贴上传</div>
          <div className="text-xs text-zinc-600">支持 JPEG、PNG、WebP、BMP、GIF、AVIF - 最大 50MB</div>
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}