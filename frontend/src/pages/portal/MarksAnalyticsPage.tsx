import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, LineChart as LineIcon, Radar as RadarIcon, Sparkles, Target, TrendingUp } from "lucide-react";
import { apiRequest } from "../../lib/api";
import { AnimatedCounter } from "../../components/AnimatedCounter";
import { PortalSkeleton } from "../../components/Skeleton";

interface MarksOverview {
  overall_average: number;
  total_attempts: number;
  highest_score: number;
  pass_rate: number;
  per_course: {
    course_id: number;
    course_title: string;
    course_slug: string;
    average_score: number;
    best_score: number;
    class_average: number;
    attempts: number;
    tests_taken: number;
  }[];
  per_test: {
    exam_id: number;
    exam_title: string;
    course_title: string;
    latest_score: number;
    best_score: number;
    class_average: number;
    attempts: number;
    passing_score: number;
    passed: boolean;
    latest_attempt_id: number;
  }[];
  course_comparison: {
    course_title: string;
    full_title: string;
    your_score: number;
    class_average: number;
    completion_pct: number;
  }[];
  radar_topics: {
    topic: string;
    full_topic: string;
    accuracy: number;
    target: number;
  }[];
  trend: { date: string; exam_title: string; score: number }[];
  topics: { topic: string; accuracy: number; total: number; correct: number }[];
  strengths: { topic: string; accuracy: number }[];
  weak_topics: { topic: string; accuracy: number }[];
}

export const MarksAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<MarksOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<MarksOverview>("/api/marks/overview")
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PortalSkeleton />;
  if (!data || data.total_attempts === 0) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center space-y-3">
        <LineIcon className="w-8 h-8 mx-auto text-violet-400" />
        <h1 className="font-display text-2xl font-bold">No assessment marks yet</h1>
        <p className="text-sm text-slate-400">
          Complete your first timed assessment to unlock score trends, radar graphs, and topic insights.
        </p>
        <Link
          to="/portal/exams"
          className="inline-block px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold"
        >
          Go to Examinations
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Marks & Visual Performance</h1>
        <p className="text-sm text-slate-400">
          Compare your marks against peer averages, inspect your topic spider radar, and spot weak spots clearly.
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400">Overall Average</p>
          <p className="font-display text-3xl font-bold text-teal-400 mt-1">
            <AnimatedCounter value={data.overall_average} suffix="%" decimals={1} />
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400">Highest Score</p>
          <p className="font-display text-3xl font-bold text-amber-300 mt-1">
            <AnimatedCounter value={data.highest_score} suffix="%" decimals={1} />
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400">Pass Rate</p>
          <p className="font-display text-3xl font-bold text-violet-400 mt-1">
            <AnimatedCounter value={data.pass_rate} suffix="%" decimals={1} />
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400">Total Attempts</p>
          <p className="font-display text-3xl font-bold mt-1">
            <AnimatedCounter value={data.total_attempts} />
          </p>
        </div>
      </div>

      {/* PRIMARY ANALYTICAL GRAPHS: Topic Radar Spider Graph + Your Score vs Class Average Composed Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card aurora-border-glow rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <RadarIcon className="w-5 h-5 text-violet-400" /> Topic Mastery Radar (Lessons + Exams)
            </h2>
            <span className="text-[11px] text-slate-400">Dips = Weak Topics</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data.radar_topics}>
                <PolarGrid stroke="rgba(148,163,184,0.22)" />
                <PolarAngleAxis dataKey="topic" stroke="#cbd5e1" fontSize={11} />
                <PolarRadiusAxis domain={[0, 100]} stroke="#64748b" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid rgba(139,92,246,0.4)",
                    borderRadius: "12px",
                  }}
                />
                <Radar
                  name="Mastery Target (80%)"
                  dataKey="target"
                  stroke="#F59E0B"
                  fill="#F59E0B"
                  fillOpacity={0.08}
                  strokeDasharray="4 4"
                />
                <Radar
                  name="Your Accuracy %"
                  dataKey="accuracy"
                  stroke="#2DD4BF"
                  fill="#8B5CF6"
                  fillOpacity={0.42}
                />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card aurora-border-glow rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" /> Your Score vs Class Average & Completion
            </h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.course_comparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="course_title" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid rgba(139,92,246,0.4)",
                    borderRadius: "12px",
                  }}
                />
                <Legend />
                <Bar dataKey="your_score" name="Your Avg %" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="class_average" name="Peer Class Avg %" fill="#2DD4BF" radius={[6, 6, 0, 0]} />
                <Line
                  type="monotone"
                  dataKey="completion_pct"
                  name="Course Progress %"
                  stroke="#F59E0B"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Score Trend Over Time */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-teal-400" /> Score Growth Timeline
        </h2>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.trend}>
              <defs>
                <linearGradient id="scoreArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2DD4BF" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid rgba(139,92,246,0.4)",
                  borderRadius: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#2DD4BF"
                strokeWidth={2.5}
                fill="url(#scoreArea)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Strengths & Focus Topics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-400" /> Strongest Topics
          </h2>
          {data.strengths.length === 0 ? (
            <p className="text-sm text-slate-400">Keep practicing to build topic strengths.</p>
          ) : (
            <div className="space-y-3">
              {data.strengths.map((t) => (
                <div key={t.topic} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t.topic}</span>
                    <span className="text-teal-400 font-semibold">{t.accuracy}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-teal-400" style={{ width: `${t.accuracy}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Target className="w-4 h-4 text-pink-400" /> Where You Are Weak (Lessons + Exams)
            </h2>
            <Link to="/portal/doubts" className="text-xs text-teal-400 hover:underline">
              Ask Mentor
            </Link>
          </div>
          {data.weak_topics.length === 0 ? (
            <p className="text-sm text-teal-300">All assessed topics are above 75% accuracy!</p>
          ) : (
            <div className="space-y-3">
              {data.weak_topics.map((t) => (
                <div key={t.topic} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span>{t.topic}</span>
                    <span className="text-amber-300 font-semibold">{t.accuracy}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-pink-400" style={{ width: `${t.accuracy}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Per-Test Marks Table */}
      <div className="glass-card rounded-2xl p-6 space-y-4 overflow-x-auto">
        <h2 className="font-display text-lg font-bold">Marks by Assessment vs Class Average</h2>
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-slate-700/40 text-xs uppercase text-slate-400">
              <th className="py-3 pr-4">Course</th>
              <th className="py-3 pr-4">Assessment</th>
              <th className="py-3 pr-4">Latest</th>
              <th className="py-3 pr-4">Best</th>
              <th className="py-3 pr-4">Class Avg</th>
              <th className="py-3 pr-4">Attempts</th>
              <th className="py-3">Review</th>
            </tr>
          </thead>
          <tbody>
            {data.per_test.map((t) => (
              <tr key={t.exam_id} className="border-b border-slate-800/40">
                <td className="py-3 pr-4 text-slate-400">{t.course_title}</td>
                <td className="py-3 pr-4 font-medium">{t.exam_title}</td>
                <td className="py-3 pr-4 font-semibold">{t.latest_score}%</td>
                <td className="py-3 pr-4 font-bold text-amber-300">{t.best_score}%</td>
                <td className="py-3 pr-4 text-teal-300">{t.class_average}%</td>
                <td className="py-3 pr-4">{t.attempts}</td>
                <td className="py-3">
                  <Link
                    to={`/portal/exams/result/${t.latest_attempt_id}`}
                    className="text-xs text-teal-400 hover:underline"
                  >
                    Rank & Answers
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
