import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookOpen,
  Briefcase,
  Compass,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  LineChart,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { CourseSummary } from "../types";

interface CommandItem {
  id: string;
  label: string;
  category: string;
  to: string;
  icon: React.ReactNode;
}

export const CommandPalette: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [courses, setCourses] = useState<CourseSummary[]>([]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    apiRequest<{ items: CourseSummary[] }>("/api/courses?page_size=20")
      .then((res) => setCourses(res.items || []))
      .catch(() => {});
  }, [open]);

  const staticItems: CommandItem[] = useMemo(() => {
    const base: CommandItem[] = [
      { id: "home", label: "Home — ASTRALENS Observatory", category: "Pages", to: "/", icon: <Compass className="w-4 h-4" /> },
      { id: "catalog", label: "Explore Courses", category: "Pages", to: "/courses", icon: <BookOpen className="w-4 h-4" /> },
      { id: "verify", label: "Verify a Certificate", category: "Pages", to: "/verify", icon: <ShieldCheck className="w-4 h-4" /> },
    ];
    if (user) {
      base.push(
        { id: "dash", label: "Student Dashboard", category: "Portal", to: "/portal/dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: "my-courses", label: "My Courses", category: "Portal", to: "/portal/courses", icon: <GraduationCap className="w-4 h-4" /> },
        { id: "exams", label: "Examinations", category: "Portal", to: "/portal/exams", icon: <FileCheck2 className="w-4 h-4" /> },
        { id: "marks", label: "Marks & Performance", category: "Portal", to: "/portal/marks", icon: <LineChart className="w-4 h-4" /> },
        { id: "doubts", label: "Doubt Sessions & Mentor Room", category: "Portal", to: "/portal/doubts", icon: <Sparkles className="w-4 h-4" /> },
        { id: "internships", label: "Internships & Placements", category: "Portal", to: "/portal/internships", icon: <Briefcase className="w-4 h-4" /> },
        { id: "certs", label: "My Certificates", category: "Portal", to: "/portal/certificates", icon: <Award className="w-4 h-4" /> }
      );
      if (user.role === "instructor" || user.role === "admin") {
        base.push({ id: "instructor", label: "Instructor Studio", category: "Management", to: "/instructor", icon: <Sparkles className="w-4 h-4" /> });
      }
      if (user.role === "admin") {
        base.push({ id: "admin", label: "Admin Console", category: "Management", to: "/admin", icon: <ShieldCheck className="w-4 h-4" /> });
      }
    } else {
      base.push({ id: "login", label: "Sign in to ASTRALENS", category: "Account", to: "/login", icon: <Sparkles className="w-4 h-4" /> });
    }
    return base;
  }, [user]);

  const allItems = useMemo(() => {
    const courseItems: CommandItem[] = courses.map((c) => ({
      id: `course-${c.id}`,
      label: c.title,
      category: "Courses",
      to: user ? `/portal/lessons/${c.slug}` : `/courses/${c.slug}`,
      icon: <BookOpen className="w-4 h-4 text-teal-400" />,
    }));
    const combined = [...staticItems, ...courseItems];
    if (!query.trim()) return combined;
    const q = query.toLowerCase();
    return combined.filter(
      (i) => i.label.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
    );
  }, [courses, staticItems, query, user]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-slate-950/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl glass-card aurora-border-glow rounded-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-700/30">
              <Search className="w-4 h-4 text-violet-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") onClose();
                  if (e.key === "Enter" && allItems[0]) {
                    navigate(allItems[0].to);
                    onClose();
                  }
                }}
                placeholder="Jump to any course, exam, internship, or page..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
              <kbd className="text-[11px] px-2 py-0.5 rounded bg-slate-800/70 text-slate-300 border border-slate-700">
                ESC
              </kbd>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {allItems.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">No matching constellations found.</p>
              ) : (
                allItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      navigate(item.to);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm hover:bg-violet-500/15 transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-violet-400">{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    <span className="text-[11px] uppercase tracking-wider text-slate-400">
                      {item.category}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
