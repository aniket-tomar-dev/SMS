import React, { useState, useEffect } from "react";
import { Bell, Calendar, Plus, Pin, Clock, X, CheckCircle } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

type NoticeTarget = "ALL" | "TEACHERS" | "STUDENTS" | "PARENTS";

export const NoticesPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [notices, setNotices] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // New notice modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newNotice, setNewNotice] = useState({
    title: "",
    content: "",
    target: "ALL" as NoticeTarget,
    isPinned: false,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [noticesRes, eventsRes] = await Promise.all([
        api.get("/notices"),
        api.get("/notices/calendar"),
      ]);
      setNotices(noticesRes || []);
      setEvents(eventsRes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/notices", newNotice);
      setShowAddModal(false);
      setNewNotice({ title: "", content: "", target: "ALL", isPinned: false });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900">
            Announcements & School Calendar
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Official institutional circulars, parent notices, semester recesses,
            and academic milestones.
          </p>
        </div>

        {hasPermission("notice.create") && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-md shadow-brand-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Notice</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notices Board (2 columns) */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-bold text-stone-900 text-sm flex items-center gap-2">
            <Bell className="w-4 h-4 text-brand-500" />
            <span>Active Circulars & Bulletins</span>
          </h2>

          <div className="space-y-3">
            {notices.map((n) => (
              <div
                key={n.id}
                className="card-warm p-5 relative overflow-hidden"
              >
                {n.is_pinned && (
                  <div className="absolute top-0 right-0 bg-brand-500 text-white text-[9px] font-black uppercase px-3 py-0.5 rounded-bl-lg shadow-xs flex items-center gap-1">
                    <Pin className="w-2.5 h-2.5" /> Pinned
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-700 px-2 py-0.5 rounded">
                    Audience: {n.target}
                  </span>
                  <span className="text-[11px] text-stone-400">
                    {n.created_at}
                  </span>
                </div>

                <h3 className="font-bold text-stone-900 text-sm mt-2">
                  {n.title}
                </h3>
                <p className="text-xs text-stone-600 mt-2 leading-relaxed whitespace-pre-line bg-[#FAF6F0] p-3 rounded-xl border border-[#EFE7DA]">
                  {n.content}
                </p>

                <div className="mt-3 text-[11px] text-stone-400">
                  Published by:{" "}
                  <span className="font-medium text-stone-600">
                    {n.published_by_name || "Administration Office"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Calendar Events (1 column) */}
        <div className="space-y-4">
          <h2 className="font-bold text-stone-900 text-sm flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-500" />
            <span>Upcoming Academic Milestones</span>
          </h2>

          <div className="card-warm p-5 space-y-4">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#EFE7DA] space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-stone-900 text-xs">
                    {ev.title}
                  </span>
                  <span className="text-[9px] font-extrabold uppercase bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                    {ev.category}
                  </span>
                </div>
                <div className="text-[11px] text-stone-500">
                  {ev.description}
                </div>
                <div className="text-[10px] font-mono text-brand-600 pt-1">
                  {ev.start_date}{" "}
                  {ev.end_date && ev.end_date !== ev.start_date
                    ? `to ${ev.end_date}`
                    : ""}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Publish Notice Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#EAE0D2]">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE7DA]">
              <h2 className="text-lg font-bold text-stone-900">
                Publish Institutional Notice
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleCreateNotice}
              className="mt-4 space-y-4 text-xs"
            >
              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Notice Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Annual STEM Science Fair 2026"
                  value={newNotice.title}
                  onChange={(e) =>
                    setNewNotice({ ...newNotice, title: e.target.value })
                  }
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Target Audience *
                </label>
                <select
                  value={newNotice.target}
                  onChange={(e) =>
                    setNewNotice({
                      ...newNotice,
                      target: e.target.value as NoticeTarget,
                    })
                  }
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                >
                  <option value="ALL">All Campus (Everyone)</option>
                  <option value="TEACHERS">Teachers Only</option>
                  <option value="STUDENTS">Students Only</option>
                  <option value="PARENTS">Parents Only</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Notice Content *
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="Full circular announcement details..."
                  value={newNotice.content}
                  onChange={(e) =>
                    setNewNotice({ ...newNotice, content: e.target.value })
                  }
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-brand-500"
                ></textarea>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="pinCheck"
                  checked={newNotice.isPinned}
                  onChange={(e) =>
                    setNewNotice({ ...newNotice, isPinned: e.target.checked })
                  }
                  className="rounded text-brand-500 focus:ring-brand-500"
                />
                <label
                  htmlFor="pinCheck"
                  className="font-semibold text-stone-700 select-none"
                >
                  Pin to top of notice board
                </label>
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
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
