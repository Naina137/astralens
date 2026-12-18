import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  FileCheck2,
  MessageCircle,
  Radar as RadarIcon,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import type { DashboardCourse } from "../../types";
import { AnimatedCounter } from "../../components/AnimatedCounter";
import { ConstellationProgress } from "../../components/ConstellationProgress";
import { ProgressRing } from "../../components/ProgressRing";
import { PortalSkeleton } from "../../components/Skeleton";
import { useTheme } from "../../context/ThemeContext";

interface DashboardResponse {
  stats: {
    enrolled_courses: number;
    completed_courses: number;
    certificates_earned: number;
    assessments_taken: number;
    internships_applied: number;
    overall_completion: number;
  };
  enrolled_courses: DashboardCourse[];
  recent_scores: {
    attempt_id: number;
    exam_id: number;
    exam_title: string;
    course_title: string;
    score_pct: number;
    passed: boolean;
    submitted_at: string;
  }[];
  activity_timeline: {
    kind: string;
    title: string;
    detail: string;
    link: string;
    timestamp: string;
  }[];
}

export const StudentDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { reducedMotion } = useTheme();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [radarTopics, setRadarTopics] = useState<{ topic: string; accuracy: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<DashboardResponse>("/api/portal/dashboard"),
      apiRequest<{ radar_topics: { topic: string; accuracy: number }[] }>("/api/marks/overview").catch(() => ({
        radar_topics: [],
      })),
    ])
      .then(([dash, marks]) => {
        setData(dash);
        setRadarTopics(marks.radar_topics || []);
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PortalSkeleton />;
  if (!data) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center">
        Unable to load dashboard right now.
      </div>
    );
  }

  const statCards = [
    { label: "Enrolled Courses", value: data.stats.enrolled_courses, icon: BookOpen, color: "text-violet-400" },
    { label: "Courses Completed", value: data.stats.completed_courses, icon: CheckCircle2, color: "text-teal-400" },
    { label: "Certificates Earned", value: data.stats.certificates_earned, icon: Award, color: "text-amber-400" },
    { label: "Assessments Taken", value: data.stats.assessments_taken, icon: FileCheck2, color: "text-pink-400" },
  ];

  return (
    <div className="space-y-8">
      {/* Greeting Banner */}
      <motion.div
        initial={reducedMotion ? undefined : { opacity: 0, y: 12 }}
        animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
        className="glass-card aurora-border-glow rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-widest text-teal-400 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Your sky is getting brighter
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex flex-wrap items-center gap-3">
            <span>Welcome back, {user?.name.split(" ")[0]}</span>
            {user?.college_id && (
              <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-violet-500/20 border border-violet-400/35 text-violet-200">
                ID: {user.college_id}
              </span>
            )}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Bring your next lesson into focus and keep charting your constellations.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/courses"
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-teal-500 shadow-aurora"
          >
            Explore Courses
          </Link>
          <Link
            to="/portal/exams"
            className="px-4 py-2.5 rounded-xl text-sm font-semibold glass-card hover:border-teal-400/50"
          >
            Take an Exam
          </Link>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((st, idx) => {
          const Icon = st.icon;
          return (
            <motion.div
              key={st.label}
              initial={reducedMotion ? undefined : { opacity: 0, y: 14 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="glass-card rounded-2xl p-5 flex items-center justify-between"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{st.label}</p>
                <p className="font-display text-3xl font-bold mt-1">
                  <AnimatedCounter value={st.value} />
                </p>
              </div>
              <div className={`p-3 rounded-xl bg-slate-800/40 ${st.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Enrolled Courses with Constellations */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">My Enrolled Constellations</h2>
            <Link to="/portal/courses" className="text-xs font-medium text-teal-400 hover:underline">
              View All
            </Link>
          </div>

          {data.enrolled_courses.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-slate-400">You haven’t enrolled in any courses yet.</p>
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-violet-600 text-white"
              >
                Browse Courses <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.enrolled_courses.map((course) => (
                <div key={course.id} className="glass-card rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300 font-medium">
                        {course.category}
                      </span>
                      <span className="text-slate-400">
                        {course.completed_lessons}/{course.total_lessons} Stars
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base leading-snug">{course.title}</h3>
                    <ConstellationProgress
                      stars={course.stars}
                      constellationName={course.constellation_name}
                      progressPct={course.progress_pct}
                      height={110}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-display font-semibold text-sm text-teal-400">
                      {course.progress_pct}% Complete
                    </span>
                    <Link
                      to={`/portal/lessons/${course.slug}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-violet-500/20 border border-violet-400/35 hover:bg-violet-500/30 transition-colors"
                    >
                      Continue <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Recent Assessment Scores */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Recent Assessment Scores</h2>
              <Link to="/portal/marks" className="text-xs text-teal-400 hover:underline">
                Full Marks Report
              </Link>
            </div>
            {data.recent_scores.length === 0 ? (
              <p className="text-sm text-slate-400">No assessments taken yet.</p>
            ) : (
              <div className="space-y-2.5">
                {data.recent_scores.map((sc) => (
                  <Link
                    key={sc.attempt_id}
                    to={`/portal/exams/result/${sc.attempt_id}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/25 hover:bg-violet-500/10 border border-slate-700/30 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-sm">{sc.exam_title}</p>
                      <p className="text-xs text-slate-400">{sc.course_title}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        sc.passed
                          ? "bg-teal-500/20 text-teal-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {sc.score_pct}%
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Overall Donut + Activity + Quick Actions */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 flex flex-col items-center text-center space-y-3">
            <h2 className="font-display text-lg font-bold">Overall Sky Progress</h2>
            <ProgressRing
              value={data.stats.overall_completion}
              size={148}
              strokeWidth={12}
              sublabel="Completed"
            />
            <p className="text-xs text-slate-400">
              {data.stats.internships_applied} internship application(s) active
            </p>
          </div>

          {radarTopics.length > 0 && (
            <div className="glass-card rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold flex items-center gap-2">
                  <RadarIcon className="w-4 h-4 text-violet-400" /> Topic Strength Radar
                </h2>
                <Link to="/portal/marks" className="text-xs text-teal-400 hover:underline">
                  Full Graphs
                </Link>
              </div>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarTopics}>
                    <PolarGrid stroke="rgba(148,163,184,0.22)" />
                    <PolarAngleAxis dataKey="topic" stroke="#cbd5e1" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid rgba(139,92,246,0.4)",
                        borderRadius: "10px",
                      }}
                    />
                    <Radar
                      name="Accuracy %"
                      dataKey="accuracy"
                      stroke="#2DD4BF"
                      fill="#8B5CF6"
                      fillOpacity={0.45}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-lg font-bold">Quick Actions</h2>
            <div className="space-y-2">
              <Link
                to="/portal/courses"
                className="flex items-center justify-between p-3 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 transition-colors text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-violet-400" /> Continue Learning
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/portal/doubts"
                className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-emerald-400" /> Book Doubt Session
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/portal/internships"
                className="flex items-center justify-between p-3 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 transition-colors text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <Briefcase className="w-4 h-4 text-teal-400" /> Explore Internships
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/portal/certificates"
                className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 transition-colors text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-amber-400" /> View Certificates
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-lg font-bold">Latest Activity</h2>
            <div className="space-y-3">
              {data.activity_timeline.map((act, i) => (
                <Link key={i} to={act.link} className="block group">
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium group-hover:text-teal-300 transition-colors truncate">
                        {act.title}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{act.detail}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
