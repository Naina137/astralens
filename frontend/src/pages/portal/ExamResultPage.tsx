import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { apiRequest } from "../../lib/api";
import type { AttemptResult } from "../../types";
import { ProgressRing } from "../../components/ProgressRing";
import { StarConfetti } from "../../components/StarConfetti";
import { SkeletonBlock } from "../../components/Skeleton";

export const ExamResultPage: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!attemptId) return;
    apiRequest<AttemptResult>(`/api/exams/attempts/${attemptId}`)
      .then(setResult)
      .catch(() => setResult(null))
      .finally(() => setLoading(false));
  }, [attemptId]);

  if (loading) return <SkeletonBlock className="h-96" />;
  if (!result) return <div className="glass-card rounded-2xl p-8">Attempt not found.</div>;

  const weakAreas = result.topic_breakdown.filter((t) => t.status !== "Mastered");
  const mins = Math.floor(result.time_taken_seconds / 60);
  const secs = result.time_taken_seconds % 60;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <StarConfetti active={result.passed} />

      {/* Score + Instant Rank Hero */}
      <div className="glass-card aurora-border-glow rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-teal-400 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            {result.passed ? "Assessment Passed" : "Growth Diagnostic Ready"}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{result.exam_title}</h1>
          <p className="text-sm text-slate-400">
            {result.course_title} · {result.correct_count}/{result.total_questions} correct ·
            Completed in {mins}m {secs}s
          </p>

          {/* Rank & Percentile Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div className="rounded-2xl p-3.5 bg-amber-500/15 border border-amber-400/40">
              <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5" /> Your Rank
              </p>
              <p className="font-display text-2xl font-bold text-amber-200 mt-0.5">
                #{result.rank}{" "}
                <span className="text-xs font-normal text-amber-300/80">
                  of {result.total_participants}
                </span>
              </p>
            </div>
            <div className="rounded-2xl p-3.5 bg-teal-500/15 border border-teal-400/40">
              <p className="text-[11px] uppercase tracking-wider text-teal-300 font-semibold">
                Percentile
              </p>
              <p className="font-display text-2xl font-bold text-teal-200 mt-0.5">
                {result.percentile}%
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-2xl p-3.5 bg-violet-500/15 border border-violet-400/40">
              <p className="text-[11px] uppercase tracking-wider text-violet-300 font-semibold">
                Passing Target
              </p>
              <p className="font-display text-2xl font-bold text-violet-200 mt-0.5">
                {result.passing_score}%
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/portal/exams"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-violet-600 text-white"
            >
              All Examinations
            </Link>
            <Link
              to="/portal/marks"
              className="px-4 py-2 rounded-xl text-xs font-semibold glass-card hover:border-teal-400/50"
            >
              Marks & Trends
            </Link>
            <Link
              to="/portal/doubts"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-400/40"
            >
              Book Doubt Session
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <ProgressRing
            value={result.score_pct}
            size={164}
            strokeWidth={13}
            color={result.passed ? "gold" : "aurora"}
            label={`${result.score_pct}%`}
            sublabel={result.passed ? `Rank #${result.rank}` : "Needs Focus"}
          />
        </div>
      </div>

      {/* WHERE YOU ARE WEAK & DIAGNOSTIC ACTION PLAN */}
      <div className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" /> Topic Diagnostic: Where You Shine & Where You Are Weak
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {weakAreas.length > 0
                ? `${weakAreas.length} topic(s) need attention — review the linked lesson or ask a mentor live.`
                : "Every assessed topic is mastered above 80%!"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {result.topic_breakdown.map((t) => {
            const isWeak = t.status === "Weak Area";
            const isPolish = t.status === "Needs Polish";
            return (
              <div
                key={t.topic}
                className={`rounded-2xl p-4 border space-y-3 ${
                  isWeak
                    ? "bg-rose-500/10 border-rose-500/40"
                    : isPolish
                    ? "bg-amber-500/10 border-amber-400/40"
                    : "bg-teal-500/10 border-teal-400/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-sm">{t.topic}</h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      isWeak
                        ? "bg-rose-500/20 text-rose-300"
                        : isPolish
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-teal-500/20 text-teal-300"
                    }`}
                  >
                    {t.status} · {t.accuracy}% ({t.correct}/{t.total})
                  </span>
                </div>

                <div className="h-2 rounded-full bg-slate-900/60 overflow-hidden">
                  <div
                    className={`h-full ${
                      isWeak ? "bg-rose-400" : isPolish ? "bg-amber-400" : "bg-teal-400"
                    }`}
                    style={{ width: `${t.accuracy}%` }}
                  />
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{t.advice}</p>

                {t.status !== "Mastered" && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {result.course_slug && (
                      <Link
                        to={`/portal/lessons/${result.course_slug}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-semibold bg-violet-500/20 border border-violet-400/40 text-violet-200 hover:bg-violet-500/30"
                      >
                        <BookOpen className="w-3 h-3" /> Review{" "}
                        {t.recommended_lesson_title || "Lesson"}
                      </Link>
                    )}
                    <Link
                      to={`/portal/doubts?topic=${encodeURIComponent(t.topic)}&courseId=${result.course_id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-semibold bg-teal-500/20 border border-teal-400/40 text-teal-200 hover:bg-teal-500/30"
                    >
                      <MessageCircle className="w-3 h-3" /> Ask Doubt on {t.topic}
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* LIVE LEADERBOARD */}
      <div className="glass-card rounded-3xl p-6 space-y-4 overflow-x-auto">
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-300" /> Exam Rank Leaderboard
        </h2>
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-slate-700/40 text-xs uppercase text-slate-400">
              <th className="py-3 pr-4">Rank</th>
              <th className="py-3 pr-4">Learner</th>
              <th className="py-3 pr-4">College ID</th>
              <th className="py-3 pr-4">Best Score</th>
              <th className="py-3">Time</th>
            </tr>
          </thead>
          <tbody>
            {result.leaderboard.map((row) => (
              <tr
                key={`${row.rank}-${row.college_id}`}
                className={`border-b border-slate-800/40 ${
                  row.is_current_user ? "bg-violet-500/15 font-semibold" : ""
                }`}
              >
                <td className="py-3 pr-4 font-display font-bold text-amber-300">#{row.rank}</td>
                <td className="py-3 pr-4">
                  {row.student_name}{" "}
                  {row.is_current_user && (
                    <span className="ml-1.5 text-[10px] px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300">
                      YOU
                    </span>
                  )}
                </td>
                <td className="py-3 pr-4 font-mono text-xs text-slate-400">{row.college_id}</td>
                <td className="py-3 pr-4 text-teal-300 font-bold">{row.score_pct}%</td>
                <td className="py-3 text-xs text-slate-400">
                  {Math.floor(row.time_taken_seconds / 60)}m {row.time_taken_seconds % 60}s
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Answer Review with Explanations */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold">Question-by-Question Review</h2>
        {result.questions.map((q, idx) => (
          <div key={q.id} className="glass-card rounded-2xl p-6 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-violet-300 font-semibold">
                  {q.topic}
                </span>
                <h3 className="font-display font-semibold mt-0.5">
                  {idx + 1}. {q.prompt}
                </h3>
              </div>
              {q.is_correct ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-400 shrink-0">
                  <CheckCircle2 className="w-4 h-4" /> Correct
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 shrink-0">
                  <XCircle className="w-4 h-4" /> Incorrect
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              {q.options.map((opt, optIdx) => {
                const isRight = optIdx === q.correct_index;
                const isPicked = optIdx === q.selected_index;
                return (
                  <div
                    key={optIdx}
                    className={`px-3.5 py-2 rounded-xl border ${
                      isRight
                        ? "bg-teal-500/15 border-teal-400/50 text-teal-200"
                        : isPicked
                        ? "bg-rose-500/15 border-rose-400/50 text-rose-200"
                        : "border-slate-700/40 text-slate-400"
                    }`}
                  >
                    {opt}
                  </div>
                );
              })}
            </div>

            {q.explanation && (
              <p className="text-xs text-slate-300 bg-slate-900/40 p-3 rounded-xl border border-slate-700/40">
                <strong className="text-amber-300">Explanation:</strong> {q.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
