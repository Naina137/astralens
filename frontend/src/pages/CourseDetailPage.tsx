import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock, Sparkles, Star } from "lucide-react";
import { apiRequest } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { CourseDetail } from "../types";
import { ConstellationProgress } from "../components/ConstellationProgress";
import { MagneticButton } from "../components/MagneticButton";
import { SkeletonBlock } from "../components/Skeleton";

export const CourseDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    apiRequest<CourseDetail>(`/api/courses/${slug}`)
      .then(setCourse)
      .catch(() => setCourse(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleEnrollOrContinue = async () => {
    if (!course) return;
    if (!user) {
      navigate("/login");
      return;
    }
    if (course.enrolled) {
      navigate(`/portal/lessons/${course.slug}`);
      return;
    }
    setEnrolling(true);
    try {
      await apiRequest(`/api/courses/${course.id}/enroll`, { method: "POST" });
      navigate(`/portal/lessons/${course.slug}`);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <SkeletonBlock className="h-56" />
        <SkeletonBlock className="h-80" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold">Course not found</h1>
        <p className="text-slate-400">That constellation hasn’t been charted yet.</p>
      </div>
    );
  }

  const stars = course.lessons.map((l) => ({
    id: l.id,
    title: l.title,
    order_index: l.order_index,
    x: l.star_x,
    y: l.star_y,
    completed: l.completed,
  }));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="glass-card aurora-border-glow rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 font-semibold">
              {course.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-teal-500/15 text-teal-300 font-medium">
              {course.level}
            </span>
            <span className="text-slate-400">Instructor: {course.instructor_name}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">{course.title}</h1>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{course.description}</p>
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <MagneticButton
              onClick={handleEnrollOrContinue}
              disabled={enrolling}
              className="px-6 py-3 rounded-2xl font-semibold text-white bg-gradient-to-r from-violet-600 to-teal-500 shadow-aurora inline-flex items-center gap-2"
            >
              <span>
                {enrolling
                  ? "Charting..."
                  : course.enrolled
                  ? "Continue Learning"
                  : "Enroll in Constellation"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
            <span className="text-sm text-slate-400">
              {course.lesson_count} Lessons · {course.exam_count} Assessments · {course.duration}
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <ConstellationProgress
            stars={stars}
            constellationName={course.constellation_name}
            progressPct={course.progress_pct}
            height={190}
          />
          <p className="text-xs text-center text-slate-400">
            <Sparkles className="w-3.5 h-3.5 inline text-amber-400 mr-1" />
            Complete all {course.lesson_count} stars to unlock your verified certificate.
          </p>
        </div>
      </div>

      {/* Syllabus */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold">Course Syllabus</h2>
        <div className="space-y-3">
          {course.lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="glass-card rounded-2xl p-5 flex items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    lesson.completed
                      ? "bg-teal-500/20 text-teal-300"
                      : "bg-violet-500/15 text-violet-400"
                  }`}
                >
                  {lesson.completed ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Star className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h3 className="font-display font-semibold">
                    {lesson.order_index}. {lesson.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    {lesson.summary}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400 shrink-0">
                <Clock className="w-3.5 h-3.5" /> {lesson.duration_minutes}m
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
