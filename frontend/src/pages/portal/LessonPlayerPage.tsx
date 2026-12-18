import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  MessageCircle,
  Save,
  Sparkles,
  Star,
  XCircle,
} from "lucide-react";
import { apiRequest } from "../../lib/api";
import type { CheckpointResult, CourseDetail, Lesson } from "../../types";
import { ConstellationProgress } from "../../components/ConstellationProgress";
import { MarkdownContent } from "../../components/MarkdownContent";
import { StarConfetti } from "../../components/StarConfetti";
import { SkeletonBlock } from "../../components/Skeleton";

export const LessonPlayerPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [cpChoices, setCpChoices] = useState<Record<string, number>>({});
  const [checkingCp, setCheckingCp] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [togglingComplete, setTogglingComplete] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const syncChoicesFromLesson = (lesson: Lesson) => {
    const pre: Record<string, number> = {};
    Object.entries(lesson.checkpoint_results || {}).forEach(([id, res]) => {
      pre[id] = res.selected;
    });
    setCpChoices(pre);
  };

  const loadCourse = async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const data = await apiRequest<CourseDetail>(`/api/courses/${slug}`);
      setCourse(data);
      if (data.lessons.length > 0) {
        const firstIncomplete = data.lessons.find((l) => !l.completed) || data.lessons[0];
        setActiveLessonId(firstIncomplete.id);
        setNotes(firstIncomplete.notes || "");
        syncChoicesFromLesson(firstIncomplete);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourse();
  }, [slug]);

  const activeLesson: Lesson | undefined = course?.lessons.find((l) => l.id === activeLessonId);

  const selectLesson = (lesson: Lesson) => {
    setActiveLessonId(lesson.id);
    setNotes(lesson.notes || "");
    syncChoicesFromLesson(lesson);
    setStatusMsg("");
  };

  const handleToggleComplete = async () => {
    if (!activeLesson || !course) return;
    setTogglingComplete(true);
    const nextCompleted = !activeLesson.completed;
    try {
      const res = await apiRequest<{
        lesson_id: number;
        completed: boolean;
        course_progress_pct: number;
        course_completed: boolean;
      }>(`/api/lessons/${activeLesson.id}/progress`, {
        method: "PATCH",
        body: JSON.stringify({ completed: nextCompleted, notes }),
      });

      setCourse((prev) =>
        prev
          ? {
              ...prev,
              progress_pct: res.course_progress_pct,
              lessons: prev.lessons.map((l) =>
                l.id === activeLesson.id ? { ...l, completed: res.completed, notes } : l
              ),
            }
          : null
      );

      if (res.course_completed && nextCompleted) {
        setCelebrate(true);
        setStatusMsg("Constellation complete! Your certificate is unlocked.");
        setTimeout(() => setCelebrate(false), 3800);
      } else if (nextCompleted) {
        setStatusMsg("Star lit! Your sky is getting brighter.");
      }
    } finally {
      setTogglingComplete(false);
    }
  };

  const handleCheckUnderstanding = async () => {
    if (!activeLesson || Object.keys(cpChoices).length === 0) return;
    setCheckingCp(true);
    try {
      const res = await apiRequest<{
        checkpoint_results: Record<string, CheckpointResult>;
        lesson_weak_topics: string[];
        course_progress_pct: number;
      }>(`/api/lessons/${activeLesson.id}/progress`, {
        method: "PATCH",
        body: JSON.stringify({ checkpoint_answers: cpChoices }),
      });
      setCourse((prev) =>
        prev
          ? {
              ...prev,
              progress_pct: res.course_progress_pct,
              lessons: prev.lessons.map((l) =>
                l.id === activeLesson.id
                  ? { ...l, checkpoint_results: res.checkpoint_results }
                  : l
              ),
            }
          : null
      );
      if (res.lesson_weak_topics.length > 0) {
        setStatusMsg(
          `Weak spot detected in: ${res.lesson_weak_topics.join(", ")}. Review the theory above or ask a mentor!`
        );
      } else {
        setStatusMsg("All concept checkpoints mastered in this lesson!");
      }
    } finally {
      setCheckingCp(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!activeLesson) return;
    setSavingNotes(true);
    try {
      await apiRequest(`/api/lessons/${activeLesson.id}/progress`, {
        method: "PATCH",
        body: JSON.stringify({ notes }),
      });
      setCourse((prev) =>
        prev
          ? {
              ...prev,
              lessons: prev.lessons.map((l) => (l.id === activeLesson.id ? { ...l, notes } : l)),
            }
          : null
      );
      setStatusMsg("Notes saved cleanly.");
    } finally {
      setSavingNotes(false);
    }
  };

  if (loading) return <SkeletonBlock className="h-96" />;
  if (!course) return <div className="glass-card rounded-2xl p-8">Course not found.</div>;

  const stars = course.lessons.map((l) => ({
    id: l.id,
    title: l.title,
    order_index: l.order_index,
    x: l.star_x,
    y: l.star_y,
    completed: l.completed,
  }));

  const cpResults = activeLesson?.checkpoint_results || {};
  const lessonWeakTopics = Array.from(
    new Set(
      Object.values(cpResults)
        .filter((r) => !r.is_correct)
        .map((r) => r.topic)
    )
  );

  return (
    <div className="space-y-6 relative">
      <StarConfetti active={celebrate} />

      {focusMode && (
        <div
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-30 transition-opacity"
          onClick={() => setFocusMode(false)}
        />
      )}

      {/* Header + Constellation */}
      <div className={`glass-card rounded-2xl p-5 space-y-4 ${focusMode ? "opacity-30 pointer-events-none" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-teal-400 font-semibold">
              {course.category} · {course.constellation_name} Constellation
            </p>
            <h1 className="font-display text-2xl font-bold">{course.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-lg text-amber-300">{course.progress_pct}%</span>
            <Link
              to="/portal/exams"
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-violet-500/20 border border-violet-400/35"
            >
              Course Exams
            </Link>
          </div>
        </div>
        <ConstellationProgress
          stars={stars}
          constellationName={course.constellation_name}
          progressPct={course.progress_pct}
          height={110}
          onStarClick={(star) => {
            const match = course.lessons.find((l) => l.id === star.id);
            if (match) selectLesson(match);
          }}
        />
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={`lg:col-span-4 space-y-2 ${focusMode ? "opacity-20 pointer-events-none" : ""}`}>
          {course.lessons.map((lesson) => {
            const isActive = lesson.id === activeLesson?.id;
            const hasWeak = Object.values(lesson.checkpoint_results || {}).some((r) => !r.is_correct);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => selectLesson(lesson)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                  isActive
                    ? "glass-card aurora-border-glow border-violet-400/50"
                    : "glass-card border-transparent hover:border-slate-600/40"
                }`}
              >
                <span
                  className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                    lesson.completed ? "bg-teal-500/20 text-teal-300" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {lesson.completed ? <CheckCircle2 className="w-4 h-4" /> : <Star className="w-3.5 h-3.5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-sm truncate">
                    {lesson.order_index}. {lesson.title}
                  </p>
                  <div className="flex items-center justify-between text-xs text-slate-400 mt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {lesson.duration_minutes}m
                    </span>
                    {hasWeak && (
                      <span className="text-[10px] text-rose-300 font-semibold">Weak Spot</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Lesson Card */}
        <div className={`lg:col-span-8 space-y-5 ${focusMode ? "relative z-40" : ""}`}>
          {activeLesson && (
            <div className="glass-card aurora-border-glow rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-700/30">
                <div>
                  <span className="text-xs uppercase tracking-widest text-violet-400 font-semibold">
                    Star {activeLesson.order_index} of {course.lessons.length}
                  </span>
                  <h2 className="font-display text-2xl font-bold mt-0.5">{activeLesson.title}</h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/portal/doubts?topic=${encodeURIComponent(activeLesson.title)}&courseId=${course.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-teal-400/40 text-teal-300 bg-teal-500/10 hover:bg-teal-500/20"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Ask Doubt
                  </Link>
                  <button
                    type="button"
                    onClick={() => setFocusMode((f) => !f)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      focusMode
                        ? "bg-amber-400/20 border-amber-400/50 text-amber-300"
                        : "border-slate-600/40 hover:border-violet-400/50"
                    }`}
                  >
                    {focusMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {focusMode ? "Exit Focus Mode" : "Focus Mode"}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleComplete}
                    disabled={togglingComplete}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                      activeLesson.completed
                        ? "bg-teal-500/20 text-teal-300 border border-teal-400/40"
                        : "bg-gradient-to-r from-violet-600 to-teal-500 text-white shadow-aurora"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {activeLesson.completed ? "Completed" : "Mark Complete"}
                  </button>
                </div>
              </div>

              {statusMsg && (
                <div className="p-3 rounded-xl bg-teal-500/15 border border-teal-400/35 text-teal-200 text-xs font-medium flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" /> {statusMsg}
                </div>
              )}

              {/* Rich Theory Section */}
              <MarkdownContent content={activeLesson.content_markdown} />

              {/* Mid-Lesson Interactive Checkpoint Questions + Weakness Detector */}
              {activeLesson.checkpoints && activeLesson.checkpoints.length > 0 && (
                <div className="pt-6 border-t border-slate-700/35 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-bold flex items-center gap-2 text-amber-300">
                        <HelpCircle className="w-5 h-5" /> Mid-Lesson Concept Check (Find Where You Are Weak)
                      </h3>
                      <p className="text-xs text-slate-400">
                        Answer these inline questions right after reading the theory to spot gaps early.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCheckUnderstanding}
                      disabled={checkingCp || Object.keys(cpChoices).length === 0}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-teal-500 disabled:opacity-50"
                    >
                      {checkingCp ? "Checking..." : "Check My Understanding"}
                    </button>
                  </div>

                  {lessonWeakTopics.length > 0 && (
                    <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <div className="text-xs">
                          <p className="font-semibold text-rose-300">
                            Weak Topic Alert: {lessonWeakTopics.join(", ")}
                          </p>
                          <p className="text-slate-300 mt-0.5">
                            Re-read the theory above or book a live doubt session on this concept.
                          </p>
                        </div>
                      </div>
                      <Link
                        to={`/portal/doubts?topic=${encodeURIComponent(lessonWeakTopics[0])}&courseId=${course.id}`}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/20 border border-rose-400/40 text-rose-200"
                      >
                        Clear Doubt Live
                      </Link>
                    </div>
                  )}

                  <div className="space-y-4">
                    {activeLesson.checkpoints.map((cp, idx) => {
                      const graded = cpResults[cp.id];
                      const chosen = cpChoices[cp.id];
                      return (
                        <div
                          key={cp.id}
                          className="rounded-2xl p-4 bg-slate-900/40 border border-slate-700/40 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold">
                              Q{idx + 1}. {cp.prompt}{" "}
                              <span className="text-[11px] font-normal text-violet-300">
                                ({cp.topic})
                              </span>
                            </p>
                            {graded &&
                              (graded.is_correct ? (
                                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                              ) : (
                                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                              ))}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {cp.options.map((opt, optIdx) => {
                              const isPicked = chosen === optIdx;
                              const isRight = graded && optIdx === graded.correct_index;
                              const isWrongPicked = graded && isPicked && !graded.is_correct;
                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() =>
                                    setCpChoices((prev) => ({ ...prev, [cp.id]: optIdx }))
                                  }
                                  className={`text-left px-3 py-2 rounded-xl text-xs border transition-colors ${
                                    isRight
                                      ? "bg-teal-500/20 border-teal-400 text-teal-200"
                                      : isWrongPicked
                                      ? "bg-rose-500/20 border-rose-400 text-rose-200"
                                      : isPicked
                                      ? "bg-violet-500/25 border-violet-400 text-white"
                                      : "border-slate-700/60 text-slate-300 hover:border-teal-400/40"
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {graded && (
                            <p className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                              <strong className="text-amber-300">Explanation:</strong>{" "}
                              {graded.explanation || cp.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Personal Lesson Notes */}
              <div className="pt-6 border-t border-slate-700/30 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-display font-semibold flex items-center gap-2">
                    <FileText className="w-4 h-4 text-teal-400" /> Your Study Notes
                  </label>
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-violet-500/20 border border-violet-400/35 hover:bg-violet-500/30"
                  >
                    <Save className="w-3.5 h-3.5" /> {savingNotes ? "Saving..." : "Save Notes"}
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Capture key takeaways, edge cases, or questions while studying..."
                  className="w-full p-3.5 rounded-2xl bg-slate-100/80 dark:bg-midnight-950/70 border border-slate-300/50 dark:border-slate-700/60 text-sm outline-none focus:border-teal-400"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
