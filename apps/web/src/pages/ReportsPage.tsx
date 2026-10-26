import React, { useState, useEffect } from 'react';
import { BarChart3, Download, Calendar, DollarSign, Users, Printer, FileSpreadsheet } from 'lucide-react';
import { api } from '../services/api';

export const ReportsPage: React.FC = () => {
  const [daybook, setDaybook] = useState<any | null>(null);
  const [attSummary, setAttSummary] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [reportType, setReportType] = useState<'finance' | 'attendance'>('finance');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [dbRes, attRes] = await Promise.all([
        api.get('/reports/daybook'),
        api.get('/reports/attendance-summary'),
      ]);
      setDaybook(dbRes);
      setAttSummary(attRes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const downloadCSV = () => {
    if (reportType === 'finance' && daybook) {
      const headers = ['Receipt No', 'Date', 'Student Name', 'Admission No', 'Class', 'Fee Head', 'Method', 'Amount'];
      const rows = daybook.items.map((i: any) => [
        i.receipt_no,
        i.date,
        `"${i.student_name}"`,
        i.admission_no,
        i.class_name,
        `"${i.fee_head_name}"`,
        i.payment_method,
        i.amount
      ]);
      const csv = [headers.join(','), ...rows.map((r: any) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `EduFlow_Daybook_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    } else {
      const headers = ['Class', 'Section', 'Enrolled Students', 'Total Entries', 'Present', 'Absent', 'Late', 'Attendance Rate'];
      const rows = attSummary.map((a: any) => [
        a.class_name,
        a.section_name,
        a.enrolled_students,
        a.total_attendance_entries,
        a.present_count,
        a.absent_count,
        a.late_count,
        `${a.attendanceRate}%`
      ]);
      const csv = [headers.join(','), ...rows.map((r: any) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `EduFlow_Attendance_Summary_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900">Institutional Reports & Auditing</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Exportable ledger day books, class attendance matrices, and financial summaries.
          </p>
        </div>

        <button
          onClick={downloadCSV}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs shadow-md"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Statement</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#EFE7DA] bg-[#FAF5EE]/60 px-6 gap-6 text-xs font-bold text-stone-500 rounded-2xl">
        <button
          onClick={() => setReportType('finance')}
          className={`py-3.5 border-b-2 transition-all ${reportType === 'finance' ? 'border-brand-500 text-brand-600' : 'border-transparent hover:text-stone-800'}`}
        >
          Financial Day Book
        </button>
        <button
          onClick={() => setReportType('attendance')}
          className={`py-3.5 border-b-2 transition-all ${reportType === 'attendance' ? 'border-brand-500 text-brand-600' : 'border-transparent hover:text-stone-800'}`}
        >
          Class Attendance Matrix
        </button>
      </div>

      {/* Finance Daybook Tab */}
      {reportType === 'finance' && daybook && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="card-warm p-5">
              <span className="text-stone-400 uppercase text-[10px] font-bold tracking-wider">Total Realized Revenue</span>
              <div className="text-2xl font-black text-stone-900 mt-1">${daybook.totalCollected?.toLocaleString()}</div>
              <div className="text-xs text-stone-500 mt-1">From {daybook.transactionCount} transactions</div>
            </div>
            <div className="card-warm p-5">
              <span className="text-stone-400 uppercase text-[10px] font-bold tracking-wider">Auditing Policy</span>
              <div className="text-sm font-bold text-stone-800 mt-1">Database Transaction Verified</div>
              <div className="text-xs text-stone-500 mt-1">Receipt sequences guaranteed without gap deletion</div>
            </div>
          </div>

          <div className="card-warm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#EFE7DA] bg-[#FAF5EE]/60 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    <th className="py-3.5 px-6">Receipt #</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Class</th>
                    <th className="py-3.5 px-4">Fee Head</th>
                    <th className="py-3.5 px-4">Mode</th>
                    <th className="py-3.5 px-6 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EBE0]">
                  {daybook.items?.map((item: any) => (
                    <tr key={item.id} className="hover:bg-[#FAF6F0]/60">
                      <td className="py-3 px-6 font-mono font-bold text-stone-800">{item.receipt_no}</td>
                      <td className="py-3 px-4 text-stone-500 font-mono text-[11px]">{item.date}</td>
                      <td className="py-3 px-4 font-semibold text-stone-900">{item.student_name}</td>
                      <td className="py-3 px-4 text-stone-600">{item.class_name}</td>
                      <td className="py-3 px-4 text-stone-700">{item.fee_head_name}</td>
                      <td className="py-3 px-4">
                        <span className="bg-stone-100 text-stone-700 px-2 py-0.5 rounded text-[10px] font-mono">
                          {item.payment_method}
                        </span>
                      </td>
                      <td className="py-3 px-6 text-right font-black text-emerald-700">
                        ${parseFloat(item.amount).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Attendance Matrix Tab */}
      {reportType === 'attendance' && (
        <div className="card-warm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EFE7DA] bg-[#FAF5EE]/60 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  <th className="py-3.5 px-6">Class & Section</th>
                  <th className="py-3.5 px-4 text-center">Enrolled</th>
                  <th className="py-3.5 px-4 text-center">Total Entries</th>
                  <th className="py-3.5 px-4 text-center text-emerald-700">Present</th>
                  <th className="py-3.5 px-4 text-center text-rose-700">Absent</th>
                  <th className="py-3.5 px-4 text-center text-amber-700">Late</th>
                  <th className="py-3.5 px-6 text-right">Attendance Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EBE0]">
                {attSummary.map((row: any) => (
                  <tr key={`${row.class_id}-${row.section_id}`} className="hover:bg-[#FAF6F0]/60">
                    <td className="py-3.5 px-6 font-bold text-stone-900">
                      {row.class_name} - {row.section_name}
                    </td>
                    <td className="py-3.5 px-4 text-center font-medium text-stone-700">{row.enrolled_students}</td>
                    <td className="py-3.5 px-4 text-center text-stone-500">{row.total_attendance_entries}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-700">{row.present_count}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-rose-700">{row.absent_count}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-amber-700">{row.late_count}</td>
                    <td className="py-3.5 px-6 text-right">
                      <span className="font-black text-xs text-stone-900 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full">
                        {row.attendanceRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
