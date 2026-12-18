import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Award,
  Bell,
  BookOpen,
  Briefcase,
  FileCheck2,
  HelpCircle,
  LayoutDashboard,
  LineChart,
  MessageCircle,
  User,
} from "lucide-react";

const navLinks = [
  { to: "/portal/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/portal/courses", label: "My Courses", icon: BookOpen },
  { to: "/portal/exams", label: "Examinations", icon: FileCheck2 },
  { to: "/portal/marks", label: "Marks & Analytics", icon: LineChart },
  { to: "/portal/doubts", label: "Doubt Sessions", icon: MessageCircle },
  { to: "/portal/internships", label: "Internships", icon: Briefcase },
  { to: "/portal/certificates", label: "Certificates", icon: Award },
  { to: "/portal/notifications", label: "Notifications", icon: Bell },
  { to: "/portal/profile", label: "Profile", icon: User },
  { to: "/portal/help", label: "Help & Support", icon: HelpCircle },
];

export const PortalLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col lg:flex-row gap-8">
      <aside className="lg:w-64 shrink-0">
        <div className="glass-card rounded-2xl p-3 lg:sticky lg:top-24 flex lg:flex-col gap-1 overflow-x-auto">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active =
              location.pathname === item.to ||
              (item.to === "/portal/courses" && location.pathname.startsWith("/portal/lessons")) ||
              (item.to === "/portal/exams" && location.pathname.startsWith("/portal/exams"));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  active
                    ? "bg-gradient-to-r from-violet-600/25 via-teal-500/20 to-transparent text-violet-700 dark:text-white border border-violet-400/35 shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/60"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-teal-400" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </aside>
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
};
