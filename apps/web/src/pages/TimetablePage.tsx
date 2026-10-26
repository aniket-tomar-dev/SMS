import React, { useState, useEffect } from 'react';
import { Clock, Calendar, BookOpen, User, MapPin } from 'lucide-react';
import { api } from '../services/api';

export const TimetablePage: React.FC = () => {
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [periods, setPeriods] = useState<any[]>([]);
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const days = [
    { id: 1, name: 'Monday' },
    { id: 2, name: 'Tuesday' },
    { id: 3, name: 'Wednesday' },
    { id: 4, name: 'Thursday' },
    { id: 5, name: 'Friday' },
  ];

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await api.get('/academics/classes');
        setClasses(res || []);
        if (res.length > 0) {
          setSelectedClassId(res[0].id);
          setSelectedSectionId(res[0].sections[0]?.id || '');
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchClasses();
  }, []);

  const fetchTimetable = async () => {
    if (!selectedClassId || !selectedSectionId) return;
    setLoading(true);
    try {
      const res = await api.get(`/academics/timetable?classId=${selectedClassId}&sectionId=${selectedSectionId}`);
      setPeriods(res.periods || []);
      setEntries(res.entries || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, [selectedClassId, selectedSectionId]);

  const getSlot = (dayOfWeek: number, periodId: string) => {
    return entries.find(e => e.day_of_week === dayOfWeek && e.period_id === periodId);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900">Academic Timetable & Schedules</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Weekly subject schedule, allocated rooms, faculty assignments, and designated recess intervals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedClassId}
            onChange={(e) => {
              const cId = e.target.value;
              setSelectedClassId(cId);
              const cl = classes.find(c => c.id === cId);
              setSelectedSectionId(cl?.sections[0]?.id || '');
            }}
            className="bg-white border border-[#EBE1D2] rounded-xl px-3 py-2 text-xs font-semibold text-stone-900 shadow-xs focus:outline-none"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select
            value={selectedSectionId}
            onChange={(e) => setSelectedSectionId(e.target.value)}
            className="bg-white border border-[#EBE1D2] rounded-xl px-3 py-2 text-xs font-semibold text-stone-900 shadow-xs focus:outline-none"
          >
            {classes.find(c => c.id === selectedClassId)?.sections.map((sec: any) => (
              <option key={sec.id} value={sec.id}>Section {sec.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Timetable Matrix */}
      <div className="card-warm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="border-b border-[#EFE7DA] bg-[#FAF5EE]/70 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                <th className="py-4 px-4 text-left w-32">Period & Time</th>
                {days.map(d => (
                  <th key={d.id} className="py-4 px-4">{d.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EBE0] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400">Loading academic schedule...</td>
                </tr>
              ) : (
                periods.map((p) => {
                  if (p.is_break) {
                    return (
                      <tr key={p.id} className="bg-amber-50/50">
                        <td className="py-3 px-4 text-left font-semibold text-amber-800">
                          <div>{p.name}</div>
                          <div className="text-[10px] text-amber-600 font-mono">{p.start_time} - {p.end_time}</div>
                        </td>
                        <td colSpan={5} className="py-3 px-4 font-bold text-amber-700 uppercase tracking-widest text-[11px]">
                          ☕ Recess & Designated Interval
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={p.id} className="hover:bg-[#FAF6F0]/40 transition-colors">
                      <td className="py-4 px-4 text-left font-semibold text-stone-900">
                        <div>{p.name}</div>
                        <div className="text-[10px] text-stone-400 font-mono">{p.start_time} - {p.end_time}</div>
                      </td>
                      {days.map(d => {
                        const slot = getSlot(d.id, p.id);
                        return (
                          <td key={d.id} className="py-3 px-3">
                            {slot ? (
                              <div className="p-2.5 rounded-xl bg-white border border-[#EFE7DA] shadow-xs text-left space-y-1">
                                <div className="font-bold text-brand-700 text-xs">{slot.subject_name}</div>
                                <div className="text-[10px] text-stone-600 flex items-center gap-1">
                                  <User className="w-2.5 h-2.5 text-stone-400" />
                                  <span>{slot.teacher_name}</span>
                                </div>
                                <div className="text-[9px] text-stone-400 font-mono">
                                  {slot.room || 'Room 101'}
                                </div>
                              </div>
                            ) : (
                              <div className="py-4 text-stone-300 text-[11px] font-medium border border-dashed border-stone-200/60 rounded-xl">
                                Independent Study
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
