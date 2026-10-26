import React from 'react';
import { NavLink } from 'react-router-dom';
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
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { label: 'Students', icon: GraduationCap, path: '/students' },
    { label: 'Teachers', icon: Users, path: '/teachers' },
    { label: 'Attendance', icon: CalendarCheck, path: '/attendance' },
    { label: 'Fees & Finance', icon: CreditCard, path: '/fees' },
    { label: 'Timetable', icon: Clock, path: '/timetable' },
    { label: 'Exams & Grades', icon: FileSpreadsheet, path: '/exams' },
    { label: 'Homework & Library', icon: BookOpen, path: '/homework' },
    { label: 'Notices & Events', icon: Bell, path: '/notices' },
    { label: 'Communication', icon: MessageSquare, path: '/chat' },
    { label: 'AI Assistant', icon: Sparkles, path: '/ai-assistant', highlight: true },
    { label: 'Reports', icon: BarChart3, path: '/reports' },
  ];

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'TEACHER': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'STUDENT': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'PARENT': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-stone-100 text-stone-700 border-stone-200';
    }
  };

  return (
    <aside className="w-64 bg-[#FFFDFB] border-r border-[#EFE7DA] flex flex-col h-screen select-none shrink-0 transition-all">
      {/* Brand Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-[#EFE7DA]">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div>
          <div className="font-bold text-lg tracking-tight text-stone-900 flex items-center gap-1.5">
            EduFlow
            <span className="text-[10px] font-semibold uppercase tracking-wider bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded">v1.0</span>
          </div>
          <div className="text-xs text-stone-400 font-medium">School Management</div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-stone-400">
          Main Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-brand-50 text-brand-600 font-semibold shadow-sm'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-[#F7F1E8]/70'
                } ${item.highlight && !location.pathname.startsWith(item.path) ? 'text-brand-600' : ''}`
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
      <div className="p-3 border-t border-[#EFE7DA] bg-[#FAF5EE]/50">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white transition-all cursor-pointer group">
          <img
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
            alt={user?.firstName}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-brand-100"
          />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-stone-900 truncate">
              {user ? `${user.firstName} ${user.lastName}` : 'Guest User'}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border ${getRoleBadgeColor(user?.role)}`}>
                {user?.role || 'ROLE'}
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            title="Log out"
            className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
