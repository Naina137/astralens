import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, FileCheck2, Lock, Sparkles } from "lucide-react";
import { apiRequest } from "../../lib/api";
import type { ExamItem } from "../../types";
import { SkeletonBlock } from "../../components/Skeleton";

export const ExamsPage: React.FC = () => {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<ExamItem[]>("/api/exams")
      .then(setExams)
      .catch(() => setExams([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Examinations</h1>
        <p className="text-sm text-slate-400">
          Timed MCQ assessments unlock as you complete course lessons. Retake anytime to sharpen
          your score.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <SkeletonBlock className="h-48" />
          <SkeletonBlock className="h-48" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {exams.map((ex) => (
            <div key={ex.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 font-medium">
                    {ex.course_title}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Clock className="w-3.5 h-3.5" /> {ex.duration_minutes}m · {ex.question_count} Qs
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold">{ex.title}</h2>
                <p className="text-xs text-slate-400">{ex.description}</p>
              </div>

              {!ex.is_unlocked ? (
                <div className="space-y-2.5 p-3.5 rounded-xl bg-slate-900/40 border border-slate-700/50">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                      <Lock className="w-3.5 h-3.5" />
                      {ex.pct_left_to_unlock}% of the course left to unlock this
                    </span>
                    <span className="text-slate-400">Needs {ex.unlock_percentage}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-amber-400"
                      style={{ width: `${Math.min(100, (ex.course_progress_pct / Math.max(1, ex.unlock_percentage)) * 100)}%` }}
                    />
                  </div>
                  <Link
                    to={`/courses/${ex.course_slug}`}
                    className="inline-flex items-center gap-1 text-xs text-teal-400 hover:underline"
                  >
                    Go to course <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400">
                      Attempts: {ex.attempts_used} / {ex.max_attempts} · Pass: {ex.passing_score}%
                    </span>
                    {ex.best_score !== null && (
                      <span className="inline-flex items-center gap-1 text-teal-300 font-semibold">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        Best: {ex.best_score}% (Latest: {ex.latest_score}%)
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ex.attempts_used < ex.max_attempts && (
                      <Link
                        to={`/portal/exams/${ex.id}`}
                        className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold text-center text-white bg-gradient-to-r from-violet-600 to-teal-500 inline-flex items-center justify-center gap-1.5"
                      >
                        <FileCheck2 className="w-4 h-4" />
                        {ex.attempts_used > 0 ? "Retake Exam" : "Start Assessment"}
                      </Link>
                    )}
                    {ex.latest_attempt_id && (
                      <Link
                        to={`/portal/exams/result/${ex.latest_attempt_id}`}
                        className="py-2.5 px-4 rounded-xl text-xs font-semibold glass-card hover:border-teal-400/50"
                      >
                        Review Latest
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
