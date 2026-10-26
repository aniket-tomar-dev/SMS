import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Search,
  Plus,
  Filter,
  Eye,
  FileText,
  CalendarCheck,
  CreditCard,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const StudentsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  // Selected student for detail drawer/modal
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [studentDetailLoading, setStudentDetailLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'attendance' | 'results' | 'fees'>('profile');

  // Add Student modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newStudent, setNewStudent] = useState({
    firstName: '',
    lastName: '',
    admissionNo: '',
    rollNo: '',
    gender: 'Male',
    dob: '2010-05-15',
    bloodGroup: 'O+',
    address: '',
    classId: '',
    sectionId: '',
    guardianName: '',
    guardianPhone: '',
    guardianRelation: 'Father'
  });
  const [formSubmitting, setFormSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');

  const fetchStudents = async () => {
    setLoading(true);
    try {
      let queryParams = `?page=${page}&pageSize=8`;
      if (search) queryParams += `&search=${encodeURIComponent(search)}`;
      if (selectedClass) queryParams += `&classId=${selectedClass}`;
      if (selectedStatus) queryParams += `&status=${selectedStatus}`;

      const res = await api.get(`/students${queryParams}`);
      setStudents(res.items || []);
      setTotalPages(res.totalPages || 1);
      setTotalCount(res.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const res = await api.get('/academics/classes');
      setClasses(res || []);
      if (res.length > 0 && !newStudent.classId) {
        setNewStudent(prev => ({
          ...prev,
          classId: res[0].id,
          sectionId: res[0].sections[0]?.id || ''
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [page, search, selectedClass, selectedStatus]);

  const openStudentDetail = async (id: string) => {
    setStudentDetailLoading(true);
    try {
      const res = await api.get(`/students/${id}`);
      setSelectedStudent(res);
      setActiveTab('profile');
    } catch (err) {
      console.error(err);
    } finally {
      setStudentDetailLoading(false);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

    try {
      await api.post('/students', newStudent);
      setShowAddModal(false);
      setNewStudent({
        firstName: '',
        lastName: '',
        admissionNo: '',
        rollNo: '',
        gender: 'Male',
        dob: '2010-05-15',
        bloodGroup: 'O+',
        address: '',
        classId: classes[0]?.id || '',
        sectionId: classes[0]?.sections[0]?.id || '',
        guardianName: '',
        guardianPhone: '',
        guardianRelation: 'Father'
      });
      fetchStudents();
    } catch (err: any) {
      setFormError(err.message || 'Failed to enroll student');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900">Student Directory</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Total active students enrolled: {totalCount} records
          </p>
        </div>

        {hasPermission('student.create') && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs transition-all shadow-md shadow-brand-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Enroll New Student</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="card-warm p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by student name or admission number..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl pl-10 pr-4 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <select
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(e.target.value);
              setPage(1);
            }}
            className="bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-xs text-stone-800 font-medium focus:outline-none"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(1);
            }}
            className="bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-xs text-stone-800 font-medium focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div className="card-warm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFE7DA] bg-[#FAF5EE]/60 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                <th className="py-3.5 px-6">Student</th>
                <th className="py-3.5 px-4">Admission No</th>
                <th className="py-3.5 px-4">Class & Section</th>
                <th className="py-3.5 px-4">Roll No</th>
                <th className="py-3.5 px-4">Guardian Contact</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EBE0] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-stone-400">
                    <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-stone-400 font-medium">
                    No student records found matching the filters.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-[#FAF6F0]/60 transition-colors">
                    <td className="py-3.5 px-6 font-semibold text-stone-900 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs">
                        {student.firstName[0]}{student.lastName[0]}
                      </div>
                      <div>
                        <div>{student.name}</div>
                        <div className="text-[10px] text-stone-400 font-normal">{student.gender} • {student.dob}</div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-stone-600">{student.admissionNo}</td>
                    <td className="py-3.5 px-4">
                      <span className="bg-amber-50 text-amber-800 border border-amber-200 font-semibold px-2 py-0.5 rounded text-[11px]">
                        {student.className} - {student.sectionName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 font-medium">#{student.rollNo || 'N/A'}</td>
                    <td className="py-3.5 px-4">
                      <div className="text-stone-900 font-medium">{student.guardianName}</div>
                      <div className="text-[10px] text-stone-400">{student.guardianPhone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {student.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        onClick={() => openStudentDetail(student.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-brand-50 hover:text-brand-600 text-stone-700 font-semibold text-xs transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-[#EFE7DA] bg-[#FAF5EE]/30 flex items-center justify-between text-xs text-stone-500">
          <span>Page {page} of {totalPages}</span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-[#EBE1D2] hover:bg-white disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-[#EBE1D2] hover:bg-white disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-[#EAE0D2]">
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-stone-900 to-stone-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-500 text-white font-black text-xl flex items-center justify-center shadow-lg">
                  {selectedStudent.student.first_name[0]}{selectedStudent.student.last_name[0]}
                </div>
                <div>
                  <h2 className="text-xl font-bold">
                    {selectedStudent.student.first_name} {selectedStudent.student.last_name}
                  </h2>
                  <div className="text-xs text-stone-300 flex items-center gap-3 mt-1">
                    <span>Adm: {selectedStudent.student.admission_no}</span>
                    <span>•</span>
                    <span>{selectedStudent.student.class_name} - {selectedStudent.student.section_name}</span>
                    <span>•</span>
                    <span>Roll #{selectedStudent.student.roll_no}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-2 text-stone-400 hover:text-white rounded-xl hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-[#EFE7DA] bg-[#FAF5EE]/60 px-6 gap-6 text-xs font-bold text-stone-500">
              <button
                onClick={() => setActiveTab('profile')}
                className={`py-3 border-b-2 transition-all ${activeTab === 'profile' ? 'border-brand-500 text-brand-600' : 'border-transparent hover:text-stone-800'}`}
              >
                Profile & Guardians
              </button>
              <button
                onClick={() => setActiveTab('attendance')}
                className={`py-3 border-b-2 transition-all ${activeTab === 'attendance' ? 'border-brand-500 text-brand-600' : 'border-transparent hover:text-stone-800'}`}
              >
                Attendance Stats
              </button>
              <button
                onClick={() => setActiveTab('results')}
                className={`py-3 border-b-2 transition-all ${activeTab === 'results' ? 'border-brand-500 text-brand-600' : 'border-transparent hover:text-stone-800'}`}
              >
                Exam Results
              </button>
              <button
                onClick={() => setActiveTab('fees')}
                className={`py-3 border-b-2 transition-all ${activeTab === 'fees' ? 'border-brand-500 text-brand-600' : 'border-transparent hover:text-stone-800'}`}
              >
                Invoices & Ledger
              </button>
            </div>

            {/* Content Area */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                    <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE7DA]">
                      <span className="text-stone-400 block font-semibold">Date of Birth</span>
                      <span className="font-bold text-stone-800 text-sm mt-0.5 block">{selectedStudent.student.dob}</span>
                    </div>
                    <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE7DA]">
                      <span className="text-stone-400 block font-semibold">Gender</span>
                      <span className="font-bold text-stone-800 text-sm mt-0.5 block">{selectedStudent.student.gender}</span>
                    </div>
                    <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE7DA]">
                      <span className="text-stone-400 block font-semibold">Blood Group</span>
                      <span className="font-bold text-stone-800 text-sm mt-0.5 block">{selectedStudent.student.blood_group || 'N/A'}</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-stone-900 text-sm mb-3">Linked Parents & Guardians</h3>
                    <div className="space-y-2">
                      {selectedStudent.guardians?.map((g: any) => (
                        <div key={g.id} className="p-3.5 bg-white border border-[#EFE7DA] rounded-xl flex items-center justify-between">
                          <div>
                            <div className="font-bold text-stone-900 text-xs">{g.first_name} {g.last_name} ({g.relationship})</div>
                            <div className="text-[11px] text-stone-500 flex items-center gap-3 mt-1">
                              <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-stone-400" /> {g.phone}</span>
                              {g.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-stone-400" /> {g.email}</span>}
                            </div>
                          </div>
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                            {g.occupation || 'Guardian'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'attendance' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-4 gap-3 text-center">
                    <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                      <div className="text-xl font-bold text-emerald-700">{selectedStudent.attendanceStats?.present || 0}</div>
                      <div className="text-[10px] font-semibold text-emerald-600 uppercase">Present</div>
                    </div>
                    <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl">
                      <div className="text-xl font-bold text-rose-700">{selectedStudent.attendanceStats?.absent || 0}</div>
                      <div className="text-[10px] font-semibold text-rose-600 uppercase">Absent</div>
                    </div>
                    <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
                      <div className="text-xl font-bold text-amber-700">{selectedStudent.attendanceStats?.late || 0}</div>
                      <div className="text-[10px] font-semibold text-amber-600 uppercase">Late</div>
                    </div>
                    <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
                      <div className="text-xl font-bold text-blue-700">{selectedStudent.attendanceStats?.leave || 0}</div>
                      <div className="text-[10px] font-semibold text-blue-600 uppercase">Leave</div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'results' && (
                <div className="space-y-3">
                  {selectedStudent.examResults?.length === 0 ? (
                    <div className="text-center py-8 text-xs text-stone-400">No published results available</div>
                  ) : (
                    selectedStudent.examResults?.map((r: any) => (
                      <div key={r.id} className="p-3.5 bg-white border border-[#EFE7DA] rounded-xl flex items-center justify-between">
                        <div>
                          <div className="font-bold text-stone-900 text-xs">{r.exam_title}</div>
                          <div className="text-[11px] text-stone-500 mt-0.5">{r.subject_name} • {r.exam_date}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-black text-stone-900">{r.marks_obtained} marks ({r.percentage}%)</div>
                          <span className="text-[10px] font-bold bg-brand-100 text-brand-800 px-2 py-0.5 rounded">
                            Grade {r.grade}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'fees' && (
                <div className="space-y-3">
                  {selectedStudent.invoices?.map((inv: any) => (
                    <div key={inv.id} className="p-3.5 bg-white border border-[#EFE7DA] rounded-xl flex items-center justify-between">
                      <div>
                        <div className="font-bold text-stone-900 text-xs">{inv.fee_head_name} ({inv.invoice_no})</div>
                        <div className="text-[11px] text-stone-500 mt-0.5">Due: {inv.due_date_str}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-stone-900">
                          Balance: <span className={inv.balance_amount > 0 ? 'text-rose-600' : 'text-emerald-600'}>${inv.balance_amount}</span>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                          {inv.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Enroll New Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-[#EAE0D2]">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE7DA]">
              <h2 className="text-lg font-bold text-stone-900">Enroll New Student</h2>
              <button onClick={() => setShowAddModal(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateStudent} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={newStudent.firstName}
                    onChange={(e) => setNewStudent({ ...newStudent, firstName: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={newStudent.lastName}
                    onChange={(e) => setNewStudent({ ...newStudent, lastName: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Admission Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ADM-2026-099"
                    value={newStudent.admissionNo}
                    onChange={(e) => setNewStudent({ ...newStudent, admissionNo: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Roll Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 109"
                    value={newStudent.rollNo}
                    onChange={(e) => setNewStudent({ ...newStudent, rollNo: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Class *</label>
                  <select
                    value={newStudent.classId}
                    onChange={(e) => {
                      const c = classes.find(cl => cl.id === e.target.value);
                      setNewStudent({
                        ...newStudent,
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
                  <label className="font-semibold text-stone-700 block mb-1">Section *</label>
                  <select
                    value={newStudent.sectionId}
                    onChange={(e) => setNewStudent({ ...newStudent, sectionId: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                  >
                    {classes.find(c => c.id === newStudent.classId)?.sections.map((s: any) => (
                      <option key={s.id} value={s.id}>Section {s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="border-t border-[#EFE7DA] pt-3">
                <div className="font-bold text-stone-900 mb-2">Primary Guardian Information</div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1">Guardian Name</label>
                    <input
                      type="text"
                      placeholder="e.g. John Doe"
                      value={newStudent.guardianName}
                      onChange={(e) => setNewStudent({ ...newStudent, guardianName: e.target.value })}
                      className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1">Guardian Phone</label>
                    <input
                      type="text"
                      placeholder="e.g. +1 555-0988"
                      value={newStudent.guardianPhone}
                      onChange={(e) => setNewStudent({ ...newStudent, guardianPhone: e.target.value })}
                      className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                    />
                  </div>
                </div>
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
                  disabled={formSubmitting}
                  className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs transition-colors shadow-sm"
                >
                  {formSubmitting ? 'Enrolling...' : 'Enroll Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
