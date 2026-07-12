import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  FileEdit,
  Image as ImageIcon,
  Settings,
  LogOut,
  MessageSquare,
  Sparkles,
  Quote,
  Tags,
  Briefcase,
} from 'lucide-react';
import { authApi } from '../../services/api';
import { useAuthStore } from '../../store/auth';
import { toast } from '../../store/toast';

const menuItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/blogs', label: 'Blog Posts', icon: FileEdit },
  { to: '/skills', label: 'Skills', icon: Sparkles },
  { to: '/experience', label: 'Experience', icon: Briefcase },
  { to: '/testimonials', label: 'Testimonials', icon: Quote },
  { to: '/media', label: 'Media Library', icon: ImageIcon },
  { to: '/messages', label: 'Inquiries', icon: MessageSquare },
  { to: '/settings', label: 'Site Settings', icon: Settings },
];

export function Sidebar() {
  const navigate = useNavigate();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      /* ignore — clear locally regardless */
    }
    clearAuth();
    toast.info('Signed out');
    navigate('/login', { replace: true });
  };

  return (
    <aside className="w-64 cms-sidebar flex flex-col justify-between p-6">
      <div>
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center font-bold text-white shadow-lg">
            CMS
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-white">Dev Admin</h1>
            <p className="text-[10px] text-zinc-500">100% Free Lifecycle</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-violet-600/15 border border-violet-600/30 text-violet-400'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/40 border border-transparent'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout Session</span>
        </button>
      </div>
    </aside>
  );
}
