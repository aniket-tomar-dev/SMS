import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  CalendarCheck,
  CreditCard,
  Clock,
  FileSpreadsheet,
  BookOpen,
  Bell,
  MessageSquare,
  Sparkles,
  BarChart3,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/', roles: ['ADMIN'] },
    { label: 'Teaching Home', icon: LayoutDashboard, path: '/', roles: ['TEACHER'] },
    { label: 'My Learning', icon: LayoutDashboard, path: '/', roles: ['STUDENT'] },
    { label: 'Family Portal', icon: LayoutDashboard, path: '/', roles: ['PARENT'] },
    { label: 'Students', icon: GraduationCap, path: '/students', roles: ['ADMIN', 'TEACHER'] },
    { label: 'Teachers', icon: Users, path: '/teachers', roles: ['ADMIN'] },
    { label: 'Attendance', icon: CalendarCheck, path: '/attendance', roles: ['ADMIN', 'TEACHER'] },
    { label: 'Fees & Finance', icon: CreditCard, path: '/fees', roles: ['ADMIN'] },
    { label: 'Timetable', icon: Clock, path: '/timetable', roles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
    { label: 'Exams & Grades', icon: FileSpreadsheet, path: '/exams', roles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
    { label: 'Homework & Library', icon: BookOpen, path: '/homework', roles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
    { label: 'Notices & Events', icon: Bell, path: '/notices', roles: ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
    { label: 'Communication', icon: MessageSquare, path: '/chat', roles: ['ADMIN'] },
    { label: 'AI Assistant', icon: Sparkles, path: '/ai-assistant', highlight: true, roles: ['ADMIN'] },
    { label: 'Reports', icon: BarChart3, path: '/reports', roles: ['ADMIN'] },
  ];
  const visibleNavItems = navItems.filter((item) => item.roles.includes(user?.role || ''));

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900';
      case 'TEACHER': return 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900';
      case 'STUDENT': return 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900';
      case 'PARENT': return 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900';
      default: return 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-[#FFFDFB] dark:bg-stone-900 border-r border-[#EFE7DA] dark:border-stone-800 flex flex-col h-screen select-none shrink-0 transition-colors duration-200">
      {/* Brand Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-[#EFE7DA] dark:border-stone-800">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div>
          <div className="font-bold text-lg tracking-tight text-stone-900 dark:text-white flex items-center gap-1.5">
            EduFlow
            <span className="text-[10px] font-semibold uppercase tracking-wider bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-1.5 py-0.5 rounded">v1.0</span>
          </div>
          <div className="text-xs text-stone-400 dark:text-stone-500 font-medium">School Management</div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500">
          Main Navigation
        </div>
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 font-semibold shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-[#F7F1E8]/70 dark:hover:bg-stone-800/60'
                } ${item.highlight && !location.pathname.startsWith(item.path) ? 'text-brand-600 dark:text-brand-400' : ''}`
              }
            >
              <Icon className={`w-4 h-4 shrink-0 ${item.highlight ? 'text-brand-500' : ''}`} />
              <span className="flex-1">{item.label}</span>
              {item.highlight && (
                <span className="text-[10px] bg-gradient-to-r from-brand-500 to-amber-500 text-white font-bold px-1.5 py-0.5 rounded-full shadow-xs">
                  AI
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* User & Role Drawer */}
      <div className="p-3 border-t border-[#EFE7DA] dark:border-stone-800 bg-[#FAF5EE]/50 dark:bg-stone-950/40">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white dark:hover:bg-stone-800/80 transition-all cursor-pointer group">
          <img
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
            alt={user?.firstName}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-brand-100 dark:ring-stone-700"
          />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
              {user ? `${user.firstName} ${user.lastName}` : 'Guest User'}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border ${getRoleBadgeColor(user?.role)}`}>
                {user?.role || 'ROLE'}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            className="p-1.5 text-stone-400 dark:text-stone-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
