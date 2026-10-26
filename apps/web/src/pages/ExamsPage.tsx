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
  Printer
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AssessmentType } from '@eduflow/shared-types';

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

  useEffect(() => {
    fetchAssessments();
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
    setMarksSheet(prev =>
      prev.map(item => (item.student_id === studentId ? { ...item, marks_obtained: marksObtained } : item))
    );
  };

  const handleSaveMarks = async () => {
    if (!activeExam) return;
    setSavingMarks(true);
    setMarksMsg('');

    try {
      await api.post(`/assessments/${activeExam.id}/marks`, {
        marks: marksSheet.map(item => ({
          studentId: item.student_id,
          marksObtained: Number(item.marks_obtained || 0),
          remarks: item.remarks || ''
        }))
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
          <h1 className="text-2xl font-black tracking-tight text-stone-900">Examinations & Grade Central</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Create evaluations, record scores with automated grade calculation, and publish official report cards.
          </p>
        </div>

        {/* If student/parent, button to view their own report card */}
        {(user?.role === 'STUDENT' || user?.role === 'PARENT') && user.linkedStudentId && (
          <button
            onClick={() => viewReportCard(user.linkedStudentId!)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-md shadow-brand-500/20"
          >
            <Award className="w-4 h-4" />
            <span>View Official Report Card</span>
          </button>
        )}
      </div>

      {/* Assessments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-stone-400">Loading assessments...</div>
        ) : assessments.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-stone-400">No assessments scheduled.</div>
        ) : (
          assessments.map((a) => (
            <div key={a.id} className="card-warm p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 px-2 py-0.5 rounded border border-amber-200">
                    {a.type}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    a.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-600'
                  }`}>
                    {a.status}
                  </span>
                </div>

                <h3 className="font-bold text-stone-900 text-sm mt-2 line-clamp-1">{a.title}</h3>
                <div className="text-xs text-stone-500 mt-1">
                  {a.subject_name} • {a.class_name} ({a.section_name})
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] bg-[#FAF6F0] p-2.5 rounded-xl border border-[#EFE7DA]">
                  <div>
                    <span className="text-stone-400 block font-medium">Exam Date</span>
                    <span className="font-semibold text-stone-800">{a.exam_date}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block font-medium">Total / Pass</span>
                    <span className="font-semibold text-stone-800">{a.total_marks} / {a.passing_marks}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EFE7DA] flex items-center justify-between gap-2">
                <span className="text-xs text-stone-500 font-medium">
                  {a.graded_count} student(s) graded
                </span>

                <div className="flex items-center gap-1.5">
                  {hasPermission('exam.manage') && (
                    <button
                      onClick={() => openMarksSheet(a)}
                      className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs transition-colors"
                    >
                      Marks Sheet
                    </button>
                  )}
                  {hasPermission('exam.publish') && a.status === 'DRAFT' && (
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

      {/* Marks Sheet Entry Modal */}
      {activeExam && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl border border-[#EAE0D2]">
            <div className="p-5 border-b border-[#EFE7DA] flex items-center justify-between bg-[#FAF6F0]">
              <div>
                <h2 className="font-bold text-stone-900 text-base">{activeExam.title}</h2>
                <div className="text-xs text-stone-500">{activeExam.subject_name} • Max Marks: {activeExam.total_marks}</div>
              </div>
              <button onClick={() => setActiveExam(null)} className="text-stone-400 hover:text-stone-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {marksMsg && (
              <div className="p-3 mx-5 mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium">
                {marksMsg}
              </div>
            )}

            <div className="p-5 overflow-y-auto flex-1">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EFE7DA] text-stone-400 font-bold uppercase pb-2">
                    <th className="pb-2">Roll #</th>
                    <th className="pb-2">Student</th>
                    <th className="pb-2 text-center">Marks ({activeExam.total_marks})</th>
                    <th className="pb-2 text-right">Current Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EBE0]">
                  {marksSheet.map((item) => (
                    <tr key={item.student_id} className="hover:bg-[#FAF6F0]">
                      <td className="py-2.5 font-mono text-stone-500">#{item.roll_no || '-'}</td>
                      <td className="py-2.5 font-semibold text-stone-900">{item.student_name}</td>
                      <td className="py-2.5 text-center">
                        <input
                          type="number"
                          min="0"
                          max={activeExam.total_marks}
                          value={item.marks_obtained !== null && item.marks_obtained !== undefined ? item.marks_obtained : ''}
                          onChange={(e) => updateStudentMark(item.student_id, parseFloat(e.target.value) || 0)}
                          className="w-20 text-center font-bold bg-[#FAF7F2] border border-[#EBE1D2] rounded-lg py-1 text-xs focus:outline-none focus:border-brand-500"
                        />
                      </td>
                      <td className="py-2.5 text-right font-black">
                        <span className={`px-2 py-0.5 rounded text-[10px] ${
                          item.grade === 'F' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {item.grade || 'Ungraded'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-[#EFE7DA] bg-[#FAF5EE]/50 flex items-center justify-between">
              <div className="text-xs text-stone-500">
                Grading automatically updates percentage and passing criteria.
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveExam(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-700 font-semibold text-xs hover:bg-stone-50"
                >
                  Close
                </button>
                <button
                  onClick={handleSaveMarks}
                  disabled={savingMarks}
                  className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-xs"
                >
                  {savingMarks ? 'Calculating...' : 'Save & Calculate Grades'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Official Report Card Modal */}
      {reportCardData && (
        <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-[#EAE0D2] relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setReportCardData(null)}
              className="absolute right-6 top-6 text-stone-400 hover:text-stone-600"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="text-center pb-6 border-b border-[#EFE7DA]">
              <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white font-bold flex items-center justify-center mx-auto mb-2 shadow-md">
                <Award className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black text-stone-900">{reportCardData.student.school_name}</h2>
              <p className="text-xs text-stone-500">{reportCardData.student.school_address}</p>
              <div className="inline-block mt-3 px-4 py-1 rounded-full bg-brand-50 text-brand-800 font-extrabold text-xs uppercase tracking-wider border border-brand-200">
                Official Student Academic Report Card
              </div>
            </div>

            {/* Student Info */}
            <div className="py-4 border-b border-[#EFE7DA] grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-stone-400 block font-semibold">Student Name:</span>
                <span className="font-bold text-stone-900 text-sm">{reportCardData.student.first_name} {reportCardData.student.last_name}</span>
              </div>
              <div>
                <span className="text-stone-400 block font-semibold">Admission & Roll:</span>
                <span className="font-mono text-stone-900">{reportCardData.student.admission_no} (Roll #{reportCardData.student.roll_no})</span>
              </div>
              <div>
                <span className="text-stone-400 block font-semibold">Class / Section:</span>
                <span className="font-semibold text-stone-900">{reportCardData.student.class_name} - {reportCardData.student.section_name}</span>
              </div>
              <div>
                <span className="text-stone-400 block font-semibold">Term:</span>
                <span className="font-semibold text-stone-900">Term 1 (2026-2027)</span>
              </div>
            </div>

            {/* Results Table */}
            <div className="py-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EFE7DA] text-stone-400 font-bold uppercase pb-2">
                    <th className="pb-2">Subject</th>
                    <th className="pb-2 text-center">Marks Obtained</th>
                    <th className="pb-2 text-center">Percentage</th>
                    <th className="pb-2 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EBE0]">
                  {reportCardData.results.map((r: any) => (
                    <tr key={r.id}>
                      <td className="py-2.5 font-semibold text-stone-900">
                        {r.subject_name}
                        <span className="text-[10px] text-stone-400 block font-normal">{r.exam_title}</span>
                      </td>
                      <td className="py-2.5 text-center font-bold text-stone-800">
                        {r.marks_obtained} / {r.total_marks}
                      </td>
                      <td className="py-2.5 text-center font-medium text-stone-700">
                        {r.percentage}%
                      </td>
                      <td className="py-2.5 text-right font-black">
                        <span className="px-2 py-0.5 rounded bg-brand-100 text-brand-800 text-[10px]">
                          {r.grade}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer with Print */}
            <div className="pt-6 border-t border-[#EFE7DA] flex items-center justify-between">
              <div className="text-[11px] text-stone-400">
                Authorized by the Academic Board of Examination
              </div>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Report Card</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
