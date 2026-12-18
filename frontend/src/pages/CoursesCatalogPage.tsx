import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Search, Sparkles } from "lucide-react";
import { apiRequest } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { CourseSummary } from "../types";
import { TiltCard } from "../components/TiltCard";
import { SkeletonBlock } from "../components/Skeleton";

export const CoursesCatalogPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category !== "All") params.set("category", category);
    if (level !== "All") params.set("level", level);
    apiRequest<{ items: CourseSummary[] }>(`/api/courses?page_size=24&${params.toString()}`)
      .then((res) => setCourses(res.items || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, [q, category, level]);

  const handleQuickStart = async (e: React.MouseEvent, course: CourseSummary) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.approval_status !== "approved") {
      navigate("/portal/dashboard");
      return;
    }
    if (course.enrolled) {
      navigate(`/portal/lessons/${course.slug}`);
      return;
    }
    setEnrollingId(course.id);
    try {
      await apiRequest(`/api/courses/${course.id}/enroll`, { method: "POST" });
      navigate(`/portal/lessons/${course.slug}`);
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-teal-400 font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> Course Catalogue
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Choose your next constellation
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
          {user
            ? `Signed in as ${user.name} (${user.college_id || user.email}) — enroll in any track in 1 click without logging in again.`
            : "Each course maps to a constellation of deep theory, mid-lesson checkpoints, timed exams, and a verifiable certificate."}
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/40 dark:border-slate-700/50">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search courses by title, skill, or topic..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3.5 py-2 rounded-xl text-sm bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/40 dark:border-slate-700/50 outline-none"
        >
          <option value="All">All Domains</option>
          <option value="Data Engineering">Data Engineering</option>
          <option value="Data Analytics">Data Analytics</option>
          <option value="Web Engineering">Web Engineering</option>
          <option value="Artificial Intelligence">Artificial Intelligence</option>
          <option value="Cloud & DevOps">Cloud & DevOps</option>
          <option value="Databases">Databases</option>
          <option value="Cybersecurity">Cybersecurity</option>
          <option value="System Design">System Design</option>
        </select>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="px-3.5 py-2 rounded-xl text-sm bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/40 dark:border-slate-700/50 outline-none"
        >
          <option value="All">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonBlock className="h-60" />
          <SkeletonBlock className="h-60" />
          <SkeletonBlock className="h-60" />
        </div>
      ) : courses.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center space-y-2">
          <BookOpen className="w-8 h-8 mx-auto text-violet-400" />
          <h3 className="font-display text-lg font-semibold">No matching courses</h3>
          <p className="text-sm text-slate-400">Try clearing a filter to see the full sky.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Link key={course.id} to={`/courses/${course.slug}`}>
              <TiltCard className="glass-card rounded-2xl p-6 h-full flex flex-col justify-between hover:border-teal-400/50 transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 font-medium">
                      {course.category}
                    </span>
                    <span className="text-teal-400 font-medium">{course.constellation_name}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold">{course.title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                    {course.subtitle}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/50 dark:border-slate-800/70 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{course.level} · {course.duration}</span>
                    <span>{course.lesson_count} Lessons · {course.exam_count} Tests</span>
                  </div>
                  {course.enrolled && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-teal-400 font-medium">Enrolled</span>
                        <span>{course.progress_pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-violet-500 to-teal-400"
                          style={{ width: `${course.progress_pct}%` }}
                        />
                      </div>
                    </div>
                  )}
                  {user && (
                    <button
                      type="button"
                      onClick={(e) => handleQuickStart(e, course)}
                      disabled={enrollingId === course.id}
                      className="w-full py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-teal-500 hover:opacity-95 inline-flex items-center justify-center gap-1.5"
                    >
                      <span>
                        {enrollingId === course.id
                          ? "Enrolling..."
                          : course.enrolled
                          ? "Continue Lesson"
                          : "1-Click Enroll & Start"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </TiltCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
