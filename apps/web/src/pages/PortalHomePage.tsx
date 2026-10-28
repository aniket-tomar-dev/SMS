import React from 'react';
import { ArrowRight, Bell, BookOpen, CalendarDays, FileSpreadsheet, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const PortalHomePage: React.FC = () => {
  const { user } = useAuth();
  const isParent = user?.role === 'PARENT';
  const areas = [
    {
      title: 'Class timetable',
      description: 'View the school schedule and class periods.',
      path: '/timetable',
      icon: CalendarDays,
    },
    {
      title: 'Homework & study materials',
      description: 'Review assignments, due dates, and learning resources.',
      path: '/homework',
      icon: BookOpen,
    },
    {
      title: 'Exams & results',
      description: 'Check published assessments and available results.',
      path: '/exams',
      icon: FileSpreadsheet,
    },
    {
      title: 'School notices',
      description: 'Read announcements relevant to your role.',
      path: '/notices',
      icon: Bell,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <section className="rounded-3xl border border-[#EFE7DA] bg-gradient-to-r from-white to-[#FAF5EE] p-6 shadow-sm md:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">{isParent ? 'Family portal' : 'Student portal'}</span>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-stone-900">Welcome, {user?.firstName}</h1>
            <p className="mt-2 max-w-2xl text-sm text-stone-600">
              {isParent
                ? 'Find school updates, learning information, and academic schedules in one place.'
                : 'Your learning resources, school updates, and academic schedule in one place.'}
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="font-bold text-stone-900">Your school areas</h2>
          <p className="mt-1 text-xs text-stone-500">Quick access to information available for your role.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {areas.map((area) => {
            const Icon = area.icon;
            return (
              <Link key={area.path} to={area.path} className="card-warm group flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-md">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-100 bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-stone-900">{area.title}</span>
                  <span className="mt-1 block text-xs text-stone-500">{area.description}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};
