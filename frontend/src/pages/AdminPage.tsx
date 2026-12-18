import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, ShieldCheck } from "lucide-react";
import { apiRequest, getApiUrl, getToken } from "../lib/api";
import type { ApplicationItem, User } from "../types";
import { AnimatedCounter } from "../components/AnimatedCounter";

interface AdminAnalytics {
  total_users: number;
  total_students: number;
  total_courses: number;
  total_internships: number;
  total_enrollments: number;
  completion_rate: number;
  average_score: number;
  total_certificates: number;
  total_applications: number;
  course_stats: { course: string; enrollments: number; avg_progress: number }[];
}

interface AdminCertRow {
  id: number;
  certificate_code: string;
  student_name: string;
  student_email: string;
  course_title: string;
  final_score: number;
  revoked: boolean;
}

export const AdminPage: React.FC = () => {
  const [tab, setTab] = useState<"approvals" | "analytics" | "users" | "applications" | "internships" | "certificates">("approvals");
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [apps, setApps] = useState<ApplicationItem[]>([]);
  const [certs, setCerts] = useState<AdminCertRow[]>([]);

  // New internship form
  const [jTitle, setJTitle] = useState("");
  const [jCompany, setJCompany] = useState("");
  const [jDomain, setJDomain] = useState("Web Engineering");
  const [jLocation, setJLocation] = useState("Remote");
  const [jDuration, setJDuration] = useState("3 Months");
  const [jStipend, setJStipend] = useState("₹20,000 / month");
  const [jDesc, setJDesc] = useState("");
  const [msg, setMsg] = useState("");

  const loadAll = async () => {
    const [aRes, uRes, appRes, cRes] = await Promise.all([
      apiRequest<AdminAnalytics>("/api/admin/analytics"),
      apiRequest<{ items: User[]; pending_count: number }>("/api/admin/users?page_size=100"),
      apiRequest<ApplicationItem[]>("/api/admin/applications"),
      apiRequest<AdminCertRow[]>("/api/admin/certificates"),
    ]);
    setAnalytics(aRes);
    setUsers(uRes.items || []);
    setPendingCount(uRes.pending_count || 0);
    setApps(appRes || []);
    setCerts(cRes || []);
  };

  const handleApproval = async (userId: number, status: "approved" | "rejected") => {
    await apiRequest(`/api/admin/users/${userId}/approve?approval_status=${status}`, {
      method: "PATCH",
    });
    setMsg(`User #${userId} marked as ${status}.`);
    loadAll();
  };

  const approveAllPending = async () => {
    const res = await apiRequest<{ approved_count: number }>("/api/admin/users/approve-all", {
      method: "POST",
    });
    setMsg(`Approved ${res.approved_count} pending public registration(s)!`);
    loadAll();
  };

  useEffect(() => {
    loadAll().catch(() => {});
  }, []);

  const downloadCsv = async (path: string, filename: string) => {
    const res = await fetch(getApiUrl(path), {
      headers: { Authorization: `Bearer ${getToken() || ""}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const updateAppStatus = async (appId: number, status: string) => {
    await apiRequest(`/api/admin/applications/${appId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, status: status as ApplicationItem["status"] } : a)));
  };

  const toggleUserActive = async (u: User) => {
    await apiRequest(`/api/admin/users/${u.id}?is_active=${!u.is_active}`, { method: "PATCH" });
    setUsers((prev) => prev.map((row) => (row.id === u.id ? { ...row, is_active: !u.is_active } : row)));
  };

  const toggleCertRevoke = async (certId: number) => {
    const res = await apiRequest<{ id: number; revoked: boolean }>(`/api/admin/certificates/${certId}/revoke`, {
      method: "PATCH",
    });
    setCerts((prev) => prev.map((c) => (c.id === certId ? { ...c, revoked: res.revoked } : c)));
  };

  const createInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/api/admin/internships", {
      method: "POST",
      body: JSON.stringify({
        title: jTitle,
        company: jCompany,
        domain: jDomain,
        location: jLocation,
        is_remote: jLocation.toLowerCase().includes("remote"),
        duration: jDuration,
        stipend: jStipend,
        stipend_amount: 20000,
        description: jDesc,
        skills: ["Python", "Communication"],
        requirements: ["Active ASTRALENS learner"],
      }),
    });
    setMsg("Internship published!");
    setJTitle("");
    setJCompany("");
    setJDesc("");
    loadAll();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> ASTRALENS Admin Console
          </p>
          <h1 className="font-display text-3xl font-bold">Platform Operations & Analytics</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadCsv("/api/admin/export/analytics.csv", "astralens-analytics.csv")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold glass-card hover:border-teal-400/50"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" /> Export Analytics CSV
          </button>
          <button
            type="button"
            onClick={() => downloadCsv("/api/admin/export/scores.csv", "astralens-scores.csv")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold glass-card hover:border-violet-400/50"
          >
            <Download className="w-3.5 h-3.5 text-violet-400" /> Export Scores CSV
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(["approvals", "analytics", "users", "applications", "internships", "certificates"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize inline-flex items-center gap-2 ${
              tab === t ? "bg-violet-600 text-white" : "glass-card"
            }`}
          >
            <span>{t}</span>
            {t === "approvals" && pendingCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] bg-amber-400 text-slate-950 font-bold">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-teal-500/15 border border-teal-400/40 text-teal-300 text-sm">
          {msg}
        </div>
      )}

      {tab === "approvals" && (
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold">Public Email & College ID Approvals</h2>
              <p className="text-xs text-slate-400">
                Verify public signups by Name, Email, and College ID before unlocking the portal.
              </p>
            </div>
            {pendingCount > 0 && (
              <button
                type="button"
                onClick={approveAllPending}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-teal-500"
              >
                Approve All Pending ({pendingCount})
              </button>
            )}
          </div>
          <div className="space-y-3">
            {users.filter((u) => u.approval_status === "pending").length === 0 ? (
              <p className="text-sm text-teal-300 py-4">No pending registration requests right now.</p>
            ) : (
              users
                .filter((u) => u.approval_status === "pending")
                .map((u) => (
                  <div
                    key={u.id}
                    className="p-4 rounded-2xl bg-slate-900/45 border border-amber-400/35 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-display font-bold">{u.name}</p>
                      <p className="text-xs text-slate-300">
                        {u.email} · {u.college} ·{" "}
                        <span className="font-mono text-amber-300">{u.college_id}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleApproval(u.id, "approved")}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-400/40 hover:bg-teal-500/30"
                      >
                        Approve Access
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApproval(u.id, "rejected")}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-400/40"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {tab === "analytics" && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Total Enrollments</p>
              <p className="font-display text-3xl font-bold mt-1">
                <AnimatedCounter value={analytics.total_enrollments} />
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Completion Rate</p>
              <p className="font-display text-3xl font-bold text-teal-400 mt-1">
                <AnimatedCounter value={analytics.completion_rate} suffix="%" decimals={1} />
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Average Exam Score</p>
              <p className="font-display text-3xl font-bold text-amber-300 mt-1">
                <AnimatedCounter value={analytics.average_score} suffix="%" decimals={1} />
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Certificates Issued</p>
              <p className="font-display text-3xl font-bold text-violet-400 mt-1">
                <AnimatedCounter value={analytics.total_certificates} />
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Enrollments & Progress by Course</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.course_stats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="course" stroke="#94a3b8" fontSize={11} tickFormatter={(v: string) => v.slice(0, 16) + "..."} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid rgba(139,92,246,0.4)",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar dataKey="enrollments" name="Enrollments" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="avg_progress" name="Avg Progress %" fill="#2DD4BF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="glass-card rounded-2xl p-6 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-700/40 text-xs uppercase text-slate-400">
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-800/40">
                  <td className="py-3 pr-4 font-medium">{u.name}</td>
                  <td className="py-3 pr-4 text-slate-400">{u.email}</td>
                  <td className="py-3 pr-4 capitalize">{u.role}</td>
                  <td className="py-3 pr-4">
                    <span className={u.is_active ? "text-teal-400" : "text-rose-400"}>
                      {u.is_active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => toggleUserActive(u)}
                      className="text-xs px-3 py-1 rounded-lg bg-slate-800 hover:bg-violet-600/40"
                    >
                      {u.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "applications" && (
        <div className="glass-card rounded-2xl p-6 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-700/40 text-xs uppercase text-slate-400">
                <th className="py-3 pr-4">Applicant</th>
                <th className="py-3 pr-4">Internship</th>
                <th className="py-3 pr-4">Resume</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a.id} className="border-b border-slate-800/40">
                  <td className="py-3 pr-4">
                    <p className="font-medium">{a.student_name}</p>
                    <p className="text-xs text-slate-400">{a.student_email}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium">{a.internship_title}</p>
                    <p className="text-xs text-slate-400">{a.company}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-teal-300">{a.resume_filename}</td>
                  <td className="py-3">
                    <select
                      value={a.status}
                      onChange={(e) => updateAppStatus(a.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs capitalize"
                    >
                      <option value="applied">applied</option>
                      <option value="shortlisted">shortlisted</option>
                      <option value="selected">selected</option>
                      <option value="rejected">rejected</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "internships" && (
        <form onSubmit={createInternship} className="glass-card rounded-2xl p-6 max-w-2xl space-y-4">
          <h2 className="font-display text-xl font-bold">Post New Internship</h2>
          <input
            required
            value={jTitle}
            onChange={(e) => setJTitle(e.target.value)}
            placeholder="Role Title"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              value={jCompany}
              onChange={(e) => setJCompany(e.target.value)}
              placeholder="Company"
              className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <input
              value={jDomain}
              onChange={(e) => setJDomain(e.target.value)}
              placeholder="Domain"
              className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <input
              value={jLocation}
              onChange={(e) => setJLocation(e.target.value)}
              placeholder="Location"
              className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <input
              value={jDuration}
              onChange={(e) => setJDuration(e.target.value)}
              placeholder="Duration"
              className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
          </div>
          <input
            value={jStipend}
            onChange={(e) => setJStipend(e.target.value)}
            placeholder="Stipend"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
          />
          <textarea
            required
            rows={3}
            value={jDesc}
            onChange={(e) => setJDesc(e.target.value)}
            placeholder="Role description..."
            className="w-full p-3.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-teal-500"
          >
            Publish Internship
          </button>
        </form>
      )}

      {tab === "certificates" && (
        <div className="glass-card rounded-2xl p-6 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-700/40 text-xs uppercase text-slate-400">
                <th className="py-3 pr-4">Code</th>
                <th className="py-3 pr-4">Student</th>
                <th className="py-3 pr-4">Course</th>
                <th className="py-3 pr-4">Score</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {certs.map((c) => (
                <tr key={c.id} className="border-b border-slate-800/40">
                  <td className="py-3 pr-4 font-mono text-amber-300">{c.certificate_code}</td>
                  <td className="py-3 pr-4">{c.student_name}</td>
                  <td className="py-3 pr-4 text-slate-300">{c.course_title}</td>
                  <td className="py-3 pr-4">{c.final_score}%</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => toggleCertRevoke(c.id)}
                      className={`text-xs px-3 py-1 rounded-lg ${
                        c.revoked ? "bg-rose-500/20 text-rose-300" : "bg-teal-500/20 text-teal-300"
                      }`}
                    >
                      {c.revoked ? "Revoked (Restore)" : "Active (Revoke)"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
