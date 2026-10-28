import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Bell,
  School,
  ChevronDown,
  Check,
  UserCheck,
  X,
  Sun,
  Moon,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { api } from "../../services/api";
import { RoleType } from "../../../../../packages/shared-types";
import { useNavigate } from "react-router-dom";

export const Header: React.FC = () => {
  const { user, switchDemoRole, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    students: any[];
    classes: any[];
    teachers: any[];
  } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (user?.role === "ADMIN" && searchQuery.trim().length >= 2) {
        setIsSearching(true);
        try {
          const res = await api.get(
            `/dashboard/search?q=${encodeURIComponent(searchQuery)}`,
          );
          setSearchResults(res);
        } catch (err) {
          console.error(err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults(null);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, user?.role]);

  // Click outside to close search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchResults(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const roles: { role: RoleType; label: string; desc: string }[] = [
    {
      role: "ADMIN",
      label: "Admin / Principal",
      desc: "Sarah Jenkins (Full control, finances, reports)",
    },
    {
      role: "TEACHER",
      label: "Teacher",
      desc: "Robert Hayes (Math & Physics, attendance, exams)",
    },
    {
      role: "STUDENT",
      label: "Student",
      desc: "Liam Carter (Grade 10-A, attendance, results)",
    },
    {
      role: "PARENT",
      label: "Parent / Guardian",
      desc: "David Carter (Parent of Liam, fee receipts)",
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="h-16 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border-b border-[#EFE7DA] dark:border-stone-800 px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs transition-colors duration-200">
      {/* Left: School Selector */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5 px-3 py-1.5 bg-[#FAF6F0] dark:bg-stone-800 rounded-xl border border-[#EDE3D4] dark:border-stone-700 text-stone-800 dark:text-stone-200 text-sm font-medium">
          <School className="w-4 h-4 text-brand-500" />
          <span className="font-semibold text-stone-900 dark:text-stone-100">
            {user?.schoolName || "Oakridge International Academy"}
          </span>
          <span className="text-xs bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 font-bold px-1.5 py-0.5 rounded">
            2026-27
          </span>
        </div>
      </div>

      {user?.role === "ADMIN" && (
        <div ref={searchRef} className="relative flex-1 max-w-md mx-6">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search students, classes, teachers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl pl-10 pr-9 py-2 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Global Search Results Dropdown */}
        {searchResults && (
          <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-stone-900 rounded-2xl shadow-xl border border-[#EBE1D2] dark:border-stone-800 p-3 space-y-3 z-50 max-h-96 overflow-y-auto">
            {searchResults.students.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase text-stone-400 dark:text-stone-500 px-2 pb-1">
                  Students
                </div>
                {searchResults.students.map((s: any) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setSearchResults(null);
                      setSearchQuery("");
                      navigate(`/students?highlight=${s.id}`);
                    }}
                    className="p-2 hover:bg-[#FAF6F0] dark:hover:bg-stone-800 rounded-lg cursor-pointer flex items-center justify-between text-sm"
                  >
                    <div>
                      <span className="font-medium text-stone-900 dark:text-stone-100">
                        {s.name}
                      </span>
                      <span className="text-xs text-stone-500 dark:text-stone-400 ml-2">
                        ({s.admission_no})
                      </span>
                    </div>
                    <span className="text-xs bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-2 py-0.5 rounded">
                      {s.class_name} - {s.section_name}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {searchResults.teachers.length > 0 && (
              <div>
                <div className="text-[11px] font-bold uppercase text-stone-400 dark:text-stone-500 px-2 pb-1">
                  Teachers
                </div>
                {searchResults.teachers.map((t: any) => (
                  <div
                    key={t.id}
                    onClick={() => {
                      setSearchResults(null);
                      setSearchQuery("");
                      navigate("/teachers");
                    }}
                    className="p-2 hover:bg-[#FAF6F0] dark:hover:bg-stone-800 rounded-lg cursor-pointer flex items-center justify-between text-sm"
                  >
                    <span className="font-medium text-stone-900 dark:text-stone-100">
                      {t.name}
                    </span>
                    <span className="text-xs text-brand-600 dark:text-brand-400">
                      {t.specialization}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {searchResults.students.length === 0 &&
              searchResults.teachers.length === 0 && (
                <div className="text-center py-4 text-xs text-stone-500 dark:text-stone-400">
                  No matching results found for "{searchQuery}"
                </div>
              )}
          </div>
        )}
      </div>
      )}

      {/* Right: Theme Toggle, Role Switcher, Notifications, Logout */}
      <div className="flex items-center gap-3">
        {/* Dark/Light Mode Toggle */}
        <button
          onClick={toggleTheme}
          title={
            theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
          }
          className="p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-[#F7F1E8] dark:hover:bg-stone-800 transition-colors"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
          ) : (
            <Moon className="w-4 h-4 text-stone-600 hover:-rotate-12 transition-transform" />
          )}
        </button>

        {user?.role === "ADMIN" && (
          <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-brand-200 dark:border-brand-900/60 bg-brand-50 dark:bg-brand-950/50 hover:bg-brand-100 dark:hover:bg-brand-950 text-brand-900 dark:text-brand-300 font-medium text-xs transition-colors shadow-xs"
          >
            <UserCheck className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
            <span>
              Role:{" "}
              <strong className="text-brand-700 dark:text-brand-300">
                {user?.role}
              </strong>
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-brand-500" />
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-stone-900 rounded-2xl shadow-xl border border-[#EAE0D2] dark:border-stone-800 p-2 space-y-1 z-50">
              <div className="px-3 py-2 text-xs font-semibold text-stone-500 dark:text-stone-400 border-b border-stone-100 dark:border-stone-800">
                Switch Test Role (PRD Evaluation)
              </div>
              {roles.map((item) => (
                <div
                  key={item.role}
                  onClick={() => {
                    switchDemoRole(item.role);
                    setShowRoleMenu(false);
                  }}
                  className={`p-2.5 rounded-xl cursor-pointer transition-all flex items-start justify-between ${
                    user?.role === item.role
                      ? "bg-brand-50 dark:bg-brand-950/60 text-brand-900 dark:text-brand-200"
                      : "hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      {item.label}
                      {user?.role === item.role && (
                        <Check className="w-3 h-3 text-brand-600 dark:text-brand-400" />
                      )}
                    </div>
                    <div className="text-[11px] text-stone-400 dark:text-stone-500 mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        )}

        {user?.role === "ADMIN" && (
          <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-[#F7F1E8] dark:hover:bg-stone-800 transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500 ring-2 ring-white dark:ring-stone-900"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-stone-900 rounded-2xl shadow-xl border border-[#EAE0D2] dark:border-stone-800 p-4 space-y-3 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-stone-100 dark:border-stone-800">
                <span className="font-bold text-sm text-stone-900 dark:text-stone-100">
                  Notifications
                </span>
                <span className="text-[10px] font-semibold bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-1.5 py-0.5 rounded">
                  2 New
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-brand-50/50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/40">
                  <div className="font-semibold text-stone-900 dark:text-stone-100">
                    Term 1 Results Published
                  </div>
                  <div className="text-stone-500 dark:text-stone-400 mt-0.5">
                    Mathematics exam grades have been published for Grade 10-A.
                  </div>
                  <div className="text-[10px] text-brand-600 dark:text-brand-400 font-medium mt-1">
                    10 mins ago
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-100 dark:border-stone-800">
                  <div className="font-semibold text-stone-900 dark:text-stone-100">
                    Fee Payment Recorded
                  </div>
                  <div className="text-stone-500 dark:text-stone-400 mt-0.5">
                    Receipt REC-2026-8802 was generated for Liam Carter
                    ($800.00).
                  </div>
                  <div className="text-[10px] text-stone-400 dark:text-stone-500 font-medium mt-1">
                    45 mins ago
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        )}

        {/* Header Direct Logout Button */}
        <button
          onClick={handleLogout}
          title="Sign Out"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-stone-600 dark:text-stone-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 dark:hover:border-rose-900/50 text-xs font-semibold transition-all"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};
