import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { invitationsApi, notificationsApi } from '../../lib/api';

const navItems = [
  { to: '/dashboard', label: 'الرئيسية', icon: LayoutDashboard },
  { to: '/projects', label: 'المشاريع', icon: FolderKanban },
  { to: '/my-tasks', label: 'المهام', icon: CheckSquare },
  { to: '/inbox', label: 'الإشعارات والدعوات', icon: Bell, showBadge: true },
  { to: '/settings', label: 'الإعدادات', icon: Settings },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadCounts = async () => {
      try {
        const [notifications, invitations] = await Promise.all([
          notificationsApi.list().catch(() => []),
          invitationsApi.list().catch(() => []),
        ]);
        if (!active) return;
        const unreadNotifs = notifications.filter((n) => !n.is_read).length;
        setUnreadCount(unreadNotifs + invitations.length);
      } catch {
        // ignore
      }
    };
    void loadCounts();
    const timer = setInterval(() => void loadCounts(), 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    showToast('تم تسجيل الخروج', 'info');
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white">
      <div className="h-20 px-5 flex items-center justify-between border-b border-slate-100">
        <Link to="/" className="flex items-center gap-1.5">
          <img src="/logos/logo-dark.svg" alt="Artisan" className="w-10 h-10 object-contain" />
          <span className="text-2xl font-extrabold tracking-tight text-slate-900">RTISAN</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                isActive
                  ? 'bg-[#C7DBF3] text-[#010101] shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <item.icon className="w-5 h-5 shrink-0" />
              {item.label}
            </span>
            {item.showBadge && unreadCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-bold bg-rose-500 text-white">
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100 space-y-3">
        {user && (
          <div className="flex items-center gap-3 px-2">
            <img
              src={`/avatars/${user.avatar_index ?? 0}.png`}
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover border-2 border-[#C7DBF3] bg-[#010101]"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-sm font-bold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          تسجيل الخروج
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#EFEFEF] flex">
      {/* Desktop Sidebar (RTL Right Side, matching PMS-main Navpar.vue) */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-l border-slate-200 sticky top-0 h-screen shadow-xs">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside className="w-64 h-full bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar (matching PMS-main Navpar.vue) */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-1 hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                placeholder="اكتب ما تريد البحث عنه..."
                className="w-full rounded-xl bg-slate-100 border border-transparent focus:border-[#2761BA] focus:bg-white pr-10 pl-4 py-2 text-sm outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/inbox"
              className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              title="الإشعارات"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 left-1.5 w-2.5 h-2.5 rounded-full bg-rose-500" />
              )}
            </Link>
            <Link to="/settings" title="الملف الشخصي">
              <img
                src={`/avatars/${user?.avatar_index ?? 0}.png`}
                alt={user?.name ?? 'User'}
                className="w-10 h-10 rounded-full object-cover border-2 border-[#C7DBF3] bg-[#010101]"
              />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
