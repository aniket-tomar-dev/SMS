import React, { useState, useEffect } from "react";
import {
  Users,
  GraduationCap,
  CalendarCheck,
  CreditCard,
  TrendingUp,
  AlertCircle,
  FileText,
  Calendar as CalendarIcon,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { api } from "../services/api";

interface DashboardSummaryData {
  studentCount: number;
  teacherCount: number;
  todayAttendanceRate: number;
  totalCollectedMonth: number;
  pendingFeesAmount: number;
  attendanceTrends: Array<{
    date: string;
    present: number;
    late: number;
    absent: number;
  }>;
  monthlyFinanceTrends: Array<{
    month: string;
    collected: number;
    projected: number;
  }>;
  upcomingExams: Array<{
    id: string | number;
    title: string;
    subject: string;
    date: string;
    className: string;
  }>;
  pendingFeeList: Array<{
    id: string | number;
    studentName: string;
    className: string;
    dueDate: string;
    amount: number;
  }>;
  recentActivities: Array<{
    id: string | number;
    title: string;
    user: string;
    time: string;
  }>;
}

import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardSummaryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get<DashboardSummaryData>("/dashboard/summary");
        setData(res);
      } catch (err) {
        console.error("Failed to load dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user?.role]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <div className="text-sm font-medium text-stone-500">
            Loading EduFlow Dashboard...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-lg border border-stone-800">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold mb-3 border border-brand-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>EduFlow Intelligent Academic Engine</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.firstName} {user?.lastName}!
            </h1>
            <p className="text-stone-300 text-sm mt-1 max-w-xl">
              Here is the live pulse of Oakridge International Academy for Term
              1, 2026.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => navigate("/attendance")}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-sm transition-all border border-white/15"
            >
              Mark Attendance
            </button>
            <button
              onClick={() => navigate("/fees")}
              className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-semibold transition-all shadow-md shadow-brand-500/25 flex items-center gap-1.5"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Collect Fee</span>
            </button>
            <button
              onClick={() => navigate("/ai-assistant")}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-brand-500 hover:from-amber-600 hover:to-brand-600 text-white rounded-xl text-xs font-semibold transition-all shadow-md shadow-amber-500/25 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Tools</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div className="card-warm p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Total Enrolled
            </span>
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-brand-600 flex items-center justify-center border border-orange-100">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-stone-900 tracking-tight">
              {data?.studentCount || 0}
            </div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 font-semibold mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>100% active in Term 1</span>
            </div>
          </div>
        </div>

        {/* Total Teachers */}
        <div className="card-warm p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Faculty Staff
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-stone-900 tracking-tight">
              {data?.teacherCount || 0}
            </div>
            <div className="text-xs text-stone-500 font-medium mt-1">
              All assigned to STEM & Humanities
            </div>
          </div>
        </div>

        {/* Attendance Rate */}
        <div className="card-warm p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Attendance Rate
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-stone-900 tracking-tight">
              {data?.todayAttendanceRate || 94}%
            </div>
            <div className="text-xs text-emerald-600 font-semibold mt-1">
              +1.8% vs last week benchmark
            </div>
          </div>
        </div>

        {/* Monthly Collections */}
        <div className="card-warm p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Fee Collected
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-stone-900 tracking-tight">
              ${(data?.totalCollectedMonth || 38500).toLocaleString()}
            </div>
            <div className="text-xs text-stone-500 font-medium mt-1">
              Pending: ${(data?.pendingFeesAmount || 4200).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Trends Chart */}
        <div className="card-warm p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-stone-900 text-base">
                Weekly Attendance Dynamics
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                Daily breakdown across present, absent, and late entries
              </p>
            </div>
            <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-200">
              High Compliance
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data?.attendanceTrends || []}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="lateGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F0E5DC"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#78716C" }}
                />
                <YAxis tick={{ fontSize: 11, fill: "#78716C" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "12px",
                    borderColor: "#EFE7DA",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }}
                />
                <Area
                  type="monotone"
                  dataKey="present"
                  name="Present"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#presentGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="late"
                  name="Late"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#lateGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="absent"
                  name="Absent"
                  stroke="#EF4444"
                  strokeWidth={2}
                  fillOpacity={0.2}
                  fill="#EF4444"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Fee Collection Trend */}
        <div className="card-warm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-stone-900 text-base">
                Revenue Projection
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                Collected vs Projected ($ USD)
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data?.monthlyFinanceTrends || []}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F0E5DC"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#78716C" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#78716C" }}
                  tickFormatter={(val) => `$${val / 1000}k`}
                />
                <Tooltip
                  formatter={(val: number) => [`$${val.toLocaleString()}`, ""]}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "12px",
                    borderColor: "#EFE7DA",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }}
                />
                <Bar
                  dataKey="collected"
                  name="Collected"
                  fill="#F97316"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="projected"
                  name="Projected"
                  fill="#E2D6C5"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Secondary Row: Upcoming Exams, Fee Alerts, Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Upcoming Examinations */}
        <div className="card-warm p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-600" />
              <h2 className="font-bold text-stone-900 text-sm">
                Upcoming Examinations
              </h2>
            </div>
            <button
              onClick={() => navigate("/exams")}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-0.5"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 flex-1">
            {data?.upcomingExams && data.upcomingExams.length > 0 ? (
              data.upcomingExams.map((exam) => (
                <div
                  key={exam.id}
                  className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#EFE7DA] space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-stone-900 text-xs">
                      {exam.title}
                    </span>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                      {exam.subject}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-stone-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-stone-400" /> {exam.date}
                    </span>
                    <span>{exam.className}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-stone-400">
                No scheduled exams for this week
              </div>
            )}
          </div>
        </div>

        {/* Pending Fees Defaulter Alert */}
        <div className="card-warm p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <h2 className="font-bold text-stone-900 text-sm">
                Pending Fee Obligations
              </h2>
            </div>
            <button
              onClick={() => navigate("/fees")}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-0.5"
            >
              Finance ledger <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 flex-1">
            {data?.pendingFeeList && data.pendingFeeList.length > 0 ? (
              data.pendingFeeList.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-rose-50/40 border border-rose-100 flex items-center justify-between"
                >
                  <div>
                    <div className="font-semibold text-stone-900 text-xs">
                      {item.studentName}
                    </div>
                    <div className="text-[11px] text-stone-500">
                      {item.className} • Due {item.dueDate}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-rose-700 text-xs">
                      ${item.amount.toLocaleString()}
                    </div>
                    <span className="text-[10px] font-semibold text-stone-500">
                      Unpaid
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-stone-400">
                All student invoices currently clear!
              </div>
            )}
          </div>
        </div>

        {/* Recent Operational Activity */}
        <div className="card-warm p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <h2 className="font-bold text-stone-900 text-sm">
                Live System Activity
              </h2>
            </div>
          </div>

          <div className="space-y-3 flex-1">
            {data?.recentActivities?.map((act) => (
              <div
                key={act.id}
                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF6F0] transition-colors"
              >
                <div className="w-2 h-2 rounded-full bg-brand-500 mt-1.5 shrink-0"></div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-stone-900 line-clamp-1">
                    {act.title}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-stone-400 mt-0.5">
                    <span>{act.user}</span>
                    <span>{act.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
