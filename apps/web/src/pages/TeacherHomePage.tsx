import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  FileSpreadsheet,
  GraduationCap,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface ClassSummary {
  id: string;
  name: string;
  sections?: { id: string; name: string; studentCount?: number }[];
}

interface TimetablePeriod {
  id: string;
  name: string;
  start_time: string;
  end_time: string;
  is_break: boolean;
}

interface TimetableEntry {
  id: string;
  teacher_id: string;
  day_of_week: number;
  period_id: string;
  class_name: string;
  section_name: string;
  subject_name: string;
  room?: string;
}

interface TimetableData {
  periods: TimetablePeriod[];
  entries: TimetableEntry[];
}

interface HomeworkItem {
  id: string;
  title: string;
  due_date: string;
  class_name: string;
  section_name: string;
  subject_name: string;
}

interface AssessmentItem {
  id: string;
  title: string;
  exam_date: string;
  class_name: string;
  section_name: string;
  subject_name: string;
  status: string;
}

interface NoticeItem {
  id: string;
  title: string;
  content: string;
  created_at: string;
  is_pinned: boolean;
}

interface MaterialItem {
  id: string;
}

const formatDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
  month: 'short',
  day: 'numeric',
});

export const TeacherHomePage: React.FC = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [periods, setPeriods] = useState<TimetablePeriod[]>([]);
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [homework, setHomework] = useState<HomeworkItem[]>([]);
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [materialCount, setMaterialCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadOverview = async () => {
      setLoading(true);
      const results = await Promise.allSettled([
        api.get<ClassSummary[]>('/academics/classes'),
        api.get<TimetableData>('/academics/timetable'),
        api.get<HomeworkItem[]>('/homework'),
        api.get<AssessmentItem[]>('/assessments'),
        api.get<NoticeItem[]>('/notices'),
        api.get<MaterialItem[]>('/homework/materials'),
      ]);

      if (!active) return;

      const [classesResult, timetableResult, homeworkResult, assessmentResult, noticesResult, materialsResult] = results;
      const failedRequests = results.filter((result) => result.status === 'rejected');
      failedRequests.forEach((result) => {
        if (result.status === 'rejected') {
          console.error('Failed to load teacher workspace data:', result.reason);
        }
      });

      if (classesResult.status === 'fulfilled') setClasses(classesResult.value || []);
      if (timetableResult.status === 'fulfilled') {
        setPeriods(timetableResult.value?.periods || []);
        setEntries(timetableResult.value?.entries || []);
      }
      if (homeworkResult.status === 'fulfilled') setHomework(homeworkResult.value || []);
      if (assessmentResult.status === 'fulfilled') setAssessments(assessmentResult.value || []);
      if (noticesResult.status === 'fulfilled') setNotices(noticesResult.value || []);
      if (materialsResult.status === 'fulfilled') setMaterialCount(materialsResult.value?.length || 0);

      setHasLoadError(failedRequests.length > 0);
      setLoading(false);
    };

    loadOverview();
    return () => {
      active = false;
    };
  }, [user?.linkedTeacherId]);

  const studentCount = classes.reduce(
    (total, schoolClass) => total + (schoolClass.sections || []).reduce((count, section) => count + (section.studentCount || 0), 0),
    0,
  );
  const schoolClassCount = classes.length;
  const now = new Date();
  const today = now.getDay() || 7;
  const todayDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const periodOrder = new Map(periods.map((period) => [period.id, period]));
  const todaySchedule = entries
    .filter((entry) => entry.teacher_id === user?.linkedTeacherId && entry.day_of_week === today)
    .sort((a, b) => (periodOrder.get(a.period_id)?.start_time || '').localeCompare(periodOrder.get(b.period_id)?.start_time || ''));
  const upcomingHomework = [...homework]
    .filter((item) => item.due_date >= todayDate)
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .slice(0, 3);
  const upcomingAssessments = [...assessments]
    .filter((item) => item.exam_date >= todayDate)
    .sort((a, b) => a.exam_date.localeCompare(b.exam_date))
    .slice(0, 3);
  const recentNotices = notices.slice(0, 3);

  const featureLinks = [
    { title: 'Student directory', description: 'Browse student profiles across the school.', path: '/students', icon: Users },
    { title: 'Attendance', description: 'Review class attendance and mark records.', path: '/attendance', icon: CalendarCheck },
    { title: 'Class timetable', description: 'See schedules, subjects, and rooms.', path: '/timetable', icon: ClipboardList },
    { title: 'Exams & grading', description: 'Manage assessments and student results.', path: '/exams', icon: FileSpreadsheet },
    { title: 'Homework & lesson resources', description: 'Assign work and use the teaching materials library.', path: '/homework', icon: BookOpen },
    { title: 'School notices', description: 'Read announcements for teachers and staff.', path: '/notices', icon: Bell },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <section className="relative overflow-hidden rounded-3xl border border-stone-800 bg-gradient-to-r from-stone-900 via-stone-800 to-brand-950 p-6 text-white shadow-lg md:p-8">
        <div className="absolute inset-y-0 right-0 w-1/3 opacity-10 bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-200">
              <GraduationCap className="h-4 w-4" />
              Teacher workspace
            </span>
            <h1 className="mt-3 text-2xl font-black tracking-tight md:text-3xl">
              Welcome, {user?.firstName}
            </h1>
            <p className="mt-1 text-sm text-stone-300">
              Your classes, daily schedule, and teaching tools in one place.
            </p>
            {user?.schoolName && <p className="mt-2 text-xs font-medium text-stone-400">{user.schoolName}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/attendance" className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20">
              Take attendance
            </Link>
            <Link to="/homework" className="rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-brand-500/25 transition hover:bg-brand-600">
              Manage homework
            </Link>
          </div>
        </div>
      </section>

      {hasLoadError && (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
          Some workspace information could not be loaded. You can still open each teaching area below.
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'School classes', value: schoolClassCount, icon: ClipboardList, color: 'text-brand-600 bg-brand-50 border-brand-100' },
          { label: 'Students', value: studentCount, icon: GraduationCap, color: 'text-blue-600 bg-blue-50 border-blue-100' },
          { label: 'Homework items', value: homework.length, icon: BookOpen, color: 'text-amber-600 bg-amber-50 border-amber-100' },
          { label: 'Teaching resources', value: materialCount, icon: FileSpreadsheet, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card-warm p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">{item.label}</span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl border ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-3 text-2xl font-black tracking-tight text-stone-900">
                {loading ? <span className="text-stone-300">—</span> : item.value.toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-stone-500">Across your school</div>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-warm p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-stone-900">Today’s teaching schedule</h2>
              <p className="mt-1 text-xs text-stone-500">Your scheduled classes for today</p>
            </div>
            <Link to="/timetable" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700">
              Full timetable <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <p className="py-6 text-center text-xs text-stone-400">Loading your schedule…</p>
          ) : todaySchedule.length === 0 ? (
            <p className="rounded-xl border border-dashed border-stone-200 bg-stone-50 px-4 py-6 text-center text-xs text-stone-500">
              No classes are scheduled for you today.
            </p>
          ) : (
            <div className="space-y-2">
              {todaySchedule.map((entry) => {
                const period = periodOrder.get(entry.period_id);
                return (
                  <div key={entry.id} className="flex items-center gap-3 rounded-xl border border-[#EFE7DA] bg-white/70 p-3">
                    <div className="min-w-[76px] text-[10px] font-bold text-brand-700">
                      {period ? `${period.start_time}–${period.end_time}` : 'Scheduled'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold text-stone-900">{entry.subject_name}</div>
                      <div className="mt-0.5 text-[10px] text-stone-500">
                        {entry.class_name} · Section {entry.section_name}{entry.room ? ` · ${entry.room}` : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card-warm p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-stone-900">Upcoming homework</h2>
              <p className="mt-1 text-xs text-stone-500">School-wide assignment deadlines</p>
            </div>
            <Link to="/homework" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700">
              Open homework <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <p className="py-6 text-center text-xs text-stone-400">Loading assignments…</p>
          ) : upcomingHomework.length === 0 ? (
            <p className="rounded-xl border border-dashed border-stone-200 bg-stone-50 px-4 py-6 text-center text-xs text-stone-500">No homework has been assigned yet.</p>
          ) : (
            <div className="space-y-2">
              {upcomingHomework.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#EFE7DA] bg-white/70 p-3">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-stone-900">{item.title}</div>
                    <div className="mt-0.5 text-[10px] text-stone-500">{item.subject_name} · {item.class_name} {item.section_name}</div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-800">Due {formatDate(item.due_date)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-warm p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-stone-900">Exams & grading</h2>
              <p className="mt-1 text-xs text-stone-500">Assessment dates and grading status</p>
            </div>
            <Link to="/exams" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700">
              Manage exams <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <p className="py-6 text-center text-xs text-stone-400">Loading assessments…</p>
          ) : upcomingAssessments.length === 0 ? (
            <p className="rounded-xl border border-dashed border-stone-200 bg-stone-50 px-4 py-6 text-center text-xs text-stone-500">No assessments are scheduled.</p>
          ) : (
            <div className="space-y-2">
              {upcomingAssessments.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#EFE7DA] bg-white/70 p-3">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-stone-900">{item.title}</div>
                    <div className="mt-0.5 text-[10px] text-stone-500">{item.subject_name} · {item.class_name} {item.section_name}</div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-800">{formatDate(item.exam_date)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-warm p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-stone-900">Teacher notices</h2>
              <p className="mt-1 text-xs text-stone-500">Latest school communications</p>
            </div>
            <Link to="/notices" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700">
              All notices <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <p className="py-6 text-center text-xs text-stone-400">Loading notices…</p>
          ) : recentNotices.length === 0 ? (
            <p className="rounded-xl border border-dashed border-stone-200 bg-stone-50 px-4 py-6 text-center text-xs text-stone-500">No teacher notices are available.</p>
          ) : (
            <div className="space-y-3">
              {recentNotices.map((notice) => (
                <div key={notice.id} className="border-l-2 border-brand-400 pl-3">
                  <div className="text-xs font-bold text-stone-900">{notice.title}</div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-stone-500">{notice.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="mb-3">
          <h2 className="font-bold text-stone-900">Teaching areas</h2>
          <p className="mt-1 text-xs text-stone-500">Quick access to the tools you use every day.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {featureLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.path} to={item.path} className="card-warm group flex items-start gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-md">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-100 bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-stone-900">{item.title}</span>
                  <span className="mt-1 block text-[11px] leading-relaxed text-stone-500">{item.description}</span>
                </span>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};
