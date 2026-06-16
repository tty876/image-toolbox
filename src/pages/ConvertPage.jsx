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
      addToast('转换失败', 'error');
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
    <div className="max-w-5xl mx-auto px-5 py-10">
      <h1 className="text-xl font-semibold text-zinc-100 mb-8">格式转换</h1>
      <div className="mb-8">
        <UploadZone onImageLoaded={handleImageLoaded} />
      </div>
      {state.image && (
        <div className="flex gap-8">
          <div className="w-64 shrink-0 space-y-5">
            <div>
              <label className="block text-xs text-zinc-500 font-medium mb-2">输出格式</label>
              <div className="grid grid-cols-2 gap-2">
                {SUPPORTED_OUTPUTS.map(fmt => (
                  <button key={fmt}
                    onClick={() => handleFormatChange(fmt)}
                    className={`px-3 py-2.5 rounded-lg text-sm font-semibold border transition-all duration-150 ${
                      format === fmt
                        ? 'bg-emerald-600/20 border-emerald-500/60 text-emerald-300 shadow-sm'
                        : 'bg-zinc-800/50 border-zinc-700/50 text-zinc-500 hover:text-zinc-300 hover:border-zinc-600'
                    }`}>
                    {fmt.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={handleDownload} disabled={!state.preview}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 bg-emerald-600 hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-500/20 active:scale-[0.98] disabled:bg-zinc-800 disabled:text-zinc-500 disabled:hover:shadow-none disabled:active:scale-100 text-white">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              下载图片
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