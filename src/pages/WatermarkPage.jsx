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
  const [text, setText] = useState('水印文字');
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
      addToast('水印图片加载失败', 'error');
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
      addToast('添加水印失败', 'error');
    }
  };

  const handleDownload = () => {
    if (!state.preview) return;
    const a = document.createElement('a');
    a.href = state.preview;
    a.download = 'watermarked.' + getExt(outputFormat);
    a.click();
  };

  const Slider = ({ label, value, onChange, min, max, step, suffix }) => (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs text-zinc-500 font-medium">{label}</label>
        <span className="text-xs text-zinc-400 font-mono">{value}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step || 0.05} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-zinc-700 rounded-full appearance-none cursor-pointer accent-emerald-500" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <h1 className="text-xl font-semibold text-zinc-100 mb-8">添加水印</h1>
      <div className="mb-8">
        <UploadZone onImageLoaded={handleImageLoaded} />
      </div>
      {state.image && (
        <div className="flex gap-8">
          <div className="w-64 shrink-0 space-y-4">
            <div className="flex bg-zinc-800/50 rounded-lg p-1">
              {['text', 'image'].map(m => (
                <button key={m} onClick={() => setMode(m)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-all duration-150 ${
                    mode === m ? 'bg-zinc-700 text-zinc-200 shadow-sm' : 'text-zinc-500 hover:text-zinc-400'
                  }`}>{m === 'text' ? '文字水印' : '图片水印'}</button>
              ))}
            </div>
            {mode === 'text' ? (
              <>
                <input type="text" value={text} onChange={e => setText(e.target.value)}
                  className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-lg px-3 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all" />
                <Slider label="字体大小" value={fontSize} suffix="px" onChange={setFontSize} min={12} max={120} step={1} />
              </>
            ) : (
              <input type="file" accept="image/*" onChange={e => handleWatermarkFile(e.target.files[0])}
                className="text-xs text-zinc-400 bg-zinc-800/50 border border-zinc-700/50 rounded-lg px-3 py-1.5 w-full" />
            )}
            <Slider label="透明度" value={opacity} suffix="%" onChange={v => setOpacity(v)} min={0.05} max={1} step={0.05} display={v => (v*100).toFixed(0)} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-500 font-medium mb-1.5">X 位置</label>
                <input type="number" value={posX} onChange={e => setPosX(Number(e.target.value))}
                  className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-lg px-3 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50 transition-all" />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 font-medium mb-1.5">Y 位置</label>
                <input type="number" value={posY} onChange={e => setPosY(Number(e.target.value))}
                  className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-lg px-3 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50 transition-all" />
              </div>
            </div>
            <button onClick={handleApply}
              className="w-full py-2.5 rounded-lg text-sm font-medium transition-all duration-150 bg-emerald-600 hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-500/20 active:scale-[0.98] text-white">
              <span className="flex items-center justify-center gap-1.5">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                </svg>
                应用水印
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