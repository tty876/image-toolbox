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
     ctx.font = fontSize + 'px ' + fontFamily;
     ctx.fillStyle = color;
     ctx.fillText(content, x, y);
   } else if (type === 'image' && content) {
     ctx.drawImage(content, x, y, content.width, content.height);
   }
   return canvas;
 }
