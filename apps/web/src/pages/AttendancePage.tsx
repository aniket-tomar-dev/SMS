import React, { useState, useEffect } from "react";
import {
  CalendarCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  UserX,
  Save,
  Check,
  AlertCircle,
} from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { AttendanceStatus } from "../../../../packages/shared-types";

export const AttendancePage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [selectedSectionId, setSelectedSectionId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0],
  );
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Load classes
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await api.get("/academics/classes");
        setClasses(res || []);
        if (res.length > 0) {
          setSelectedClassId(res[0].id);
          setSelectedSectionId(res[0].sections[0]?.id || "");
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchClasses();
  }, []);

  // Fetch session sheet
  const fetchSession = async () => {
    if (!selectedClassId || !selectedSectionId) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await api.get(
        `/attendance/session?classId=${selectedClassId}&sectionId=${selectedSectionId}&date=${selectedDate}`,
      );
      setStudents(res.students || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, [selectedClassId, selectedSectionId, selectedDate]);

  const updateStudentStatus = (studentId: string, status: AttendanceStatus) => {
    setStudents((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, status } : s)),
    );
  };

  const markAll = (status: AttendanceStatus) => {
    setStudents((prev) => prev.map((s) => ({ ...s, status })));
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await api.post("/attendance/mark", {
        classId: selectedClassId,
        sectionId: selectedSectionId,
        date: selectedDate,
        records: students.map((s) => ({
          studentId: s.studentId,
          status: s.status,
          remarks: s.remarks || "",
        })),
      });
      setMessage({
        type: "success",
        text: "Attendance records saved successfully in PostgreSQL.",
      });
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || "Failed to save attendance records",
      });
    } finally {
      setSaving(false);
    }
  };

  const stats = {
    present: students.filter((s) => s.status === "PRESENT").length,
    absent: students.filter((s) => s.status === "ABSENT").length,
    late: students.filter((s) => s.status === "LATE").length,
    leave: students.filter((s) => s.status === "LEAVE").length,
    total: students.length,
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900">
            Attendance Register
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Record, verify and analyze student daily attendance compliance.
          </p>
        </div>

        {hasPermission("attendance.mark") && (
          <button
            onClick={handleSaveAttendance}
            disabled={saving || loading || students.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold text-xs transition-all shadow-md shadow-brand-500/20"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Attendance Session"}</span>
          </button>
        )}
      </div>

      {message && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Control Bar: Class, Section, Date & Quick-Marks */}
      <div className="card-warm p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase text-stone-400 mb-1">
              Class
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => {
                const cId = e.target.value;
                setSelectedClassId(cId);
                const cl = classes.find((c) => c.id === cId);
                setSelectedSectionId(cl?.sections[0]?.id || "");
              }}
              className="bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-xs font-semibold text-stone-900 focus:outline-none"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-stone-400 mb-1">
              Section
            </label>
            <select
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-xs font-semibold text-stone-900 focus:outline-none"
            >
              {classes
                .find((c) => c.id === selectedClassId)
                ?.sections.map((sec: any) => (
                  <option key={sec.id} value={sec.id}>
                    Section {sec.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-stone-400 mb-1">
              Attendance Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-xs font-semibold text-stone-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Bulk Marking */}
          <div className="sm:ml-auto flex items-center gap-2 self-end">
            <span className="text-xs font-semibold text-stone-400">
              Bulk Mark:
            </span>
            <button
              onClick={() => markAll("PRESENT")}
              className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200 transition-colors"
            >
              All Present
            </button>
            <button
              onClick={() => markAll("ABSENT")}
              className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold border border-rose-200 transition-colors"
            >
              All Absent
            </button>
          </div>
        </div>

        {/* Quick Stats Pill */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#EFE7DA]">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-50/60 border border-emerald-100">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="text-xs text-stone-600 font-medium">
              Present:{" "}
              <strong className="text-emerald-700">{stats.present}</strong> /{" "}
              {stats.total}
            </span>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-rose-50/60 border border-rose-100">
            <XCircle className="w-4 h-4 text-rose-600" />
            <span className="text-xs text-stone-600 font-medium">
              Absent: <strong className="text-rose-700">{stats.absent}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-amber-50/60 border border-amber-100">
            <Clock className="w-4 h-4 text-amber-600" />
            <span className="text-xs text-stone-600 font-medium">
              Late: <strong className="text-amber-700">{stats.late}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-blue-50/60 border border-blue-100">
            <UserX className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-stone-600 font-medium">
              Leave: <strong className="text-blue-700">{stats.leave}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Attendance Register Table */}
      <div className="card-warm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EFE7DA] bg-[#FAF5EE]/60 text-[11px] font-bold uppercase tracking-wider text-stone-500">
              <th className="py-3.5 px-6">Roll #</th>
              <th className="py-3.5 px-4">Student Name</th>
              <th className="py-3.5 px-4">Admission No</th>
              <th className="py-3.5 px-6 text-center">Attendance Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3EBE0] text-xs">
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-12 text-stone-400">
                  <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                  Loading class roster...
                </td>
              </tr>
            ) : students.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-12 text-stone-400">
                  No active students enrolled in this section.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr
                  key={student.studentId}
                  className="hover:bg-[#FAF6F0]/60 transition-colors"
                >
                  <td className="py-3.5 px-6 font-mono font-bold text-stone-600">
                    #{student.rollNo || "-"}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-stone-900">
                    {student.name}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-stone-500">
                    {student.admissionNo}
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() =>
                          updateStudentStatus(student.studentId, "PRESENT")
                        }
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                          student.status === "PRESENT"
                            ? "bg-emerald-600 text-white shadow-xs"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                        }`}
                      >
                        Present
                      </button>
                      <button
                        onClick={() =>
                          updateStudentStatus(student.studentId, "ABSENT")
                        }
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                          student.status === "ABSENT"
                            ? "bg-rose-600 text-white shadow-xs"
                            : "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                        }`}
                      >
                        Absent
                      </button>
                      <button
                        onClick={() =>
                          updateStudentStatus(student.studentId, "LATE")
                        }
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                          student.status === "LATE"
                            ? "bg-amber-600 text-white shadow-xs"
                            : "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
                        }`}
                      >
                        Late
                      </button>
                      <button
                        onClick={() =>
                          updateStudentStatus(student.studentId, "LEAVE")
                        }
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                          student.status === "LEAVE"
                            ? "bg-blue-600 text-white shadow-xs"
                            : "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                        }`}
                      >
                        Leave
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
