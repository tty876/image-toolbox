 export const SUPPORTED_INPUTS = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'image/gif', 'image/avif'];
 export const SUPPORTED_OUTPUTS = ['jpeg', 'png', 'webp', 'bmp'];
 export const MAX_FILE_SIZE = 50 * 1024 * 1024;
 
 export function formatSize(bytes) {
   if (bytes < 1024) return bytes + ' B';
   if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
   return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
 }
 
 export function getExt(format) {
   return format === 'jpeg' ? 'jpg' : format;
 }
