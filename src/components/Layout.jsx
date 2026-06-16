 import { Outlet, NavLink } from 'react-router-dom';
 
 const tools = [
   { path: '/compress', label: 'Compress' },
   { path: '/convert', label: 'Convert' },
   { path: '/crop', label: 'Crop' },
   { path: '/watermark', label: 'Watermark' },
 ];
 
 export default function Layout() {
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
