import React, { useState } from 'react';
import {
  Sparkles,
  BookOpen,
  GraduationCap,
  FileText,
  BarChart3,
  Send,
  CheckCircle,
  Copy,
  Lightbulb,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AIAssistantPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTool, setActiveTool] = useState<'quiz' | 'tutor' | 'notice' | 'analytics'>('quiz');

  // Quiz Generator State
  const [quizForm, setQuizForm] = useState({
    subject: 'Mathematics',
    topic: 'Quadratic Equations & Complex Roots',
    gradeLevel: 'Grade 10',
    questionCount: 4,
    difficulty: 'MEDIUM',
  });
  const [quizResult, setQuizResult] = useState<any | null>(null);
  const [generatingQuiz, setGeneratingQuiz] = useState<boolean>(false);

  // Student Tutor State
  const [tutorForm, setTutorForm] = useState({
    subject: 'Physics',
    concept: 'Newtonian Kinematics',
    question: 'How do I calculate final velocity under constant acceleration with friction?',
  });
  const [tutorResult, setTutorResult] = useState<any | null>(null);
  const [generatingTutor, setGeneratingTutor] = useState<boolean>(false);

  // Circular / Notice Draft State
  const [noticeForm, setNoticeForm] = useState({
    eventTitle: 'Annual STEM Robotics & Science Exhibition',
    targetAudience: 'Parents & Students',
    keyPoints: 'All projects must be submitted by Nov 10th\nWorkshops commence Monday in Auditorium\nSpecial awards for best sustainability invention',
    tone: 'FORMAL',
  });
  const [noticeResult, setNoticeResult] = useState<any | null>(null);
  const [generatingNotice, setGeneratingNotice] = useState<boolean>(false);

  // Analytics State
  const [analyticsResult, setAnalyticsResult] = useState<any | null>(null);
  const [generatingAnalytics, setGeneratingAnalytics] = useState<boolean>(false);

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingQuiz(true);
    try {
      const res = await api.post('/ai/quiz-generate', quizForm);
      setQuizResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const handleGenerateTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingTutor(true);
    try {
      const res = await api.post('/ai/tutor-help', tutorForm);
      setTutorResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingTutor(false);
    }
  };

  const handleGenerateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingNotice(true);
    try {
      const res = await api.post('/ai/notice-generate', {
        ...noticeForm,
        keyPoints: noticeForm.keyPoints.split('\n').filter(p => p.trim()),
      });
      setNoticeResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingNotice(false);
    }
  };

  const handleQueryAnalytics = async () => {
    setGeneratingAnalytics(true);
    try {
      const res = await api.post('/ai/analytics-insights');
      setAnalyticsResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingAnalytics(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>AI Educational Copilot</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900">
            Intelligent School Assistant
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Curated pedagogical tools for teachers, students, and institutional administrators.
          </p>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveTool('quiz')}
          className={`p-4 rounded-2xl text-left border transition-all ${
            activeTool === 'quiz'
              ? 'bg-brand-50 border-brand-300 shadow-sm'
              : 'card-warm hover:bg-[#FAF6F0]'
          }`}
        >
          <BookOpen className={`w-5 h-5 mb-2 ${activeTool === 'quiz' ? 'text-brand-600' : 'text-stone-400'}`} />
          <div className="font-bold text-xs text-stone-900">Quiz & Worksheet</div>
          <div className="text-[11px] text-stone-500 mt-0.5">Teacher Generator</div>
        </button>

        <button
          onClick={() => setActiveTool('tutor')}
          className={`p-4 rounded-2xl text-left border transition-all ${
            activeTool === 'tutor'
              ? 'bg-brand-50 border-brand-300 shadow-sm'
              : 'card-warm hover:bg-[#FAF6F0]'
          }`}
        >
          <GraduationCap className={`w-5 h-5 mb-2 ${activeTool === 'tutor' ? 'text-brand-600' : 'text-stone-400'}`} />
          <div className="font-bold text-xs text-stone-900">Concept Clarification</div>
          <div className="text-[11px] text-stone-500 mt-0.5">Student AI Tutor</div>
        </button>

        <button
          onClick={() => setActiveTool('notice')}
          className={`p-4 rounded-2xl text-left border transition-all ${
            activeTool === 'notice'
              ? 'bg-brand-50 border-brand-300 shadow-sm'
              : 'card-warm hover:bg-[#FAF6F0]'
          }`}
        >
          <FileText className={`w-5 h-5 mb-2 ${activeTool === 'notice' ? 'text-brand-600' : 'text-stone-400'}`} />
          <div className="font-bold text-xs text-stone-900">Circular Drafting</div>
          <div className="text-[11px] text-stone-500 mt-0.5">Admin & Staff Notice</div>
        </button>

        <button
          onClick={() => setActiveTool('analytics')}
          className={`p-4 rounded-2xl text-left border transition-all ${
            activeTool === 'analytics'
              ? 'bg-brand-50 border-brand-300 shadow-sm'
              : 'card-warm hover:bg-[#FAF6F0]'
          }`}
        >
          <BarChart3 className={`w-5 h-5 mb-2 ${activeTool === 'analytics' ? 'text-brand-600' : 'text-stone-400'}`} />
          <div className="font-bold text-xs text-stone-900">School Analytics</div>
          <div className="text-[11px] text-stone-500 mt-0.5">Executive Insights</div>
        </button>
      </div>

      {/* Tool 1: Quiz Generator */}
      {activeTool === 'quiz' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card-warm p-6">
            <h2 className="font-bold text-stone-900 text-sm mb-4">Generate Pedagogical Quiz</h2>
            <form onSubmit={handleGenerateQuiz} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={quizForm.subject}
                  onChange={(e) => setQuizForm({ ...quizForm, subject: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Topic / Chapter</label>
                <input
                  type="text"
                  required
                  value={quizForm.topic}
                  onChange={(e) => setQuizForm({ ...quizForm, topic: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Target Grade</label>
                  <input
                    type="text"
                    value={quizForm.gradeLevel}
                    onChange={(e) => setQuizForm({ ...quizForm, gradeLevel: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Difficulty</label>
                  <select
                    value={quizForm.difficulty}
                    onChange={(e) => setQuizForm({ ...quizForm, difficulty: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                  >
                    <option value="EASY">Foundational (Easy)</option>
                    <option value="MEDIUM">Standard (Medium)</option>
                    <option value="HARD">Rigorous (Hard)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={generatingQuiz}
                className="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold text-xs transition-colors shadow-md shadow-brand-500/20 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{generatingQuiz ? 'Synthesizing Questions...' : 'Generate Quiz Questions'}</span>
              </button>
            </form>
          </div>

          <div className="card-warm p-6 flex flex-col">
            <h2 className="font-bold text-stone-900 text-sm mb-4">Quiz Output & Answer Key</h2>
            {quizResult ? (
              <div className="flex-1 overflow-y-auto space-y-4 max-h-[500px] pr-2">
                <div className="p-3 bg-brand-50/50 border border-brand-200 rounded-xl">
                  <div className="font-bold text-brand-900 text-xs">{quizResult.title}</div>
                  <div className="text-[11px] text-brand-700">{quizResult.totalQuestions} questions • Difficulty: {quizResult.difficulty}</div>
                </div>

                {quizResult.questions?.map((q: any, idx: number) => (
                  <div key={q.id} className="p-4 bg-[#FAF6F0] rounded-xl border border-[#EFE7DA] space-y-2 text-xs">
                    <div className="font-bold text-stone-900">
                      Q{idx + 1}. {q.question}
                    </div>
                    <div className="space-y-1 pl-2">
                      {q.options?.map((opt: string, i: number) => {
                        const letter = String.fromCharCode(65 + i);
                        const isCorrect = letter === q.correctAnswer;
                        return (
                          <div
                            key={i}
                            className={`p-1.5 rounded-lg ${
                              isCorrect ? 'bg-emerald-100 font-semibold text-emerald-900' : 'text-stone-600'
                            }`}
                          >
                            <strong>({letter})</strong> {opt}
                          </div>
                        );
                      })}
                    </div>
                    <div className="pt-2 border-t border-[#EFE7DA] text-[11px] text-stone-500">
                      <strong className="text-emerald-700">Explanation:</strong> {q.explanation}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-stone-400 text-xs">
                <BookOpen className="w-10 h-10 mb-2 stroke-1" />
                <span>Fill the form and click generate to synthesize custom curriculum quiz items.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 2: Student Tutor */}
      {activeTool === 'tutor' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card-warm p-6">
            <h2 className="font-bold text-stone-900 text-sm mb-4">Ask the Step-by-Step AI Tutor</h2>
            <form onSubmit={handleGenerateTutor} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={tutorForm.subject}
                  onChange={(e) => setTutorForm({ ...tutorForm, subject: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Concept / Theorem</label>
                <input
                  type="text"
                  required
                  value={tutorForm.concept}
                  onChange={(e) => setTutorForm({ ...tutorForm, concept: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">What question or problem are you stuck on?</label>
                <textarea
                  rows={4}
                  required
                  value={tutorForm.question}
                  onChange={(e) => setTutorForm({ ...tutorForm, question: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={generatingTutor}
                className="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold text-xs transition-colors shadow-md shadow-brand-500/20 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{generatingTutor ? 'Formulating Explanation...' : 'Get Step-by-Step Guidance'}</span>
              </button>
            </form>
          </div>

          <div className="card-warm p-6 flex flex-col">
            <h2 className="font-bold text-stone-900 text-sm mb-4">Guided Conceptual Breakdown</h2>
            {tutorResult ? (
              <div className="flex-1 overflow-y-auto space-y-4 max-h-[500px] pr-2 text-xs">
                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl font-medium text-amber-900">
                  {tutorResult.summary}
                </div>

                <div className="space-y-3">
                  {tutorResult.steps?.map((step: any) => (
                    <div key={step.stepNumber} className="p-3.5 bg-[#FAF6F0] rounded-xl border border-[#EFE7DA] space-y-1">
                      <div className="font-bold text-brand-700 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center text-[10px]">
                          {step.stepNumber}
                        </span>
                        <span>{step.title}</span>
                      </div>
                      <div className="text-stone-600 leading-relaxed pl-6">{step.detail}</div>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Tutor Pro-Tip:</strong> {tutorResult.proTip}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-stone-400 text-xs">
                <GraduationCap className="w-10 h-10 mb-2 stroke-1" />
                <span>Enter any tricky problem to receive Socratic guidance and step-by-step breakdown.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 3: Circular Generator */}
      {activeTool === 'notice' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card-warm p-6">
            <h2 className="font-bold text-stone-900 text-sm mb-4">Official Circular Generator</h2>
            <form onSubmit={handleGenerateNotice} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Event / Announcement Title</label>
                <input
                  type="text"
                  required
                  value={noticeForm.eventTitle}
                  onChange={(e) => setNoticeForm({ ...noticeForm, eventTitle: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Target Audience</label>
                <input
                  type="text"
                  required
                  value={noticeForm.targetAudience}
                  onChange={(e) => setNoticeForm({ ...noticeForm, targetAudience: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Key Directives / Bullet Points (one per line)</label>
                <textarea
                  rows={4}
                  required
                  value={noticeForm.keyPoints}
                  onChange={(e) => setNoticeForm({ ...noticeForm, keyPoints: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={generatingNotice}
                className="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold text-xs transition-colors shadow-md shadow-brand-500/20 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{generatingNotice ? 'Drafting Circular...' : 'Draft Formal Circular'}</span>
              </button>
            </form>
          </div>

          <div className="card-warm p-6 flex flex-col">
            <h2 className="font-bold text-stone-900 text-sm mb-4">Generated Circular Document</h2>
            {noticeResult ? (
              <div className="flex-1 flex flex-col justify-between">
                <div className="p-4 bg-[#FAF6F0] rounded-xl border border-[#EFE7DA] text-xs font-mono text-stone-800 leading-relaxed whitespace-pre-wrap max-h-[400px] overflow-y-auto">
                  {noticeResult.content}
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(noticeResult.content)}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Circular to Clipboard</span>
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-stone-400 text-xs">
                <FileText className="w-10 h-10 mb-2 stroke-1" />
                <span>Provide event points to produce formatted administrative circulars.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 4: Safe Analytics */}
      {activeTool === 'analytics' && (
        <div className="card-warm p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-stone-900 text-base">Allowlisted School Performance Insights</h2>
              <p className="text-xs text-stone-400 mt-0.5">
                Calculates real institutional metrics from PostgreSQL using parameterized query functions without executing unvetted dynamic SQL.
              </p>
            </div>
            <button
              onClick={handleQueryAnalytics}
              disabled={generatingAnalytics}
              className="px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-brand-500/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>{generatingAnalytics ? 'Analyzing Data...' : 'Run Intelligence Query'}</span>
            </button>
          </div>

          {analyticsResult ? (
            <div className="space-y-4 pt-4 border-t border-[#EFE7DA]">
              <div className="p-4 bg-brand-50/70 border border-brand-200 rounded-2xl">
                <div className="font-black text-brand-900 text-xs uppercase tracking-wider mb-1">Executive Summary</div>
                <p className="text-xs text-stone-800 font-medium leading-relaxed">{analyticsResult.executiveSummary}</p>
              </div>

              <div className="p-4 bg-[#FAF6F0] border border-[#EFE7DA] rounded-2xl">
                <div className="font-black text-stone-900 text-xs uppercase tracking-wider mb-1">Financial & Recovery Health</div>
                <p className="text-xs text-stone-700 leading-relaxed">{analyticsResult.financialHealth}</p>
              </div>

              <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl">
                <div className="font-black text-emerald-900 text-xs uppercase tracking-wider mb-2">Automated Strategic Action Items</div>
                <div className="space-y-1.5 text-xs text-stone-700">
                  {analyticsResult.actionItems?.map((act: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{act}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-stone-400 text-xs">
              Click "Run Intelligence Query" to extract automated insights on student attendance, scores, and fee recovery.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
