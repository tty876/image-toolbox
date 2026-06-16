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
             className={`px-4 py-2 rounded text-sm shadow-lg ${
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
