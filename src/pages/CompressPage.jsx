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
      addToast('处理失败', 'error');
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

  const Btn = ({ onClick, disabled, children }) => (
    <button onClick={onClick} disabled={disabled}
      className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 bg-emerald-600 hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-500/20 active:scale-[0.98] disabled:bg-zinc-800 disabled:text-zinc-500 disabled:hover:shadow-none disabled:active:scale-100 text-white">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      {children}
    </button>
  );

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <h1 className="text-xl font-semibold text-zinc-100 mb-8">图片压缩</h1>
      <div className="mb-8">
        <UploadZone onImageLoaded={handleImageLoaded} />
      </div>
      {state.image && (
        <div className="flex gap-8">
          <div className="w-64 shrink-0 space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-zinc-500 font-medium">质量</label>
                <span className="text-xs text-zinc-300 font-mono">{quality}%</span>
              </div>
              <input type="range" min="1" max="100" value={quality}
                onChange={e => handleParamChange(Number(e.target.value), format, maxWidth)}
                className="w-full h-1.5 bg-zinc-700 rounded-full appearance-none cursor-pointer accent-emerald-500" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 font-medium mb-2">输出格式</label>
              <div className="grid grid-cols-2 gap-2">
                {['jpeg','webp'].map(fmt => (
                  <button key={fmt}
                    onClick={() => handleParamChange(quality, fmt, maxWidth)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all duration-150 ${
                      format === fmt
                        ? 'bg-emerald-600/20 border-emerald-500/60 text-emerald-300'
                        : 'bg-zinc-800/50 border-zinc-700/50 text-zinc-500 hover:text-zinc-300 hover:border-zinc-600'
                    }`}>{fmt.toUpperCase()}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-500 font-medium mb-2">最大宽度 (px)</label>
              <div className="relative">
                <input type="number" min="0" value={maxWidth}
                  onChange={e => handleParamChange(quality, format, Number(e.target.value))}
                  className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-600 pointer-events-none">
                  {maxWidth === 0 ? '原尺寸' : ''}
                </span>
              </div>
            </div>
            <Btn onClick={handleDownload} disabled={!state.preview}>下载图片</Btn>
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