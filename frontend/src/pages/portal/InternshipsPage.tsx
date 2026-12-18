import React, { useEffect, useState } from "react";
import { Briefcase, CheckCircle2, FileUp, MapPin, Search, X } from "lucide-react";
import { apiRequest } from "../../lib/api";
import type { ApplicationItem, InternshipItem } from "../../types";
import { SkeletonBlock } from "../../components/Skeleton";

export const InternshipsPage: React.FC = () => {
  const [internships, setInternships] = useState<InternshipItem[]>([]);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [domain, setDomain] = useState("All");
  const [remoteOnly, setRemoteOnly] = useState(false);

  const [selectedJob, setSelectedJob] = useState<InternshipItem | null>(null);
  const [coverNote, setCoverNote] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (domain !== "All") params.set("domain", domain);
    if (remoteOnly) params.set("is_remote", "true");
    try {
      const [jobsRes, appsRes] = await Promise.all([
        apiRequest<{ items: InternshipItem[] }>(`/api/internships?${params.toString()}`),
        apiRequest<ApplicationItem[]>("/api/internships/applications/my"),
      ]);
      setInternships(jobsRes.items || []);
      setApplications(appsRes || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [q, domain, remoteOnly]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob || !resumeFile) {
      setError("Please attach a PDF, DOC, or DOCX resume.");
      return;
    }
    setSubmitting(true);
    setError("");
    const fd = new FormData();
    fd.append("cover_note", coverNote);
    fd.append("resume", resumeFile);

    try {
      await apiRequest(`/api/internships/${selectedJob.id}/apply`, {
        method: "POST",
        body: fd,
      });
      setSelectedJob(null);
      setCoverNote("");
      setResumeFile(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  const statusColor = (status: string) => {
    if (status === "selected") return "bg-teal-500/20 text-teal-300 border-teal-400/40";
    if (status === "shortlisted") return "bg-amber-500/20 text-amber-300 border-amber-400/40";
    if (status === "rejected") return "bg-rose-500/20 text-rose-300 border-rose-400/40";
    return "bg-violet-500/20 text-violet-300 border-violet-400/40";
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Internships & Placements</h1>
        <p className="text-sm text-slate-400">
          Turn verified skills into real-world experience and track every application live.
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-center">
        <div className="flex-1 w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/40 dark:border-slate-700/50">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search role or company..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <select
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="w-full md:w-auto px-3.5 py-2 rounded-xl text-sm bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/40 dark:border-slate-700/50 outline-none"
        >
          <option value="All">All Domains</option>
          <option value="Web Engineering">Web Engineering</option>
          <option value="Data Analytics">Data Analytics</option>
          <option value="Artificial Intelligence">Artificial Intelligence</option>
        </select>
        <label className="inline-flex items-center gap-2 text-sm px-3 py-2 cursor-pointer">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => setRemoteOnly(e.target.checked)}
            className="accent-teal-400"
          />
          Remote Only
        </label>
      </div>

      {/* Open Listings */}
      {loading ? (
        <SkeletonBlock className="h-64" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {internships.map((job) => (
            <div key={job.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-300 font-medium">
                    {job.domain}
                  </span>
                  <span className="text-amber-300 font-semibold">{job.stipend}</span>
                </div>
                <h2 className="font-display text-lg font-bold">{job.title}</h2>
                <p className="text-xs text-slate-400 flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5" /> {job.company}
                  <MapPin className="w-3.5 h-3.5 ml-1" /> {job.location} · {job.duration}
                </p>
                <p className="text-sm text-slate-300">{job.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.skills.map((s) => (
                    <span key={s} className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-700/40 flex items-center justify-between">
                <span className="text-xs text-slate-400">Apply by {job.deadline}</span>
                {job.applied ? (
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize ${statusColor(job.application_status || "applied")}`}>
                    <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                    {job.application_status}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedJob(job);
                      setError("");
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-teal-500"
                  >
                    Apply with Resume
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Application Tracker */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">My Applications Tracker</h2>
        {applications.length === 0 ? (
          <p className="text-sm text-slate-400">No internship applications submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <div
                key={app.id}
                className="p-4 rounded-xl bg-slate-900/35 border border-slate-700/40 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="font-display font-semibold">{app.internship_title}</p>
                  <p className="text-xs text-slate-400">
                    {app.company} · Resume: {app.resume_filename} · Applied{" "}
                    {new Date(app.applied_at).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-3.5 py-1 rounded-full text-xs font-semibold border capitalize ${statusColor(app.status)}`}>
                  {app.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Apply Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-card aurora-border-glow rounded-3xl p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-teal-400 font-semibold">{selectedJob.company}</p>
                <h3 className="font-display text-xl font-bold">{selectedJob.title}</h3>
              </div>
              <button type="button" onClick={() => setSelectedJob(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">Resume (PDF, DOC, DOCX · max 5MB)</label>
                <label className="flex items-center justify-center gap-2 p-4 rounded-2xl border border-dashed border-violet-400/50 bg-violet-500/10 cursor-pointer text-sm">
                  <FileUp className="w-4 h-4 text-teal-400" />
                  <span>{resumeFile ? resumeFile.name : "Choose resume file"}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Why are you a great fit?</label>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Highlight relevant courses, projects, or test scores..."
                  className="w-full p-3 rounded-xl bg-slate-900/50 border border-slate-700/60 text-sm outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-violet-600 to-teal-500"
              >
                {submitting ? "Uploading & Submitting..." : "Submit Application"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
