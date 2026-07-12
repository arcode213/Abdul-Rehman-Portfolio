import { useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth';

const TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/projects': 'Projects',
  '/blogs': 'Blog Posts',
  '/skills': 'Skills',
  '/testimonials': 'Testimonials',
  '/media': 'Media Library',
  '/messages': 'Inquiries',
  '/settings': 'Site Settings',
};

export function Header() {
  const { pathname } = useLocation();
  const user = useAuthStore((s) => s.user);
  const title = TITLES[pathname] || 'Dashboard';

  return (
    <header className="flex justify-between items-center mb-8 pb-5 border-b border-zinc-800">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white capitalize">{title}</h2>
        <p className="text-xs text-zinc-500 mt-1">Manage and sync dynamic portfolio content instantly</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-xs text-zinc-300 font-medium">{user?.username || 'Admin'}</p>
          <p className="text-[10px] text-zinc-500">{user?.email || ''}</p>
        </div>
        <div className="w-9 h-9 rounded-full bg-violet-600/20 border border-violet-600/30 flex items-center justify-center text-violet-300 font-bold text-sm">
          {(user?.username || 'A').charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
