import React, { useEffect, useState } from "react";
import { BookPlus, FileQuestion, Layers, MessageCircle, PlusCircle, Users } from "lucide-react";
import { apiRequest } from "../lib/api";
import type { CourseSummary, DoubtSessionItem, ExamItem } from "../types";

interface StudentScoreRow {
  attempt_id: number;
  student_name: string;
  student_email: string;
  course_title: string;
  exam_title: string;
  score_pct: number;
  passed: boolean;
  submitted_at: string;
}

export const InstructorPage: React.FC = () => {
  const [tab, setTab] = useState<"courses" | "exams" | "doubts" | "scores">("courses");
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [scores, setScores] = useState<StudentScoreRow[]>([]);
  const [doubts, setDoubts] = useState<DoubtSessionItem[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [banner, setBanner] = useState("");

  // Course form
  const [cTitle, setCTitle] = useState("");
  const [cSubtitle, setCSubtitle] = useState("");
  const [cCategory, setCCategory] = useState("Data Engineering");
  const [cLevel, setCLevel] = useState("Intermediate");
  const [cDuration, setCDuration] = useState("4 Weeks");
  const [cConstellation, setCConstellation] = useState("Orion");
  const [cDesc, setCDesc] = useState("");

  // Lesson form
  const [lCourseId, setLCourseId] = useState<number>(1);
  const [lTitle, setLTitle] = useState("");
  const [lOrder, setLOrder] = useState(1);
  const [lDuration, setLDuration] = useState(20);
  const [lSummary, setLSummary] = useState("");
  const [lMarkdown, setLMarkdown] = useState("## Lesson Overview\n\nWrite clear notes here...");

  // Exam form
  const [eCourseId, setECourseId] = useState<number>(1);
  const [eTitle, setETitle] = useState("");
  const [eDesc, setEDesc] = useState("");
  const [eDuration, setEDuration] = useState(15);
  const [eUnlock, setEUnlock] = useState(50);

  // Question form
  const [qExamId, setQExamId] = useState<number>(1);
  const [qPrompt, setQPrompt] = useState("");
  const [qOpts, setQOpts] = useState(["", "", "", ""]);
  const [qCorrect, setQCorrect] = useState(0);
  const [qTopic, setQTopic] = useState("Core Concepts");
  const [qExpl, setQExpl] = useState("");

  const loadAll = async () => {
    const [cRes, eRes, sRes, dRes] = await Promise.all([
      apiRequest<{ items: CourseSummary[] }>("/api/courses?page_size=50"),
      apiRequest<ExamItem[]>("/api/exams").catch(() => []),
      apiRequest<StudentScoreRow[]>("/api/instructor/scores").catch(() => []),
      apiRequest<DoubtSessionItem[]>("/api/doubts/community").catch(() => []),
    ]);
    setCourses(cRes.items || []);
    setExams(eRes || []);
    setScores(sRes || []);
    setDoubts(dRes || []);
    if (cRes.items?.[0]) {
      setLCourseId(cRes.items[0].id);
      setECourseId(cRes.items[0].id);
    }
    if (eRes?.[0]) setQExamId(eRes[0].id);
  };

  const replyDoubt = async (doubtId: number, status: "live" | "resolved") => {
    const text = replyDrafts[doubtId] || "Live room is open now — join whenever ready!";
    await apiRequest(`/api/doubts/${doubtId}/reply`, {
      method: "PATCH",
      body: JSON.stringify({ mentor_reply: text, status }),
    });
    setBanner(`Doubt #${doubtId} updated to ${status}.`);
    loadAll();
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/api/courses", {
      method: "POST",
      body: JSON.stringify({
        title: cTitle,
        subtitle: cSubtitle,
        category: cCategory,
        level: cLevel,
        duration: cDuration,
        constellation_name: cConstellation,
        description: cDesc,
      }),
    });
    setBanner("New course constellation created!");
    setCTitle("");
    setCSubtitle("");
    setCDesc("");
    loadAll();
  };

  const addLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest(`/api/courses/${lCourseId}/lessons`, {
      method: "POST",
      body: JSON.stringify({
        title: lTitle,
        order_index: lOrder,
        duration_minutes: lDuration,
        summary: lSummary,
        content_markdown: lMarkdown,
        star_x: 18 + ((lOrder * 17) % 68),
        star_y: 24 + ((lOrder * 23) % 52),
      }),
    });
    setBanner("Lesson star added to course!");
    setLTitle("");
    setLSummary("");
    loadAll();
  };

  const createExam = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/api/exams", {
      method: "POST",
      body: JSON.stringify({
        course_id: eCourseId,
        title: eTitle,
        description: eDesc,
        duration_minutes: eDuration,
        unlock_percentage: eUnlock,
        passing_score: 60,
      }),
    });
    setBanner("Assessment created!");
    setETitle("");
    setEDesc("");
    loadAll();
  };

  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest(`/api/exams/${qExamId}/questions`, {
      method: "POST",
      body: JSON.stringify({
        prompt: qPrompt,
        options: qOpts,
        correct_index: qCorrect,
        topic: qTopic,
        explanation: qExpl,
      }),
    });
    setBanner("MCQ question added!");
    setQPrompt("");
    setQOpts(["", "", "", ""]);
    setQExpl("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-teal-400 font-semibold">
            Instructor Studio
          </p>
          <h1 className="font-display text-3xl font-bold">Craft Courses, Exams & Review Scores</h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("courses")}
            className={`px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 ${
              tab === "courses" ? "bg-violet-600 text-white" : "glass-card"
            }`}
          >
            <Layers className="w-4 h-4" /> Courses & Lessons
          </button>
          <button
            type="button"
            onClick={() => setTab("exams")}
            className={`px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 ${
              tab === "exams" ? "bg-violet-600 text-white" : "glass-card"
            }`}
          >
            <FileQuestion className="w-4 h-4" /> Exam Builder
          </button>
          <button
            type="button"
            onClick={() => setTab("doubts")}
            className={`px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 ${
              tab === "doubts" ? "bg-violet-600 text-white" : "glass-card"
            }`}
          >
            <MessageCircle className="w-4 h-4" /> Doubt Room
          </button>
          <button
            type="button"
            onClick={() => setTab("scores")}
            className={`px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 ${
              tab === "scores" ? "bg-violet-600 text-white" : "glass-card"
            }`}
          >
            <Users className="w-4 h-4" /> Student Scores
          </button>
        </div>
      </div>

      {banner && (
        <div className="p-3.5 rounded-xl bg-teal-500/15 border border-teal-400/40 text-teal-300 text-sm">
          {banner}
        </div>
      )}

      {tab === "courses" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={createCourse} className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <BookPlus className="w-5 h-5 text-violet-400" /> Create New Course
            </h2>
            <input
              required
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              placeholder="Course Title"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <input
              required
              value={cSubtitle}
              onChange={(e) => setCSubtitle(e.target.value)}
              placeholder="Short Subtitle"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={cCategory}
                onChange={(e) => setCCategory(e.target.value)}
                placeholder="Category"
                className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
              />
              <select
                value={cLevel}
                onChange={(e) => setCLevel(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
              <input
                value={cDuration}
                onChange={(e) => setCDuration(e.target.value)}
                placeholder="Duration (e.g. 4 Weeks)"
                className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
              />
              <input
                value={cConstellation}
                onChange={(e) => setCConstellation(e.target.value)}
                placeholder="Constellation Name"
                className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
              />
            </div>
            <textarea
              required
              rows={3}
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              placeholder="Full course description..."
              className="w-full p-3.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-teal-500"
            >
              Publish Course
            </button>
          </form>

          <form onSubmit={addLesson} className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-teal-400" /> Add Lesson to Course
            </h2>
            <select
              value={lCourseId}
              onChange={(e) => setLCourseId(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <input
              required
              value={lTitle}
              onChange={(e) => setLTitle(e.target.value)}
              placeholder="Lesson Title"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={1}
                value={lOrder}
                onChange={(e) => setLOrder(Number(e.target.value))}
                placeholder="Order #"
                className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
              />
              <input
                type="number"
                min={1}
                value={lDuration}
                onChange={(e) => setLDuration(Number(e.target.value))}
                placeholder="Minutes"
                className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
              />
            </div>
            <input
              value={lSummary}
              onChange={(e) => setLSummary(e.target.value)}
              placeholder="One-line summary"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <textarea
              required
              rows={4}
              value={lMarkdown}
              onChange={(e) => setLMarkdown(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm font-mono outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-teal-500 to-violet-600"
            >
              Add Lesson Star
            </button>
          </form>
        </div>
      )}

      {tab === "exams" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={createExam} className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold">Create Timed Exam</h2>
            <select
              value={eCourseId}
              onChange={(e) => setECourseId(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <input
              required
              value={eTitle}
              onChange={(e) => setETitle(e.target.value)}
              placeholder="Exam Title"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <input
              value={eDesc}
              onChange={(e) => setEDesc(e.target.value)}
              placeholder="Description"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400">Duration (mins)</label>
                <input
                  type="number"
                  min={1}
                  value={eDuration}
                  onChange={(e) => setEDuration(Number(e.target.value))}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Unlock at Course %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={eUnlock}
                  onChange={(e) => setEUnlock(Number(e.target.value))}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-teal-500"
            >
              Create Assessment
            </button>
          </form>

          <form onSubmit={addQuestion} className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold">Add MCQ Question</h2>
            <select
              value={qExamId}
              onChange={(e) => setQExamId(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </select>
            <input
              required
              value={qPrompt}
              onChange={(e) => setQPrompt(e.target.value)}
              placeholder="Question prompt..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {qOpts.map((opt, idx) => (
                <input
                  key={idx}
                  required
                  value={opt}
                  onChange={(e) => {
                    const next = [...qOpts];
                    next[idx] = e.target.value;
                    setQOpts(next);
                  }}
                  placeholder={`Option ${idx + 1}`}
                  className="px-3 py-2 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={qCorrect}
                onChange={(e) => setQCorrect(Number(e.target.value))}
                className="px-3 py-2 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
              >
                <option value={0}>Correct: Option 1</option>
                <option value={1}>Correct: Option 2</option>
                <option value={2}>Correct: Option 3</option>
                <option value={3}>Correct: Option 4</option>
              </select>
              <input
                value={qTopic}
                onChange={(e) => setQTopic(e.target.value)}
                placeholder="Topic tag"
                className="px-3 py-2 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
              />
            </div>
            <input
              value={qExpl}
              onChange={(e) => setQExpl(e.target.value)}
              placeholder="Answer explanation..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-teal-500 to-violet-600"
            >
              Save Question
            </button>
          </form>
        </div>
      )}

      {tab === "doubts" && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold">Student Doubt Sessions & Q&A</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {doubts.map((d) => (
              <div key={d.id} className="glass-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-teal-300">
                    {d.student_name} ({d.college_id || "ASTRALENS"})
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 capitalize">
                    {d.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {d.course_title} · {d.topic} · {d.preferred_slot}
                </p>
                <p className="text-sm">{d.question}</p>
                <textarea
                  rows={2}
                  value={replyDrafts[d.id] ?? d.mentor_reply}
                  onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [d.id]: e.target.value }))}
                  placeholder="Write mentor explanation or live session note..."
                  className="w-full p-2.5 rounded-xl bg-slate-900/50 border border-slate-700/60 text-xs outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => replyDoubt(d.id, "live")}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600/30 border border-emerald-400/40 text-emerald-200"
                  >
                    Open Live Room
                  </button>
                  <button
                    type="button"
                    onClick={() => replyDoubt(d.id, "resolved")}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-violet-600 text-white"
                  >
                    Post Answer & Resolve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "scores" && (
        <div className="glass-card rounded-2xl p-6 overflow-x-auto">
          <h2 className="font-display text-xl font-bold mb-4">Student Assessment Scores</h2>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-700/40 text-xs uppercase text-slate-400">
                <th className="py-3 pr-4">Student</th>
                <th className="py-3 pr-4">Course</th>
                <th className="py-3 pr-4">Exam</th>
                <th className="py-3 pr-4">Score</th>
                <th className="py-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((s) => (
                <tr key={s.attempt_id} className="border-b border-slate-800/40">
                  <td className="py-3 pr-4">
                    <p className="font-medium">{s.student_name}</p>
                    <p className="text-xs text-slate-400">{s.student_email}</p>
                  </td>
                  <td className="py-3 pr-4 text-slate-300">{s.course_title}</td>
                  <td className="py-3 pr-4">{s.exam_title}</td>
                  <td className="py-3 pr-4 font-bold text-teal-400">{s.score_pct}%</td>
                  <td className="py-3 text-xs text-slate-400">
                    {new Date(s.submitted_at).toLocaleDateString()}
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
