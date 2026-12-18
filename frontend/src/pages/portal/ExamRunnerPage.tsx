import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { apiRequest } from "../../lib/api";
import type { AttemptResult, QuestionPublic } from "../../types";
import { ProgressRing } from "../../components/ProgressRing";
import { useTheme } from "../../context/ThemeContext";

interface ExamPayload {
  id: number;
  title: string;
  description: string;
  course_title: string;
  duration_minutes: number;
  passing_score: number;
  questions: QuestionPublic[];
}

export const ExamRunnerPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const { reducedMotion } = useTheme();

  const [exam, setExam] = useState<ExamPayload | null>(null);
  const [error, setError] = useState("");
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const totalSecondsRef = useRef(0);

  useEffect(() => {
    if (!examId) return;
    apiRequest<ExamPayload>(`/api/exams/${examId}/start`)
      .then((data) => {
        setExam(data);
        const total = data.duration_minutes * 60;
        totalSecondsRef.current = total;
        setSecondsLeft(total);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not start exam"));
  }, [examId]);

  const handleSubmit = async () => {
    if (!exam || submitting) return;
    setSubmitting(true);
    const taken = Math.max(1, totalSecondsRef.current - secondsLeft);
    try {
      const result = await apiRequest<AttemptResult>(`/api/exams/${exam.id}/submit`, {
        method: "POST",
        body: JSON.stringify({ answers, time_taken_seconds: taken }),
      });
      navigate(`/portal/exams/result/${result.id}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!exam || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [exam, secondsLeft]);

  if (error) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center space-y-3">
        <h2 className="font-display text-xl font-bold text-rose-400">Exam Locked</h2>
        <p className="text-sm text-slate-400">{error}</p>
      </div>
    );
  }

  if (!exam) {
    return <div className="glass-card rounded-2xl p-8 text-center">Preparing assessment...</div>;
  }

  const question = exam.questions[idx];
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timePct = totalSecondsRef.current ? (secondsLeft / totalSecondsRef.current) * 100 : 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with glowing countdown ring */}
      <div className="glass-card aurora-border-glow rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-teal-400 font-semibold">{exam.course_title}</p>
          <h1 className="font-display text-xl font-bold">{exam.title}</h1>
        </div>
        <div className="flex items-center gap-4">
          <ProgressRing
            value={timePct}
            size={68}
            strokeWidth={6}
            color={secondsLeft < 60 ? "gold" : "teal"}
            label={`${mins}:${secs.toString().padStart(2, "0")}`}
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-teal-500 shadow-aurora"
          >
            {submitting ? "Submitting..." : "Submit Exam"}
          </button>
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        {question && (
          <motion.div
            key={question.id}
            initial={reducedMotion ? undefined : { opacity: 0, x: 18 }}
            animate={reducedMotion ? undefined : { opacity: 1, x: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, x: -18 }}
            transition={{ duration: 0.2 }}
            className="glass-card rounded-3xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                Question {idx + 1} of {exam.questions.length} · {question.topic}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {question.points} pt
              </span>
            </div>

            <h2 className="font-display text-xl font-semibold leading-snug">{question.prompt}</h2>

            <div className="space-y-3">
              {question.options.map((opt, optIdx) => {
                const selected = answers[String(question.id)] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [String(question.id)]: optIdx }))}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      selected
                        ? "bg-violet-500/20 border-violet-400 text-white shadow-sm"
                        : "bg-slate-900/25 border-slate-700/40 hover:border-teal-400/40"
                    }`}
                  >
                    <span className="text-sm">{opt}</span>
                    {selected && <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-700/30">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm glass-card disabled:opacity-40"
              >
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>

              <div className="flex flex-wrap gap-1.5">
                {exam.questions.map((q, qIdx) => {
                  const answered = answers[String(q.id)] !== undefined;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setIdx(qIdx)}
                      className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                        qIdx === idx
                          ? "bg-violet-600 text-white"
                          : answered
                          ? "bg-teal-500/25 text-teal-300 border border-teal-400/40"
                          : "bg-slate-800/60 text-slate-400"
                      }`}
                    >
                      {qIdx + 1}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={idx === exam.questions.length - 1}
                onClick={() => setIdx((i) => Math.min(exam.questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm glass-card disabled:opacity-40"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
