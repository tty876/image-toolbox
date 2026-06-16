import { Outlet, NavLink } from 'react-router-dom';

const tools = [
  { path: '/compress', label: '图片压缩', icon: 'M11 4a1 1 0 0 1 1 1v6a1 1 0 0 1-2 0V5a1 1 0 0 1 1-1zm4 8V5a1 1 0 0 1 2 0v7a1 1 0 0 1-2 0zm-7 3V8a1 1 0 0 1 2 0v7a1 1 0 0 1-2 0zm10-3V8a1 1 0 0 1 2 0v4a1 1 0 0 1-2 0z' },
  { path: '/convert', label: '格式转换', icon: 'M4 8h12M4 8a4 4 0 0 1 4-4h8M4 8a4 4 0 0 0 4 4h8m-8 0a4 4 0 0 0 4-4m0 0h2a4 4 0 0 1 4 4v4a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2' },
  { path: '/crop', label: '裁剪调整', icon: 'M5 2v14h14M2 5l3 3-3 3M19 5l-3 3 3 3' },
  { path: '/watermark', label: '添加水印', icon: 'M12 20h9M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z' },
];

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950">
      <header className="border-b border-zinc-800/80 bg-zinc-900/60 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            <span className="text-zinc-100 font-semibold text-sm">
              图片工具箱
            </span>
          </div>
          <nav className="flex gap-0.5">
            {tools.map(({ path, label, icon }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40'
                  }`
                }
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={icon}/>
                </svg>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1 pb-16">
        <Outlet />
      </main>
      <footer className="border-t border-zinc-800/60 py-4 text-center text-xs text-zinc-500">
        所有图片处理均在浏览器内完成，不会上传任何数据。
      </footer>
    </div>
  );
}