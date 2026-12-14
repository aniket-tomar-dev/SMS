import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Plus,
  CheckCircle2,
  Lock,
  Eye,
  Award,
  BookOpen,
  X,
  FileCheck,
  Printer,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

type AssessmentType = 'QUIZ' | 'UNIT_TEST' | 'MIDTERM' | 'FINAL' | 'PROJECT';

export const ExamsPage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const [assessments, setAssessments] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Enter Marks Modal state
  const [activeExam, setActiveExam] = useState<any | null>(null);
  const [marksSheet, setMarksSheet] = useState<any[]>([]);
  const [loadingMarks, setLoadingMarks] = useState<boolean>(false);
  const [savingMarks, setSavingMarks] = useState<boolean>(false);
  const [marksMsg, setMarksMsg] = useState<string>('');

  // Report Card Modal state
  const [reportCardData, setReportCardData] = useState<any | null>(null);

  // Schedule Exam Modal state
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [examFormSubmitting, setExamFormSubmitting] = useState<boolean>(false);
  const [examFormError, setExamFormError] = useState<string>('');
  const [newExam, setNewExam] = useState({
    title: '',
    type: 'UNIT_TEST' as AssessmentType,
    classId: '',
    sectionId: '',
    subjectId: '',
    examDate: new Date().toISOString().split('T')[0],
    durationMinutes: 60,
    totalMarks: 100,
    passingMarks: 40,
  });

  const fetchAssessments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/assessments');
      setAssessments(res || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAcademics = async () => {
    try {
      const [clsRes, subRes] = await Promise.all([
        api.get('/academics/classes'),
        api.get('/academics/subjects'),
      ]);
      setClasses(clsRes || []);
      setSubjects(subRes || []);
      if (clsRes?.length > 0 && subRes?.length > 0) {
        setNewExam((prev) => ({
          ...prev,
          classId: clsRes[0].id,
          sectionId: clsRes[0].sections[0]?.id || '',
          subjectId: subRes[0].id,
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAssessments();
    fetchAcademics();
  }, [user?.role]);

  const openMarksSheet = async (assessment: any) => {
    setActiveExam(assessment);
    setLoadingMarks(true);
    setMarksMsg('');
    try {
      const res = await api.get(`/assessments/${assessment.id}/results`);
      setMarksSheet(res.records || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMarks(false);
    }
  };

  const updateStudentMark = (studentId: string, marksObtained: number) => {
    setMarksSheet((prev) =>
      prev.map((item) => (item.student_id === studentId ? { ...item, marks_obtained: marksObtained } : item))
    );
  };

  const handleSaveMarks = async () => {
    if (!activeExam) return;
    setSavingMarks(true);
    setMarksMsg('');

    try {
      await api.post(`/assessments/${activeExam.id}/marks`, {
        marks: marksSheet.map((item) => ({
          studentId: item.student_id,
          marksObtained: Number(item.marks_obtained || 0),
          remarks: item.remarks || '',
        })),
      });
      setMarksMsg('Marks saved and grades re-calculated successfully!');
      fetchAssessments();
    } catch (err: any) {
      setMarksMsg(err.message || 'Error saving marks');
    } finally {
      setSavingMarks(false);
    }
  };

  const handlePublishAssessment = async (id: string) => {
    try {
      await api.post(`/assessments/${id}/publish`);
      fetchAssessments();
      if (activeExam?.id === id) {
        setActiveExam((prev: any) => ({ ...prev, status: 'PUBLISHED' }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleScheduleExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setExamFormSubmitting(true);
    setExamFormError('');

    try {
      await api.post('/assessments', {
        ...newExam,
        durationMinutes: Number(newExam.durationMinutes),
        totalMarks: Number(newExam.totalMarks),
        passingMarks: Number(newExam.passingMarks),
      });
      setShowAddModal(false);
      setNewExam((prev) => ({
        ...prev,
        title: '',
        durationMinutes: 60,
        totalMarks: 100,
        passingMarks: 40,
      }));
      fetchAssessments();
    } catch (err: any) {
      setExamFormError(err.message || 'Failed to schedule exam');
    } finally {
      setExamFormSubmitting(false);
    }
  };

  const viewReportCard = async (studentId: string) => {
    try {
      const res = await api.get(`/assessments/report-card/${studentId}`);
      setReportCardData(res);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900 dark:text-stone-100">
            Examinations & Grade Central
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Create evaluations, record scores with automated grade calculation, and publish official report cards.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Schedule Exam Button */}
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-md shadow-brand-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Exam</span>
          </button>

          {/* If student/parent, button to view their own report card */}
          {(user?.role === 'STUDENT' || user?.role === 'PARENT') && user.linkedStudentId && (
            <button
              onClick={() => viewReportCard(user.linkedStudentId!)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 dark:bg-stone-800 hover:bg-stone-800 text-white font-semibold text-xs shadow-md"
            >
              <Award className="w-4 h-4" />
              <span>View Official Report Card</span>
            </button>
          )}
        </div>
      </div>

      {/* Assessments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-stone-400 dark:text-stone-500">Loading assessments...</div>
        ) : assessments.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-stone-400 dark:text-stone-500">No assessments scheduled.</div>
        ) : (
          assessments.map((a) => (
            <div key={a.id} className="card-warm p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900/60">
                    {a.type}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      a.status === 'PUBLISHED'
                        ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    {a.status}
                  </span>
                </div>

                <h3 className="font-bold text-stone-900 dark:text-stone-100 text-sm mt-2 line-clamp-1">{a.title}</h3>
                <div className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  {a.subject_name} • {a.class_name} ({a.section_name})
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] bg-[#FAF6F0] dark:bg-stone-800/60 p-2.5 rounded-xl border border-[#EFE7DA] dark:border-stone-700/60">
                  <div>
                    <span className="text-stone-400 dark:text-stone-500 block font-medium">Exam Date</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">{a.exam_date}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 dark:text-stone-500 block font-medium">Total / Pass</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">
                      {a.total_marks} / {a.passing_marks}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EFE7DA] dark:border-stone-800 flex items-center justify-between gap-2">
                <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">
                  {a.graded_count} student(s) graded
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openMarksSheet(a)}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 font-semibold text-xs transition-colors"
                  >
                    Marks Sheet
                  </button>
                  {a.status === 'DRAFT' && (
                    <button
                      onClick={() => handlePublishAssessment(a.id)}
                      className="px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs transition-colors shadow-xs"
                    >
                      Publish
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Schedule Exam Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-stone-900/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#EAE0D2] dark:border-stone-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE7DA] dark:border-stone-800">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-brand-500" />
                <span>Schedule New Examination</span>
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {examFormError && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{examFormError}</span>
              </div>
            )}

            <form onSubmit={handleScheduleExam} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Exam Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Term 1 Mathematics Examination"
                  value={newExam.title}
                  onChange={(e) => setNewExam({ ...newExam, title: e.target.value })}
                  className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Assessment Type</label>
                  <select
                    value={newExam.type}
                    onChange={(e) => setNewExam({ ...newExam, type: e.target.value as AssessmentType })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none"
                  >
                    <option value="QUIZ">Quiz</option>
                    <option value="UNIT_TEST">Unit Test</option>
                    <option value="MIDTERM">Midterm Exam</option>
                    <option value="FINAL">Final Exam</option>
                    <option value="PROJECT">Project / Practical</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Exam Date *</label>
                  <input
                    type="date"
                    required
                    value={newExam.examDate}
                    onChange={(e) => setNewExam({ ...newExam, examDate: e.target.value })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Class</label>
                  <select
                    value={newExam.classId}
                    onChange={(e) => {
                      const cId = e.target.value;
                      const cl = classes.find((c) => c.id === cId);
                      setNewExam({
                        ...newExam,
                        classId: cId,
                        sectionId: cl?.sections[0]?.id || '',
                      });
                    }}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-2 py-2 text-stone-900 dark:text-white focus:outline-none"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Section</label>
                  <select
                    value={newExam.sectionId}
                    onChange={(e) => setNewExam({ ...newExam, sectionId: e.target.value })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-2 py-2 text-stone-900 dark:text-white focus:outline-none"
                  >
                    {classes
                      .find((c) => c.id === newExam.classId)
                      ?.sections.map((sec: any) => (
                        <option key={sec.id} value={sec.id}>
                          Section {sec.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Subject</label>
                  <select
                    value={newExam.subjectId}
                    onChange={(e) => setNewExam({ ...newExam, subjectId: e.target.value })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-2 py-2 text-stone-900 dark:text-white focus:outline-none"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    min={15}
                    value={newExam.durationMinutes}
                    onChange={(e) => setNewExam({ ...newExam, durationMinutes: Number(e.target.value) })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Total Marks</label>
                  <input
                    type="number"
                    min={10}
                    value={newExam.totalMarks}
                    onChange={(e) => setNewExam({ ...newExam, totalMarks: Number(e.target.value) })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 dark:text-stone-300 block mb-1">Passing Marks</label>
                  <input
                    type="number"
                    min={0}
                    value={newExam.passingMarks}
                    onChange={(e) => setNewExam({ ...newExam, passingMarks: Number(e.target.value) })}
                    className="w-full bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-xl px-3 py-2 text-stone-900 dark:text-white focus:outline-none"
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
                  disabled={examFormSubmitting}
                  className="px-5 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold shadow-xs disabled:opacity-50"
                >
                  {examFormSubmitting ? 'Scheduling...' : 'Save & Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Marks Entry Sheet Modal */}
      {activeExam && (
        <div className="fixed inset-0 bg-stone-900/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-[#EAE0D2] dark:border-stone-800 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE7DA] dark:border-stone-800">
              <div>
                <h2 className="text-lg font-bold text-stone-900 dark:text-white">{activeExam.title}</h2>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {activeExam.subject_name} • Total Marks: {activeExam.total_marks} | Passing: {activeExam.passing_marks}
                </div>
              </div>
              <button onClick={() => setActiveExam(null)} className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            {marksMsg && (
              <div className="mt-3 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{marksMsg}</span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto my-4 border border-[#EFE7DA] dark:border-stone-800 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAF5EE]/60 dark:bg-stone-800/60 border-b border-[#EFE7DA] dark:border-stone-800 font-bold uppercase text-[10px] text-stone-500 dark:text-stone-400">
                    <th className="py-2.5 px-4">Student</th>
                    <th className="py-2.5 px-3">Roll #</th>
                    <th className="py-2.5 px-3">Marks (/{activeExam.total_marks})</th>
                    <th className="py-2.5 px-3">Grade</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EBE0] dark:divide-stone-800">
                  {loadingMarks ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-stone-400 dark:text-stone-500">
                        Loading student results...
                      </td>
                    </tr>
                  ) : marksSheet.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-stone-400 dark:text-stone-500">
                        No students enrolled in this section.
                      </td>
                    </tr>
                  ) : (
                    marksSheet.map((row) => (
                      <tr key={row.student_id} className="hover:bg-[#FAF6F0]/60 dark:hover:bg-stone-800/40">
                        <td className="py-2.5 px-4 font-semibold text-stone-900 dark:text-stone-100">{row.student_name}</td>
                        <td className="py-2.5 px-3 font-mono text-stone-500 dark:text-stone-400">{row.roll_no || '-'}</td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min={0}
                            max={activeExam.total_marks}
                            value={row.marks_obtained !== null ? row.marks_obtained : ''}
                            onChange={(e) => updateStudentMark(row.student_id, parseFloat(e.target.value) || 0)}
                            className="w-20 bg-[#FAF7F2] dark:bg-stone-800 border border-[#EBE1D2] dark:border-stone-700 rounded-lg px-2 py-1 text-center font-bold text-stone-900 dark:text-white"
                          />
                        </td>
                        <td className="py-2.5 px-3 font-bold text-brand-600 dark:text-brand-400">{row.grade || '-'}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.is_passed ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300' : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                            }`}
                          >
                            {row.is_passed ? 'PASSED' : 'NEEDS ATTENTION'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="pt-3 border-t border-[#EFE7DA] dark:border-stone-800 flex items-center justify-between">
              <span className="text-[11px] text-stone-400 dark:text-stone-500">Automated grading scale standard active</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveExam(null)}
                  className="px-4 py-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 font-semibold text-xs"
                >
                  Close
                </button>
                <button
                  onClick={handleSaveMarks}
                  disabled={savingMarks}
                  className="px-5 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-xs"
                >
                  {savingMarks ? 'Saving...' : 'Save Marks'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Official Report Card View Modal */}
      {reportCardData && (
        <div className="fixed inset-0 bg-stone-900/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-[#EAE0D2] dark:border-stone-800 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start pb-6 border-b border-[#EFE7DA] dark:border-stone-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white flex items-center justify-center font-black text-xl shadow-md">
                  EF
                </div>
                <div>
                  <h2 className="text-xl font-black text-stone-900 dark:text-white">Oakridge International Academy</h2>
                  <div className="text-xs text-stone-500 dark:text-stone-400">Official Term 1 Academic Transcript • 2026-27</div>
                </div>
              </div>
              <button onClick={() => setReportCardData(null)} className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-6 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FAF7F2] dark:bg-stone-800/60 p-4 rounded-2xl border border-[#EFE7DA] dark:border-stone-700/60 text-xs">
              <div>
                <span className="text-stone-400 dark:text-stone-500 block">Student Name</span>
                <span className="font-bold text-stone-900 dark:text-stone-100">{reportCardData.student?.name}</span>
              </div>
              <div>
                <span className="text-stone-400 dark:text-stone-500 block">Admission #</span>
                <span className="font-mono font-bold text-stone-900 dark:text-stone-100">{reportCardData.student?.admission_no}</span>
              </div>
              <div>
                <span className="text-stone-400 dark:text-stone-500 block">Class & Section</span>
                <span className="font-bold text-stone-900 dark:text-stone-100">
                  {reportCardData.student?.class_name} - {reportCardData.student?.section_name}
                </span>
              </div>
              <div>
                <span className="text-stone-400 dark:text-stone-500 block">Cumulative GPA</span>
                <span className="font-black text-brand-600 dark:text-brand-400 text-sm">{reportCardData.summary?.gpa || '3.85'} / 4.0</span>
              </div>
            </div>

            <div className="border border-[#EFE7DA] dark:border-stone-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAF5EE]/60 dark:bg-stone-800/60 border-b border-[#EFE7DA] dark:border-stone-800 text-[10px] font-bold uppercase text-stone-500 dark:text-stone-400">
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4 text-center">Marks Obtained</th>
                    <th className="py-3 px-4 text-center">Max Marks</th>
                    <th className="py-3 px-4 text-center">Percentage</th>
                    <th className="py-3 px-4 text-center">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EBE0] dark:divide-stone-800">
                  {reportCardData.results?.map((r: any) => (
                    <tr key={r.id}>
                      <td className="py-3 px-4 font-semibold text-stone-900 dark:text-stone-100">{r.subject_name}</td>
                      <td className="py-3 px-4 text-center font-bold text-stone-800 dark:text-stone-200">{r.marks_obtained}</td>
                      <td className="py-3 px-4 text-center text-stone-500 dark:text-stone-400">{r.total_marks}</td>
                      <td className="py-3 px-4 text-center font-medium">{r.percentage}%</td>
                      <td className="py-3 px-4 text-center font-black text-brand-600 dark:text-brand-400">{r.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-800 text-white text-xs font-semibold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Card</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
