import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageCircle,
  Radio,
  Send,
  Sparkles,
  Video,
} from "lucide-react";
import { apiRequest } from "../../lib/api";
import type { CourseSummary, DoubtSessionItem } from "../../types";
import { SkeletonBlock } from "../../components/Skeleton";

const TIME_SLOTS = [
  "Today · 6:00 PM IST",
  "Today · 8:00 PM IST",
  "Tomorrow · 11:00 AM IST",
  "Tomorrow · 5:30 PM IST",
  "Weekend · 4:00 PM IST",
];

export const DoubtsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [myDoubts, setMyDoubts] = useState<DoubtSessionItem[]>([]);
  const [community, setCommunity] = useState<DoubtSessionItem[]>([]);
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const [courseId, setCourseId] = useState<string>(searchParams.get("courseId") || "");
  const [topic, setTopic] = useState(searchParams.get("topic") || "");
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<"live_session" | "qa_thread">("live_session");
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [mRes, cRes, coursesRes] = await Promise.all([
        apiRequest<DoubtSessionItem[]>("/api/doubts/my"),
        apiRequest<DoubtSessionItem[]>("/api/doubts/community"),
        apiRequest<{ items: CourseSummary[] }>("/api/courses?page_size=20"),
      ]);
      setMyDoubts(mRes);
      setCommunity(cRes);
      setCourses(coursesRes.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBanner("");
    setSubmitting(true);
    try {
      await apiRequest("/api/doubts", {
        method: "POST",
        body: JSON.stringify({
          course_id: courseId ? Number(courseId) : null,
          topic,
          question,
          mode,
          preferred_slot: mode === "live_session" ? preferredSlot : "Async Q&A",
        }),
      });
      setTopic("");
      setQuestion("");
      setBanner(
        mode === "live_session"
          ? "Live Mentor Doubt Session scheduled! Check your room link below."
          : "Doubt posted to mentors & community!"
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not book doubt session");
    } finally {
      setSubmitting(false);
    }
  };

  const statusBadge = (status: DoubtSessionItem["status"]) => {
    if (status === "live") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
          <Radio className="w-3.5 h-3.5 animate-pulse" /> LIVE NOW
        </span>
      );
    }
    if (status === "resolved") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-400/40">
          <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/40">
        <Clock className="w-3.5 h-3.5" /> Scheduled
      </span>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-teal-400 font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" /> ASTRALENS Mentor Observatory
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
          Live Doubt Sessions & Q&A
        </h1>
        <p className="text-sm text-slate-400">
          Stuck on a weak topic or lesson concept? Book a live mentor room or ask an async question.
        </p>
      </div>

      {/* Book / Ask Doubt Form */}
      <form onSubmit={handleSubmit} className="glass-card aurora-border-glow rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Video className="w-5 h-5 text-violet-400" /> Book a Doubt Session or Ask a Mentor
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("live_session")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                mode === "live_session"
                  ? "bg-violet-600 text-white"
                  : "bg-slate-800/60 text-slate-300"
              }`}
            >
              Live 1:1 / Room
            </button>
            <button
              type="button"
              onClick={() => setMode("qa_thread")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                mode === "qa_thread" ? "bg-teal-600 text-white" : "bg-slate-800/60 text-slate-300"
              }`}
            >
              Async Q&A
            </button>
          </div>
        </div>

        {banner && (
          <div className="p-3 rounded-xl bg-teal-500/15 border border-teal-400/40 text-teal-300 text-xs">
            {banner}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900/50 border border-slate-700/60 text-sm outline-none"
          >
            <option value="">General / All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <input
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic (e.g. Dynamic Programming, Pandas Joins)"
            className="px-3.5 py-2.5 rounded-xl bg-slate-900/50 border border-slate-700/60 text-sm outline-none"
          />

          {mode === "live_session" && (
            <select
              value={preferredSlot}
              onChange={(e) => setPreferredSlot(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900/50 border border-slate-700/60 text-sm outline-none"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          )}
        </div>

        <textarea
          required
          minLength={8}
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Describe where you got stuck or paste the concept you want walked through..."
          className="w-full p-3.5 rounded-2xl bg-slate-900/50 border border-slate-700/60 text-sm outline-none focus:border-teal-400"
        />

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-teal-500 shadow-aurora"
        >
          <Send className="w-4 h-4" />
          {submitting
            ? "Scheduling..."
            : mode === "live_session"
            ? "Schedule Live Doubt Session"
            : "Post Doubt to Mentor"}
        </button>
      </form>

      {/* My Doubt Sessions */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold">My Doubt Sessions</h2>
        {loading ? (
          <SkeletonBlock className="h-44" />
        ) : myDoubts.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
            No doubt sessions booked yet. Ask a question above whenever a concept feels foggy.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myDoubts.map((d) => (
              <div key={d.id} className="glass-card rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300 font-medium">
                      {d.course_title}
                    </span>
                    {statusBadge(d.status)}
                  </div>
                  <h3 className="font-display font-bold text-base">{d.topic}</h3>
                  <p className="text-sm text-slate-300">{d.question}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-700/35">
                  <p className="text-xs text-slate-400">
                    {d.mode === "live_session" ? `Slot: ${d.preferred_slot}` : "Async Mentor Q&A"}
                  </p>
                  {d.mentor_reply && (
                    <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-400/25 text-xs text-slate-200">
                      <strong className="text-teal-300">{d.replied_by_name || "Mentor"}:</strong>{" "}
                      {d.mentor_reply}
                    </div>
                  )}
                  {d.meeting_link && d.status !== "resolved" && (
                    <a
                      href={d.meeting_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 hover:bg-emerald-500/30"
                    >
                      <Video className="w-3.5 h-3.5" /> Join Mentor Room{" "}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Campus Community Resolved Doubts */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-teal-400" /> Community Doubt Observatory
        </h2>
        <div className="space-y-3">
          {community.slice(0, 6).map((item) => (
            <div key={item.id} className="glass-card rounded-2xl p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-teal-300">
                  {item.student_name} · <span className="font-mono text-slate-400">{item.college_id || "ASTRALENS"}</span>
                </span>
                <span className="text-slate-400">{item.course_title} · {item.topic}</span>
              </div>
              <p className="text-sm font-medium">{item.question}</p>
              {item.mentor_reply && (
                <p className="text-xs text-slate-300 bg-slate-900/40 p-2.5 rounded-xl border border-slate-700/40">
                  <strong className="text-amber-300">{item.replied_by_name}:</strong> {item.mentor_reply}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
