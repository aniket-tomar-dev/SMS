import React, { useState, useEffect } from 'react';
import { Users, Mail, Phone, Award, BookOpen, Clock, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

export const TeachersPage: React.FC = () => {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const res = await api.get('/teachers');
        setTeachers(res || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeachers();
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-stone-900">Faculty & Teacher Roster</h1>
        <p className="text-xs text-stone-500 mt-0.5">
          Academic teaching staff, qualifications, assigned subjects and class responsibilities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-stone-400">Loading faculty roster...</div>
        ) : (
          teachers.map((t) => (
            <div key={t.id} className="card-warm p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start gap-4">
                  <img
                    src={t.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={t.name}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-brand-100 shadow-sm"
                  />
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm">{t.name}</h3>
                    <div className="text-xs text-brand-600 font-medium">{t.specialization}</div>
                    <span className="font-mono text-[10px] text-stone-400 block mt-0.5">{t.employeeNo}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-[#EFE7DA] space-y-2 text-xs text-stone-600">
                  <div className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span>{t.qualification} ({t.experienceYears} yrs exp)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span className="truncate">{t.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span>{t.phone}</span>
                  </div>
                </div>

                {/* Assigned classes & subjects */}
                <div className="mt-4 pt-3 border-t border-[#EFE7DA]">
                  <span className="text-[10px] font-bold uppercase text-stone-400 block mb-2">Subject Assignments</span>
                  <div className="flex flex-wrap gap-1.5">
                    {t.assignments?.map((a: any) => (
                      <span key={a.id} className="text-[10px] font-semibold bg-brand-50 text-brand-800 border border-brand-200 px-2 py-0.5 rounded-lg">
                        {a.className}-{a.sectionName}: {a.subjectName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EFE7DA] flex items-center justify-between text-xs">
                <span className="text-stone-400 text-[11px]">Since {t.joiningDate}</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle className="w-3 h-3 text-emerald-600" /> Active Faculty
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
