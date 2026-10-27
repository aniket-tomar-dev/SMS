import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Shield,
  Users,
  BookOpen,
  HeartHandshake,
  ArrowRight,
  Lock,
  Mail,
  AlertCircle,
  Sun,
  Moon,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { RoleType } from "../../../../packages/shared-types";

export const LoginPage: React.FC = () => {
  const { login, switchDemoRole, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState("admin@eduflow.edu");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"demo" | "credentials">("demo");

  const demoAccounts: {
    role: RoleType;
    title: string;
    name: string;
    desc: string;
    icon: any;
    color: string;
    email: string;
  }[] = [
    {
      role: "ADMIN",
      title: "Admin / Principal",
      name: "Sarah Jenkins",
      desc: "Full administrative control, student records, fee billing & reports",
      icon: Shield,
      color: "from-orange-500 to-amber-600",
      email: "admin@eduflow.edu",
    },
    {
      role: "TEACHER",
      title: "Teacher / Faculty",
      name: "Robert Hayes",
      desc: "Attendance register, grading exams, homework assignments",
      icon: Users,
      color: "from-amber-500 to-yellow-600",
      email: "teacher@eduflow.edu",
    },
    {
      role: "STUDENT",
      title: "Student Portal",
      name: "Liam Carter",
      desc: "Grade 10-A, timetable, assignments, exams and report card",
      icon: GraduationCap,
      color: "from-blue-500 to-indigo-600",
      email: "student@eduflow.edu",
    },
    {
      role: "PARENT",
      title: "Parent / Guardian",
      name: "David Carter",
      desc: "Fee invoice payments, attendance summary, circulars & receipts",
      icon: HeartHandshake,
      color: "from-emerald-500 to-teal-600",
      email: "parent@eduflow.edu",
    },
  ];

  const handleDemoLogin = async (role: RoleType) => {
    setError("");
    setSubmitting(true);
    try {
      await switchDemoRole(role);
      navigate("/");
    } catch (err: any) {
      setError(err.message || "Demo login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please provide email and password");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err: any) {
      setError(err.message || "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-[#FDFBF7] dark:bg-stone-950 text-stone-900 dark:text-stone-100 transition-colors duration-200">
      {/* Top Navbar */}
      <header className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-lg tracking-tight flex items-center gap-2">
              EduFlow
              <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-2 py-0.5 rounded-full">
                v1.0
              </span>
            </div>
            <div className="text-xs text-stone-400 dark:text-stone-500">
              School Management System
            </div>
          </div>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all shadow-xs"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-stone-600" />
          )}
        </button>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
        <div className="w-full max-w-xl">
          {/* Card */}
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-[#EFE7DA] dark:border-stone-800 p-6 sm:p-8 shadow-xl shadow-stone-900/5">
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>EduFlow Portal Access</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-900 dark:text-white">
                Sign In to Your Workspace
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                Choose a 1-click evaluation profile or log in with credentials
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Mode Tabs */}
            <div className="grid grid-cols-2 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl mb-6 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab("demo")}
                className={`py-2 rounded-lg transition-all ${
                  activeTab === "demo"
                    ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs"
                    : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
                }`}
              >
                1-Click Demo Profiles
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("credentials")}
                className={`py-2 rounded-lg transition-all ${
                  activeTab === "credentials"
                    ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs"
                    : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
                }`}
              >
                Email & Password
              </button>
            </div>

            {/* 1-Click Demo Profiles */}
            {activeTab === "demo" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {demoAccounts.map((acc) => {
                  const Icon = acc.icon;
                  return (
                    <button
                      key={acc.role}
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDemoLogin(acc.role)}
                      className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#FAF7F2] dark:bg-stone-800/60 hover:bg-stone-50 dark:hover:bg-stone-800 hover:border-brand-300 dark:hover:border-brand-500 text-left transition-all group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div
                            className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${acc.color} text-white flex items-center justify-center shadow-xs`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-200/70 dark:bg-stone-700 text-stone-700 dark:text-stone-300">
                            {acc.role}
                          </span>
                        </div>
                        <div className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                          {acc.title}
                        </div>
                        <div className="text-xs text-brand-600 dark:text-brand-400 font-semibold mt-0.5">
                          {acc.name}
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-1 line-clamp-2">
                          {acc.desc}
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-stone-200/60 dark:border-stone-700/60 flex items-center justify-between text-[11px] font-semibold text-brand-600 dark:text-brand-400 group-hover:translate-x-0.5 transition-transform">
                        <span>Sign In as {acc.role}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Email & Password Form */
              <form onSubmit={handleCredentialsLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@eduflow.edu"
                      className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                </div>

                <div className="p-3 bg-[#FAF7F2] dark:bg-stone-800/80 rounded-xl border border-stone-200 dark:border-stone-700/70 text-[11px] text-stone-600 dark:text-stone-400 space-y-1">
                  <div className="font-semibold text-stone-800 dark:text-stone-200">
                    Default Test Accounts:
                  </div>
                  <div>
                    • Admin:{" "}
                    <code className="text-brand-600 dark:text-brand-400">
                      admin@eduflow.edu
                    </code>{" "}
                    /{" "}
                    <code className="text-brand-600 dark:text-brand-400">
                      password123
                    </code>
                  </div>
                  <div>
                    • Teacher:{" "}
                    <code className="text-brand-600 dark:text-brand-400">
                      teacher@eduflow.edu
                    </code>{" "}
                    /{" "}
                    <code className="text-brand-600 dark:text-brand-400">
                      password123
                    </code>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-md shadow-brand-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Sign In to EduFlow</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-stone-400 dark:text-stone-600">
        EduFlow Enterprise School Management System • 2026-27 Academic Year
      </footer>
    </div>
  );
};
