import React, { useState, useEffect } from 'react';
import { Users, Mail, Phone, Award, BookOpen, Clock, CheckCircle, Plus, X, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const TeachersPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    employeeNo: '',
    qualification: 'M.Sc, B.Ed',
    experienceYears: 5,
    specialization: 'Mathematics & Science',
    joiningDate: new Date().toISOString().split('T')[0],
  });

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

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');

    try {
      await api.post('/teachers', {
        ...formData,
        experienceYears: Number(formData.experienceYears),
      });
      setShowAddModal(false);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        employeeNo: '',
        qualification: 'M.Sc, B.Ed',
        experienceYears: 5,
        specialization: 'Mathematics & Science',
        joiningDate: new Date().toISOString().split('T')[0],
      });
      fetchTeachers();
    } catch (err: any) {
      setFormError(err.message || 'Failed to add teacher');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900 dark:text-stone-100">
            Faculty & Teacher Roster
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Academic teaching staff, qualifications, assigned subjects and class responsibilities.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-md shadow-brand-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Faculty Member</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-stone-400 dark:text-stone-500">
            Loading faculty roster...
          </div>
        ) : (
          teachers.map((t) => (
            <div key={t.id} className="card-warm p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start gap-4">
                  <img
                    src={t.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={t.name}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-brand-100 dark:ring-stone-700 shadow-sm"
                  />
                  <div>
                    <h3 className="font-bold text-stone-900 dark:text-stone-100 text-sm">{t.name}</h3>
                    <div className="text-xs text-brand-600 dark:text-brand-400 font-medium">{t.specialization}</div>
                    <span className="font-mono text-[10px] text-stone-400 dark:text-stone-500 block mt-0.5">{t.employeeNo}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-[#EFE7DA] dark:border-stone-800 space-y-2 text-xs text-stone-600 dark:text-stone-300">
                  <div className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-stone-400 dark:text-stone-500 shrink-0" />
                    <span>{t.qualification} ({t.experienceYears} yrs exp)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-stone-400 dark:text-stone-500 shrink-0" />
                    <span className="truncate">{t.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-stone-400 dark:text-stone-500 shrink-0" />
                    <span>{t.phone || 'N/A'}</span>
                  </div>
                </div>

                {/* Assigned classes & subjects */}
                <div className="mt-4 pt-3 border-t border-[#EFE7DA] dark:border-stone-800">
                  <span className="text-[10px] font-bold uppercase text-stone-400 dark:text-stone-500 block mb-2">Subject Assignments</span>
                  <div className="flex flex-wrap gap-1.5">
                    {t.assignments?.length > 0 ? (
                      t.assignments.map((a: any) => (
                        <span key={a.id} className="text-[10px] font-semibold bg-brand-50 dark:bg-brand-950/60 text-brand-800 dark:text-brand-300 border border-brand-200 dark:border-brand-900/60 px-2 py-0.5 rounded-lg">
                          {a.className}-{a.sectionName}: {a.subjectName}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-stone-400 italic">General Curriculum</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EFE7DA] dark:border-stone-800 flex items-center justify-between text-xs">
                <span className="text-stone-400 dark:text-stone-500 text-[11px]">Since {t.joiningDate}</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-900">
                  <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Active Faculty
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Teacher Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-stone-900/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#EAE0D2] dark:border-stone-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE7DA] dark:border-stone-800">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-brand-500" />
                <span>Add Faculty Member</span>
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateTeacher} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Eleanor"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vance"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="eleanor.vance@eduflow.edu"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Employee ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="EMP-2026-044"
                    value={formData.employeeNo}
                    onChange={(e) => setFormData({ ...formData, employeeNo: e.target.value })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Phone</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 234-5678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Qualification</label>
                  <input
                    type="text"
                    placeholder="e.g. Ph.D, M.Ed"
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Specialization</label>
                  <input
                    type="text"
                    placeholder="e.g. Chemistry & Biology"
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.experienceYears}
                    onChange={(e) => setFormData({ ...formData, experienceYears: Number(e.target.value) })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#EFE7DA] dark:border-stone-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Add Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
