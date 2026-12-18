import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileCheck2,
  Sparkles,
  Star,
} from "lucide-react";
import { apiRequest } from "../lib/api";
import type { CourseSummary, InternshipItem } from "../types";
import { HeroOrbital3D } from "../components/HeroOrbital3D";
import { MagneticButton } from "../components/MagneticButton";
import { TiltCard } from "../components/TiltCard";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

const steps = [
  {
    step: "01",
    title: "Chart Your Constellation",
    desc: "Enroll in structured courses. Every lesson completed lights a new star and connects your 3D constellation map.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Test, Rank & Fix Weak Topics",
    desc: "Unlock timed exams, see your live rank & percentile immediately, pinpoint weak topics, and join mentor doubt sessions.",
    icon: FileCheck2,
  },
  {
    step: "03",
    title: "Earn Credentials & Internships",
    desc: "Graduate with a QR-verified PDF certificate and apply directly to vetted internships with real status tracking.",
    icon: Award,
  },
];

const testimonials = [
  {
    name: "Ananya Rao",
    role: "Final Year CSE · Placed at Luminos",
    quote:
      "Seeing each lesson light up as a star kept me hooked through dynamic programming. My marks breakdown showed the exact topics to polish before interviews.",
  },
  {
    name: "Kabir Malhotra",
    role: "3rd Year Data Science · AI Intern",
    quote:
      "The timed assessments feel calm yet focused, and sharing a QR-verified ASTRALENS certificate on LinkedIn led straight to two shortlist calls.",
  },
  {
    name: "Meera Nair",
    role: "Full-Stack Fellow",
    quote:
      "Focus Mode in the lesson player is magic. Zero clutter—just crisp explanations, code, and my own notes saved right beside it.",
  },
];

const faqs = [
  {
    q: "How do course assessments unlock?",
    a: "Each course pairs with timed MCQ examinations that unlock once you complete the required percentage of lessons (for example 40% for foundational tests and 80% for mastery finals).",
  },
  {
    q: "Are ASTRALENS certificates publicly verifiable?",
    a: "Yes. Every certificate includes a unique credential ID (e.g. AST-2026-STAR01) and an embedded QR code linking straight to our public verification portal.",
  },
  {
    q: "Can I retake an exam to improve my marks?",
    a: "Yes! Exams support multiple attempts (up to 5 by default). We track both your latest score and best score, along with topic-by-topic accuracy.",
  },
  {
    q: "How do internship applications work?",
    a: "Filter open internships by domain, duration, remote status, or stipend, upload your PDF/DOCX resume, and track your status from Applied to Shortlisted and Selected.",
  },
];

export const LandingPage: React.FC = () => {
  const { reducedMotion } = useTheme();
  const { user } = useAuth();
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [internships, setInternships] = useState<InternshipItem[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    apiRequest<{ items: CourseSummary[] }>("/api/courses?page_size=8")
      .then((res) => setCourses(res.items || []))
      .catch(() => {});
    apiRequest<{ items: InternshipItem[] }>("/api/internships?page_size=3")
      .then((res) => setInternships(res.items || []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-24 pb-12">
      {/* HERO */}
      <section className="relative pt-14 sm:pt-20 pb-8 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
            animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-violet-500/15 border border-violet-400/30 text-violet-700 dark:text-teal-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              See clearly. Learn deeply.
            </span>

            <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.08]">
              Bring every skill into{" "}
              <span className="aurora-text">starlit focus.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              ASTRALENS unites interactive constellations, timed assessments with instant Rank &
              Weak-Topic diagnostics, live Mentor Doubt Sessions, internships, and QR-verified
              certificates inside one living 3D sky.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to={user ? "/portal/dashboard" : "/signup"}>
                <MagneticButton className="px-6 py-3.5 rounded-2xl font-semibold text-white bg-gradient-to-r from-violet-600 via-fuchsia-600 to-teal-500 shadow-aurora inline-flex items-center gap-2">
                  <span>{user ? "Open My Portal" : "Start Learning Free"}</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </Link>
              <Link
                to="/courses"
                className="px-6 py-3.5 rounded-2xl font-semibold glass-card hover:border-teal-400/50 transition-colors"
              >
                Explore Courses
              </Link>
              <Link
                to="/verify/AST-2026-STAR01"
                className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-amber-300 underline underline-offset-4"
              >
                Try Certificate Verification
              </Link>
            </div>
          </motion.div>

          {/* 3D Rotating Orbital Observatory Hero */}
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, scale: 0.92 }}
            animate={reducedMotion ? undefined : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5 flex flex-col items-center justify-center"
          >
            <HeroOrbital3D />
          </motion.div>
        </div>
      </section>

      {/* WHAT MAKES ASTRALENS DIFFERENT (MANIFESTO) */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="glass-card aurora-border-glow rounded-3xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
              What Is ASTRALENS?
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              <span className="aurora-text">ASTRA</span> (Stars of Skill) +{" "}
              <span className="aurora-text">LENS</span> (Clarity on Weak Spots)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Ordinary portals give you passive checklists without telling you *why* you lose marks.
              ASTRALENS is a public-ready observatory where anyone can register with a valid email &
              College ID, get verified by Admin, study deep theory with mid-lesson checkpoint
              questions, see exact ranks, fix weak topics in live mentor doubt rooms, and graduate
              with detailed QR-verified certificates.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: "Deep Theory + Mid-Lesson Q&A",
                desc: "Every lesson pairs structured theory with inline concept checks that immediately tell you where you are weak.",
              },
              {
                title: "Instant Exam Rank & Percentile",
                desc: "See your rank (#1, #2...), leaderboard standing, and topic-by-topic remediation plan right after submitting.",
              },
              {
                title: "Live Mentor Doubt Rooms",
                desc: "One click from any weak topic or lesson opens a scheduled live mentor room or async Q&A thread.",
              },
              {
                title: "Public Access + Admin Approval",
                desc: "Anyone can submit their email & College ID to join; Admins verify & approve learners cleanly before portal entry.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl p-4 bg-slate-900/35 border border-slate-700/40 space-y-1.5"
              >
                <h3 className="font-display font-bold text-sm text-teal-300">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-teal-400 font-semibold">
              Constellations
            </p>
            <h2 className="font-display text-3xl font-bold mt-1">Featured Learning Tracks</h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-500 dark:text-teal-300 hover:underline"
          >
            View all courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {courses.map((course, idx) => (
            <motion.div
              key={course.id}
              initial={reducedMotion ? undefined : { opacity: 0, y: 18 }}
              whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.07 }}
            >
              <Link to={`/courses/${course.slug}`}>
                <TiltCard className="glass-card rounded-2xl p-5 h-full flex flex-col justify-between hover:border-violet-400/50 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 font-medium">
                        {course.category}
                      </span>
                      <span className="text-slate-400">{course.constellation_name}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold mt-4 leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-3">
                      {course.subtitle}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-200/50 dark:border-slate-800/70 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{course.level} · {course.duration}</span>
                    <span>{course.lesson_count} Stars · {course.exam_count} Exams</span>
                  </div>
                </TiltCard>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs uppercase tracking-widest text-violet-400 font-semibold">
            How ASTRALENS Works
          </p>
          <h2 className="font-display text-3xl font-bold">Three steps from curiosity to career</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.step}
                initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
                whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                className="glass-card aurora-border-glow rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="p-3 rounded-xl bg-gradient-to-br from-violet-500/20 to-teal-500/20 text-teal-400">
                    <Icon className="w-6 h-6" />
                  </span>
                  <span className="font-display text-2xl font-bold text-slate-400/50">{s.step}</span>
                </div>
                <h3 className="font-display text-xl font-bold">{s.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{s.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* FEATURED INTERNSHIPS */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-pink-400 font-semibold">
              Career Launchpad
            </p>
            <h2 className="font-display text-3xl font-bold mt-1">Curated Internships</h2>
          </div>
          <Link
            to={user ? "/portal/internships" : "/login"}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-500 dark:text-teal-300 hover:underline"
          >
            Browse & apply <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {internships.map((job) => (
            <div key={job.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-300 font-medium">
                    <Briefcase className="w-3.5 h-3.5" /> {job.domain}
                  </span>
                  <span className="text-amber-500 dark:text-amber-300 font-semibold">{job.stipend}</span>
                </div>
                <h3 className="font-display text-lg font-bold mt-4">{job.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {job.company} · {job.location} · {job.duration}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 line-clamp-2">
                  {job.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {job.skills.map((sk) => (
                  <span
                    key={sk}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
            Learner Voices
          </p>
          <h2 className="font-display text-3xl font-bold">Brighter skies across campuses</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                “{t.quote}”
              </p>
              <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800/70">
                <p className="font-display font-semibold text-sm">{t.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 sm:px-6 max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="font-display text-3xl font-bold">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="glass-card rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left font-display font-semibold"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180 text-teal-400" : ""}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>{item.a}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
