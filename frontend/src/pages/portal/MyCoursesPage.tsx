import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { apiRequest } from "../../lib/api";
import type { CourseSummary } from "../../types";
import { SkeletonBlock } from "../../components/Skeleton";
import { TiltCard } from "../../components/TiltCard";

export const MyCoursesPage: React.FC = () => {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ items: CourseSummary[] }>("/api/courses?enrolled_only=true&page_size=24")
      .then((res) => setCourses(res.items || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">My Courses</h1>
          <p className="text-sm text-slate-400">
            Open any constellation to study lessons, write notes, and light every star.
          </p>
        </div>
        <Link
          to="/courses"
          className="px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-teal-500 text-white"
        >
          Discover More Courses
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <SkeletonBlock className="h-52" />
          <SkeletonBlock className="h-52" />
        </div>
      ) : courses.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center space-y-3">
          <BookOpen className="w-8 h-8 mx-auto text-violet-400" />
          <h2 className="font-display text-lg font-bold">No enrolled courses yet</h2>
          <p className="text-sm text-slate-400">Explore our catalogue and begin your first track.</p>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold"
          >
            Browse Catalogue <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {courses.map((course) => (
            <TiltCard key={course.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300 font-medium">
                    {course.category}
                  </span>
                  <span className="text-slate-400">{course.constellation_name}</span>
                </div>
                <h2 className="font-display text-xl font-bold">{course.title}</h2>
                <p className="text-sm text-slate-400">{course.subtitle}</p>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-teal-400 font-semibold">{course.progress_pct}% Complete</span>
                  <span className="text-slate-400">{course.lesson_count} Lessons · {course.exam_count} Exams</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 via-teal-400 to-amber-300 transition-all duration-500"
                    style={{ width: `${course.progress_pct}%` }}
                  />
                </div>
                <Link
                  to={`/portal/lessons/${course.slug}`}
                  className="w-full py-2.5 rounded-xl bg-violet-500/20 border border-violet-400/35 hover:bg-violet-500/30 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  Open Lesson Player <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </TiltCard>
          ))}
        </div>
      )}
    </div>
  );
};
