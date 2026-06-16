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
      addToast('裁剪失败', 'error');
    }
  };

  const handleDownload = () => {
    if (!state.preview) return;
    const a = document.createElement('a');
    a.href = state.preview;
    a.download = 'cropped.' + getExt(outputFormat);
    a.click();
  };

  const Field = ({ label, value, max, onChange }) => (
    <div>
      <label className="block text-xs text-zinc-500 font-medium mb-1.5">{label}</label>
      <input type="number" min="0" max={max} value={value} onChange={onChange}
        className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <h1 className="text-xl font-semibold text-zinc-100 mb-8">裁剪图片</h1>
      <div className="mb-8">
        <UploadZone onImageLoaded={handleImageLoaded} />
      </div>
      {state.image && (
        <div className="flex gap-8">
          <div className="w-64 shrink-0 space-y-4">
            <Field label="X 坐标" value={crop.x} max={state.image.width} onChange={e => setCrop({ ...crop, x: Number(e.target.value) })} />
            <Field label="Y 坐标" value={crop.y} max={state.image.height} onChange={e => setCrop({ ...crop, y: Number(e.target.value) })} />
            <Field label="宽度" value={crop.w} max={state.image.width} onChange={e => setCrop({ ...crop, w: Math.max(1, Number(e.target.value)) })} />
            <Field label="高度" value={crop.h} max={state.image.height} onChange={e => setCrop({ ...crop, h: Math.max(1, Number(e.target.value)) })} />
            <button onClick={handleCrop}
              className="w-full py-2.5 rounded-lg text-sm font-medium transition-all duration-150 bg-emerald-600 hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-500/20 active:scale-[0.98] text-white">
              <span className="flex items-center justify-center gap-1.5">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>
                </svg>
                执行裁剪
              </span>
            </button>
            <button onClick={handleDownload} disabled={!state.preview}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 bg-zinc-800/80 hover:bg-zinc-700 active:scale-[0.98] disabled:bg-zinc-800/40 disabled:text-zinc-600 disabled:active:scale-100 text-zinc-300">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              下载图片
            </button>
          </div>
          <div className="flex-1 bg-zinc-900/80 rounded-xl border border-zinc-800/70 shadow-lg shadow-black/20 p-5 flex items-center justify-center">
            <div className="relative inline-block rounded-lg overflow-hidden">
              <img src={state.image.src} alt="Crop" className="max-h-[420px] max-w-full" />
              <div
                className="absolute border-2 border-emerald-400 bg-emerald-400/10 cursor-move rounded-sm"
                style={{ left: crop.x, top: crop.y, width: crop.w, height: crop.h }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}