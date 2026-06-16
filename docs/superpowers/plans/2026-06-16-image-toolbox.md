 # Image Toolbox Implementation Plan
 
 > **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
 
 **Goal:** Build a browser-based image toolbox (Compress, Convert, Crop, Watermark) as a React SPA and deploy to GitHub Pages.
 
 **Architecture:** Vite + React 18 + Tailwind CSS 3 + React Router 6. Pure client-side Canvas API image processing. Zero backend.
 
 **Tech Stack:** Vite, React 18, React Router 6, Tailwind CSS 3, Canvas API
 
 **File Structure:**
 ```
 src/
   main.jsx           - React entry, renders App
   App.jsx            - BrowserRouter + Routes
   index.css           - Tailwind directives + base styles
   components/
     Layout.jsx        - Header (nav) + Footer + Outlet
     UploadZone.jsx    - Drag/drop/click/paste upload
     ImagePreview.jsx  - Before/after image comparison + file size bar
     Toast.jsx         - Notification system
     ControlPanel.jsx  - Shared control panel shell
   pages/
     CompressPage.jsx  - Quality slider + dimension scale
     ConvertPage.jsx   - Format picker
     CropPage.jsx      - Crop box + dimension inputs
     WatermarkPage.jsx - Text/image overlay + position/opacity
   hooks/
     useImageReducer.js - Shared state reducer: idle/loaded/processing/done/error
   utils/
     canvasHelpers.js  - Canvas draw, toBlob, format conversion
     fileUtils.js      - Format detection, size formatting
   workers/
     processWorker.js  - OffscreenCanvas processing for large images
 ```
 
 ---
 
 ### Task 1: Scaffold Vite + React project
 
 **Files:**
 - Create: `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`
 
 - [ ] **Step 1: Create project with Vite**
 ```bash
 npm create vite@latest . -- --template react
 ```
 Expected: `package.json` created with react, react-dom, vite
 
 - [ ] **Step 2: Install dependencies**
 ```bash
 npm install react-router-dom@6
 npm install -D tailwindcss@3 postcss autoprefixer
 npx tailwindcss init -p
 ```
 Expected: All dependencies installed, tailwind.config.js and postcss.config.js created
 
 - [ ] **Step 3: Configure Tailwind**
 Update `tailwind.config.js`:
 ```js
 /** @type {import('tailwindcss').Config} */
 export default {
   content: ["./index.html", "./src/**/*.{js,jsx}"],
   darkMode: 'class',
   theme: { extend: {} },
   plugins: [],
 }
 ```
 
 - [ ] **Step 4: Set up base styles**
 Create `src/index.css` with Tailwind directives and dark theme base:
 ```css
 @tailwind base;
 @tailwind components;
 @tailwind utilities;
 
 body {
   @apply bg-zinc-950 text-zinc-300 antialiased;
 }
 ```
 
 - [ ] **Step 5: Set up App.jsx with initial route**
 ```jsx
 import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
 import Layout from './components/Layout';
 
 export default function App() {
   return (
     <BrowserRouter>
       <Routes>
         <Route element={<Layout />}>
           <Route path="/" element={<Navigate to="/compress" replace />} />
           <Route path="/compress" element={<div>Compress</div>} />
           <Route path="/convert" element={<div>Convert</div>} />
           <Route path="/crop" element={<div>Crop</div>} />
           <Route path="/watermark" element={<div>Watermark</div>} />
         </Route>
       </Routes>
     </BrowserRouter>
   );
 }
 ```
 
 - [ ] **Step 6: Verify dev server**
 ```bash
 npm run dev
 ```
 Expected: Dev server starts, page renders at localhost
 
 - [ ] **Step 7: Commit**
 ```bash
 git add . && git commit -m "feat: scaffold Vite + React + Tailwind + React Router"
 ```
 
 ---
 
 ### Task 2: Create Layout component
 
 **Files:**
 - Create: `src/components/Layout.jsx`
 
 - [ ] **Step 1: Create Layout with Header navigation**
 ```jsx
 import { Outlet, NavLink, useLocation } from 'react-router-dom';
 
 const tools = [
   { path: '/compress', label: 'Compress' },
   { path: '/convert', label: 'Convert' },
   { path: '/crop', label: 'Crop' },
   { path: '/watermark', label: 'Watermark' },
 ];
 
 export default function Layout() {
   const location = useLocation();
 
   return (
     <div className="min-h-screen flex flex-col">
       <header className="border-b border-zinc-800 bg-zinc-900">
         <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-1">
           <span className="text-zinc-100 font-semibold text-sm mr-4 tracking-wide">
             ImageToolbox
           </span>
           <nav className="flex gap-0.5">
             {tools.map(({ path, label }) => (
               <NavLink
                 key={path}
                 to={path}
                 className={({ isActive }) =>
                   `px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                     isActive
                       ? 'bg-zinc-800 text-zinc-100'
                       : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                   }`
                 }
               >
                 {label}
               </NavLink>
             ))}
           </nav>
         </div>
       </header>
       <main className="flex-1">
         <Outlet />
       </main>
       <footer className="border-t border-zinc-800 py-3 text-center text-xs text-zinc-600">
         Processed entirely in your browser. No data is ever uploaded.
       </footer>
     </div>
   );
 }
 ```
 
 - [ ] **Step 2: Verify render**
 Run `npm run dev`, open browser. Expected: Header with 4 tool tabs, footer visible, routing works.
 
 - [ ] **Step 3: Commit**
 ```bash
 git add . && git commit -m "feat: add Layout with header navigation"
 ```
 
 ---
 
 ### Task 3: Create Toast notification system
 
 **Files:**
 - Create: `src/components/Toast.jsx`
 
 - [ ] **Step 1: Create Toast component**
 ```jsx
 import { createContext, useContext, useState, useCallback } from 'react';
 
 const ToastContext = createContext(null);
 
 export function ToastProvider({ children }) {
   const [toasts, setToasts] = useState([]);
 
   const addToast = useCallback((message, type = 'error') => {
     const id = Date.now();
     setToasts(prev => [...prev, { id, message, type }]);
     setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
   }, []);
 
   return (
     <ToastContext.Provider value={{ addToast }}>
       {children}
       <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
         {toasts.map(toast => (
           <div
             key={toast.id}
             className={`px-4 py-2 rounded text-sm shadow-lg animate-in slide-in-from-right ${
               toast.type === 'error'
                 ? 'bg-red-900/90 text-red-200 border border-red-800'
                 : 'bg-emerald-900/90 text-emerald-200 border border-emerald-800'
             }`}
           >
             {toast.message}
           </div>
         ))}
       </div>
     </ToastContext.Provider>
   );
 }
 
 export function useToast() {
   return useContext(ToastContext);
 }
 ```
 
 - [ ] **Step 2: Wire ToastProvider into main.jsx**
 ```jsx
 import { ToastProvider } from './components/Toast';
 
 ReactDOM.createRoot(document.getElementById('root')).render(
   <React.StrictMode>
     <ToastProvider>
       <App />
     </ToastProvider>
   </React.StrictMode>
 );
 ```
 
 - [ ] **Step 3: Commit**
 ```bash
 git add . && git commit -m "feat: add Toast notification system"
 ```
 
 ---
 
 ### Task 4: Create canvas helpers and shared hooks
 
 **Files:**
 - Create: `src/utils/canvasHelpers.js`, `src/utils/fileUtils.js`, `src/hooks/useImageReducer.js`
 
 - [ ] **Step 1: Create canvasHelpers.js**
 ```js
 export function loadImageFromFile(file) {
   return new Promise((resolve, reject) => {
     const reader = new FileReader();
     reader.onload = () => {
       const img = new Image();
       img.onload = () => resolve(img);
       img.onerror = reject;
       img.src = reader.result;
     };
     reader.onerror = reject;
     reader.readAsDataURL(file);
   });
 }
 
 export function canvasToBlob(canvas, format, quality) {
   const mimeMap = {
     jpeg: 'image/jpeg',
     png: 'image/png',
     webp: 'image/webp',
     bmp: 'image/bmp',
   };
   const mime = mimeMap[format] || 'image/png';
   return new Promise((resolve) => {
     canvas.toBlob((blob) => resolve(blob), mime, quality / 100);
   });
 }
 
 export function compressImage(img, quality, format, maxWidth) {
   const canvas = document.createElement('canvas');
   const ctx = canvas.getContext('2d');
   const scale = maxWidth ? Math.min(1, maxWidth / img.width) : 1;
   canvas.width = img.width * scale;
   canvas.height = img.height * scale;
   ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
   return canvas;
 }
 
 export function convertImage(img, format) {
   const canvas = document.createElement('canvas');
   canvas.width = img.width;
   canvas.height = img.height;
   canvas.getContext('2d').drawImage(img, 0, 0);
   return canvas;
 }
 
 export function cropImage(img, x, y, w, h) {
   const canvas = document.createElement('canvas');
   canvas.width = w;
   canvas.height = h;
   canvas.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
   return canvas;
 }
 
 export function waterImage(img, type, content, opts = {}) {
   const { x = 0, y = 0, opacity = 0.5, fontSize = 40, fontFamily = 'sans-serif', color = '#ffffff' } = opts;
   const canvas = document.createElement('canvas');
   canvas.width = img.width;
   canvas.height = img.height;
   const ctx = canvas.getContext('2d');
   ctx.drawImage(img, 0, 0);
   ctx.globalAlpha = opacity;
 
   if (type === 'text') {
     ctx.font = `${fontSize}px ${fontFamily}`;
     ctx.fillStyle = color;
     ctx.fillText(content, x, y);
   } else if (type === 'image' && content) {
     ctx.drawImage(content, x, y, content.width, content.height);
   }
   return canvas;
 }
 ```
 
 - [ ] **Step 2: Create fileUtils.js**
 ```js
 export const SUPPORTED_INPUTS = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'image/gif', 'image/avif'];
 export const SUPPORTED_OUTPUTS = ['jpeg', 'png', 'webp', 'bmp'];
 export const MAX_FILE_SIZE = 50 * 1024 * 1024;
 export const MAX_BATCH = 10;
 
 export function formatSize(bytes) {
   if (bytes < 1024) return `${bytes} B`;
   if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
   return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
 }
 
 export function getExt(format) {
   return format === 'jpeg' ? 'jpg' : format;
 }
 ```
 
 - [ ] **Step 3: Create useImageReducer.js**
 ```js
 import { useReducer, useCallback } from 'react';
 
 const initialState = { status: 'idle', file: null, image: null, preview: null, originalSize: 0, processedSize: 0 };
 
 function reducer(state, action) {
   switch (action.type) {
     case 'LOAD_IMAGE':
       return { ...initialState, status: 'loaded', file: action.file, image: action.image, preview: action.preview, originalSize: action.file.size };
     case 'PROCESSING':
       return { ...state, status: 'processing' };
     case 'DONE':
       return { ...state, status: 'done', preview: action.preview, processedSize: action.size };
     case 'ERROR':
       return { ...state, status: 'error' };
     case 'RESET':
       return initialState;
     default:
       return state;
   }
 }
 
 export function useImageReducer() {
   return useReducer(reducer, initialState);
 }
 ```
 
 - [ ] **Step 4: Commit**
 ```bash
 git add . && git commit -m "feat: add canvas helpers, file utils, and image reducer hook"
 ```
 
 ---
 
 ### Task 5: Create UploadZone component
 
 **Files:**
 - Create: `src/components/UploadZone.jsx`
 
 - [ ] **Step 1: Create UploadZone**
 ```jsx
 import { useCallback, useRef } from 'react';
 import { useToast } from './Toast';
 import { SUPPORTED_INPUTS, MAX_FILE_SIZE, formatSize } from '../utils/fileUtils';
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
 
   const handlePaste = useCallback((e) => {
     const file = e.clipboardData?.files?.[0];
     if (file && SUPPORTED_INPUTS.includes(file.type)) processFile(file);
   }, [processFile]);
 
   return (
     <div
       className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
         dragOver ? 'border-emerald-500 bg-emerald-500/5' : 'border-zinc-700 hover:border-zinc-500'
       }`}
       onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
       onDragLeave={() => setDragOver(false)}
       onDrop={handleDrop}
       onClick={() => inputRef.current?.click()}
       onPaste={handlePaste}
       tabIndex={0}
     >
       {fileName ? (
         <div className="flex items-center justify-center gap-2 text-zinc-400">
           <span className="text-zinc-300">{fileName}</span>
           <button
             className="text-zinc-600 hover:text-red-400"
             onClick={(e) => { e.stopPropagation(); setFileName(''); setFileSize(0); }}
           >x</button>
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
 ```
 
 - [ ] **Step 2: Commit**
 ```bash
 git add . && git commit -m "feat: add UploadZone component with drag/drop/paste"
 ```
 
 ---
 
 ### Task 6: Create ImagePreview component
 
 **Files:**
 - Create: `src/components/ImagePreview.jsx`
 
 - [ ] **Step 1: Create ImagePreview with before/after comparison**
 ```jsx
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
 ```
 
 - [ ] **Step 2: Commit**
 ```bash
 git add . && git commit -m "feat: add ImagePreview with before/after comparison"
 ```
 
 ---
 
 ### Task 7: Create Compress tool page
 
 **Files:**
 - Create: `src/pages/CompressPage.jsx`
 
 - [ ] **Step 1: Create CompressPage**
 ```jsx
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
 
   const handleImageLoaded = useCallback((data) => {
     dispatch({ type: 'LOAD_IMAGE', ...data });
     processImage(data, quality, format, maxWidth);
   }, [quality, format, maxWidth]);
 
   const processImage = async (imgData, q, fmt, mw) => {
     if (!imgData?.image) return;
     dispatch({ type: 'PROCESSING' });
     try {
       const canvas = compressImage(imgData.image, q, fmt, mw);
       const blob = await canvasToBlob(canvas, fmt, q);
       const url = URL.createObjectURL(blob);
       dispatch({ type: 'DONE', preview: url, size: blob.size });
     } catch {
       dispatch({ type: 'ERROR' });
       addToast('Processing failed', 'error');
     }
   };
 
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
     a.download = `compressed.${getExt(format)}`;
     a.click();
   };
 
   return (
     <div className="max-w-5xl mx-auto px-4 py-8">
       <h1 className="text-lg font-semibold text-zinc-200 mb-6">Image Compress</h1>
       <div className="mb-6">
         <UploadZone onImageLoaded={handleImageLoaded} />
       </div>
       {state.image && (
         <div className="flex gap-6">
           <div className="w-64 shrink-0 space-y-4">
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Quality: {quality}%</label>
               <input type="range" min="1" max="100" value={quality}
                 onChange={e => handleParamChange(Number(e.target.value), format, maxWidth)}
                 className="w-full accent-emerald-500" />
             </div>
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Format</label>
               <select value={format} onChange={e => handleParamChange(quality, e.target.value, maxWidth)}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200">
                 <option value="jpeg">JPEG</option>
                 <option value="webp">WebP</option>
               </select>
             </div>
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Max Width (px, 0=original)</label>
               <input type="number" min="0" value={maxWidth}
                 onChange={e => handleParamChange(quality, format, Number(e.target.value))}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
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
 ```
 
 - [ ] **Step 2: Wire into App.jsx route**
 ```jsx
 import CompressPage from './pages/CompressPage';
 // In Routes: <Route path="/compress" element={<CompressPage />} />
 ```
 
 - [ ] **Step 3: Verify**
 Run `npm run dev`, navigate to /compress, upload an image, adjust quality slider, verify preview updates and download works.
 
 - [ ] **Step 4: Commit**
 ```bash
 git add . && git commit -m "feat: add Compress tool with quality slider and format picker"
 ```
 
 ---
 
 ### Task 8: Create Convert tool page
 
 **Files:**
 - Create: `src/pages/ConvertPage.jsx`
 
 - [ ] **Step 1: Create ConvertPage**
 ```jsx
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
 
   const handleImageLoaded = useCallback((data) => {
     dispatch({ type: 'LOAD_IMAGE', ...data });
     processImage(data, format);
   }, [format]);
 
   const processImage = async (imgData, fmt) => {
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
   };
 
   const handleFormatChange = (fmt) => {
     setFormat(fmt);
     if (state.image) processImage(state, fmt);
   };
 
   const handleDownload = () => {
     if (!state.preview) return;
     const a = document.createElement('a');
     a.href = state.preview;
     a.download = `converted.${getExt(format)}`;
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
 ```
 
 - [ ] **Step 2: Wire into App.jsx**
 ```jsx
 import ConvertPage from './pages/ConvertPage';
 // <Route path="/convert" element={<ConvertPage />} />
 ```
 
 - [ ] **Step 3: Commit**
 ```bash
 git add . && git commit -m "feat: add Convert tool with format picker"
 ```
 
 ---
 
 ### Task 9: Create Crop tool page
 
 **Files:**
 - Create: `src/pages/CropPage.jsx`
 
 - [ ] **Step 1: Create CropPage**
 ```jsx
 import { useState, useCallback, useRef } from 'react';
 import UploadZone from '../components/UploadZone';
 import { useImageReducer } from '../hooks/useImageReducer';
 import { cropImage, canvasToBlob } from '../utils/canvasHelpers';
 import { getExt } from '../utils/fileUtils';
 import { useToast } from '../components/Toast';
 
 export default function CropPage() {
   const [state, dispatch] = useImageReducer();
   const { addToast } = useToast();
   const canvasRef = useRef();
   const [crop, setCrop] = useState({ x: 0, y: 0, w: 100, h: 100 });
   const [dragging, setDragging] = useState(false);
   const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
   const [outputFormat, setOutputFormat] = useState('png');
 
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
       addToast('Crop failed', 'error');
     }
   };
 
   const handleDownload = () => {
     if (!state.preview) return;
     const a = document.createElement('a');
     a.href = state.preview;
     a.download = `cropped.${getExt(outputFormat)}`;
     a.click();
   };
 
   return (
     <div className="max-w-5xl mx-auto px-4 py-8">
       <h1 className="text-lg font-semibold text-zinc-200 mb-6">Crop & Resize</h1>
       <div className="mb-6">
         <UploadZone onImageLoaded={handleImageLoaded} />
       </div>
       {state.image && (
         <div className="flex gap-6">
           <div className="w-64 shrink-0 space-y-3">
             <div>
               <label className="block text-xs text-zinc-500 mb-1">X</label>
               <input type="number" min="0" max={state.image.width} value={crop.x}
                 onChange={e => setCrop({ ...crop, x: Number(e.target.value) })}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
             </div>
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Y</label>
               <input type="number" min="0" max={state.image.height} value={crop.y}
                 onChange={e => setCrop({ ...crop, y: Number(e.target.value) })}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
             </div>
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Width</label>
               <input type="number" min="1" max={state.image.width} value={crop.w}
                 onChange={e => setCrop({ ...crop, w: Number(e.target.value) })}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
             </div>
             <div>
               <label className="block text-xs text-zinc-500 mb-1">Height</label>
               <input type="number" min="1" max={state.image.height} value={crop.h}
                 onChange={e => setCrop({ ...crop, h: Number(e.target.value) })}
                 className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1.5 text-sm text-zinc-200" />
             </div>
             <button onClick={handleCrop}
               className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-sm font-medium transition-colors">
               Apply Crop
             </button>
             <button onClick={handleDownload}
               disabled={!state.preview}
               className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 disabled:text-zinc-600 text-zinc-300 rounded text-sm font-medium transition-colors">
               Download
             </button>
           </div>
           <div className="flex-1 bg-zinc-900 rounded-lg border border-zinc-800 p-4 flex items-center justify-center">
             <div className="relative inline-block">
               <img src={state.image.src} alt="Crop" className="max-h-[400px] max-w-full" />
               <div
                 className="absolute border-2 border-emerald-500 bg-emerald-500/10 cursor-move"
                 style={{ left: crop.x, top: crop.y, width: crop.w, height: crop.h }}
               />
             </div>
           </div>
         </div>
       )}
     </div>
   );
 }
 ```
 
 - [ ] **Step 2: Wire into App.jsx**
 
 - [ ] **Step 3: Commit**
 ```bash
 git add . && git commit -m "feat: add Crop tool with position/size inputs"
 ```
 
 ---
 
 ### Task 10: Create Watermark tool page
 
 **Files:**
 - Create: `src/pages/WatermarkPage.jsx`
 
 - [ ] **Step 1: Create WatermarkPage**
 ```jsx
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
   const [outputFormat, setOutputFormat] = useState('png');
 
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
     a.download = `watermarked.${getExt(outputFormat)}`;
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
 ```
 
 - [ ] **Step 2: Wire into App.jsx**
 
 - [ ] **Step 3: Commit**
 ```bash
 git add . && git commit -m "feat: add Watermark tool with text/image overlay"
 ```
 
 ---
 
 ### Task 11: Deploy to GitHub Pages
 
 **Files:**
 - Modify: `vite.config.js` (add base path)
 - Create: `.github/workflows/deploy.yml`
 
 - [ ] **Step 1: Configure Vite base path**
 Update `vite.config.js`:
 ```js
 export default defineConfig({
   plugins: [react()],
   base: '/image-toolbox/',
 });
 ```
 
 - [ ] **Step 2: Create GitHub Actions deploy workflow**
 Create `.github/workflows/deploy.yml`:
 ```yaml
 name: Deploy to GitHub Pages
 on:
   push:
     branches: [master, main]
 jobs:
   deploy:
     runs-on: ubuntu-latest
     permissions:
       contents: read
       pages: write
       id-token: write
     environment:
       name: github-pages
       url: ${{ steps.deployment.outputs.page_url }}
     steps:
       - uses: actions/checkout@v4
       - uses: actions/setup-node@v4
         with:
           node-version: 20
       - run: npm ci
       - run: npm run build
       - uses: actions/configure-pages@v4
       - uses: actions/upload-pages-artifact@v3
         with:
           path: dist
       - id: deployment
         uses: actions/deploy-pages@v4
 ```
 
 - [ ] **Step 3: Build and verify locally**
 ```bash
 npm run build
 ```
 Expected: `dist/` folder created with static files.
 
 - [ ] **Step 4: Push to GitHub**
 ```bash
 git add .
 git commit -m "feat: configure GitHub Pages deployment"
 git push origin master
 ```
 
 - [ ] **Step 5: Enable GitHub Pages**
 In repo Settings > Pages, set source to "GitHub Actions" and trigger the deploy.
 
 ---
