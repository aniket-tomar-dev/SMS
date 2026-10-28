import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Calendar, FileText, Download, CheckCircle, Clock, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const HomeworkPage: React.FC = () => {
  const { hasPermission, hasRole } = useAuth();
  const [homeworkList, setHomeworkList] = useState<any[]>([]);
  const [materialsList, setMaterialsList] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'homework' | 'materials'>('homework');
  const [loading, setLoading] = useState<boolean>(true);

  // New Homework modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newHw, setNewHw] = useState({
    title: '',
    description: '',
    classId: '',
    sectionId: '',
    subjectId: '',
    dueDate: '2026-11-05',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [hwRes, matRes, clsRes, subRes] = await Promise.all([
        api.get('/homework'),
        api.get('/homework/materials'),
        api.get('/academics/classes'),
        api.get('/academics/subjects'),
      ]);
      setHomeworkList(hwRes || []);
      setMaterialsList(matRes || []);
      setClasses(clsRes || []);
      setSubjects(subRes || []);
      if (clsRes.length > 0 && subRes.length > 0) {
        setNewHw(prev => ({
          ...prev,
          classId: clsRes[0].id,
          sectionId: clsRes[0].sections[0]?.id || '',
          subjectId: subRes[0].id
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/homework', newHw);
      setShowAddModal(false);
      setNewHw(prev => ({ ...prev, title: '', description: '' }));
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900">Homework & Study Repository</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Class assignments, submission deadlines, formula handbooks, and reference curriculum materials.
          </p>
        </div>

        {(hasPermission('teacher.manage') || hasRole('TEACHER')) && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-md shadow-brand-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Assign Homework</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#EFE7DA] bg-[#FAF5EE]/60 px-6 gap-6 text-xs font-bold text-stone-500 rounded-2xl">
        <button
          onClick={() => setActiveTab('homework')}
          className={`py-3.5 border-b-2 transition-all ${activeTab === 'homework' ? 'border-brand-500 text-brand-600' : 'border-transparent hover:text-stone-800'}`}
        >
          Assigned Tasks ({homeworkList.length})
        </button>
        <button
          onClick={() => setActiveTab('materials')}
          className={`py-3.5 border-b-2 transition-all ${activeTab === 'materials' ? 'border-brand-500 text-brand-600' : 'border-transparent hover:text-stone-800'}`}
        >
          Study Materials Library ({materialsList.length})
        </button>
      </div>

      {/* Homework Tab */}
      {activeTab === 'homework' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {homeworkList.map((hw) => (
            <div key={hw.id} className="card-warm p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-800 px-2 py-0.5 rounded border border-brand-200">
                    {hw.subject_name}
                  </span>
                  <span className="text-[11px] font-semibold text-stone-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Due {hw.due_date}
                  </span>
                </div>
                <h3 className="font-bold text-stone-900 text-sm mt-2">{hw.title}</h3>
                <p className="text-xs text-stone-600 mt-2 leading-relaxed bg-[#FAF6F0] p-3 rounded-xl border border-[#EFE7DA]">
                  {hw.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EFE7DA] flex items-center justify-between text-xs text-stone-500">
                <span>Teacher: <strong className="text-stone-700">{hw.teacher_name}</strong></span>
                <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-[10px] font-bold">
                  {hw.class_name} ({hw.section_name})
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Materials Tab */}
      {activeTab === 'materials' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {materialsList.map((m) => (
            <div key={m.id} className="card-warm p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
                    {m.category}
                  </span>
                  <span className="text-[10px] font-mono uppercase bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">
                    {m.file_type} • {Math.round(m.file_size_kb / 1024 * 10) / 10} MB
                  </span>
                </div>
                <h3 className="font-bold text-stone-900 text-sm mt-2">{m.title}</h3>
                <p className="text-xs text-stone-500 mt-1 line-clamp-2">{m.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EFE7DA] flex items-center justify-between text-xs">
                <span className="text-stone-400 text-[11px]">{m.class_name} • {m.subject_name}</span>
                <a
                  href={m.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assign Homework Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#EAE0D2]">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE7DA]">
              <h2 className="text-lg font-bold text-stone-900">Assign Class Homework</h2>
              <button onClick={() => setShowAddModal(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateHomework} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Calculus Problem Set 5"
                  value={newHw.title}
                  onChange={(e) => setNewHw({ ...newHw, title: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Detailed Instructions *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Detail the problems, sections, and criteria..."
                  value={newHw.description}
                  onChange={(e) => setNewHw({ ...newHw, description: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Class *</label>
                  <select
                    value={newHw.classId}
                    onChange={(e) => {
                      const c = classes.find(cl => cl.id === e.target.value);
                      setNewHw({
                        ...newHw,
                        classId: e.target.value,
                        sectionId: c?.sections[0]?.id || ''
                      });
                    }}
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                  >
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Subject *</label>
                  <select
                    value={newHw.subjectId}
                    onChange={(e) => setNewHw({ ...newHw, subjectId: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                  >
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Due Date *</label>
                <input
                  type="date"
                  required
                  value={newHw.dueDate}
                  onChange={(e) => setNewHw({ ...newHw, dueDate: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EFE7DA]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-700 font-semibold text-xs hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-sm"
                >
                  Publish Homework
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
