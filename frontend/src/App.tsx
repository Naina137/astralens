import React, { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { StarfieldCanvas } from "./components/StarfieldCanvas";
import { CursorGlow } from "./components/CursorGlow";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { CommandPalette } from "./components/CommandPalette";
import { PortalLayout } from "./components/PortalLayout";
import { PortalSkeleton } from "./components/Skeleton";
import type { UserRole } from "./types";

// Lazy-loaded pages for 60fps & fast initial bundle
const LandingPage = lazy(() => import("./pages/LandingPage").then((m) => ({ default: m.LandingPage })));
const CoursesCatalogPage = lazy(() => import("./pages/CoursesCatalogPage").then((m) => ({ default: m.CoursesCatalogPage })));
const CourseDetailPage = lazy(() => import("./pages/CourseDetailPage").then((m) => ({ default: m.CourseDetailPage })));
const VerifyCertificatePage = lazy(() => import("./pages/VerifyCertificatePage").then((m) => ({ default: m.VerifyCertificatePage })));
const AuthPage = lazy(() => import("./pages/AuthPages").then((m) => ({ default: m.AuthPage })));
const LegalPage = lazy(() => import("./pages/LegalPages").then((m) => ({ default: m.LegalPage })));

const StudentDashboardPage = lazy(() => import("./pages/portal/StudentDashboardPage").then((m) => ({ default: m.StudentDashboardPage })));
const MyCoursesPage = lazy(() => import("./pages/portal/MyCoursesPage").then((m) => ({ default: m.MyCoursesPage })));
const LessonPlayerPage = lazy(() => import("./pages/portal/LessonPlayerPage").then((m) => ({ default: m.LessonPlayerPage })));
const ExamsPage = lazy(() => import("./pages/portal/ExamsPage").then((m) => ({ default: m.ExamsPage })));
const ExamRunnerPage = lazy(() => import("./pages/portal/ExamRunnerPage").then((m) => ({ default: m.ExamRunnerPage })));
const ExamResultPage = lazy(() => import("./pages/portal/ExamResultPage").then((m) => ({ default: m.ExamResultPage })));
const MarksAnalyticsPage = lazy(() => import("./pages/portal/MarksAnalyticsPage").then((m) => ({ default: m.MarksAnalyticsPage })));
const DoubtsPage = lazy(() => import("./pages/portal/DoubtsPage").then((m) => ({ default: m.DoubtsPage })));
const InternshipsPage = lazy(() => import("./pages/portal/InternshipsPage").then((m) => ({ default: m.InternshipsPage })));
const CertificatesPage = lazy(() => import("./pages/portal/CertificatesPage").then((m) => ({ default: m.CertificatesPage })));
const NotificationsPage = lazy(() => import("./pages/portal/NotificationsPage").then((m) => ({ default: m.NotificationsPage })));
const ProfilePage = lazy(() => import("./pages/portal/ProfilePage").then((m) => ({ default: m.ProfilePage })));
const HelpSupportPage = lazy(() => import("./pages/portal/HelpSupportPage").then((m) => ({ default: m.HelpSupportPage })));

const InstructorPage = lazy(() => import("./pages/InstructorPage").then((m) => ({ default: m.InstructorPage })));
const AdminPage = lazy(() => import("./pages/AdminPage").then((m) => ({ default: m.AdminPage })));

const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  roles?: UserRole[];
}> = ({ children, roles }) => {
  const { user, loading, refreshUser, logout } = useAuth();
  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <PortalSkeleton />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.approval_status === "pending") {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="glass-card aurora-border-glow rounded-3xl p-8 text-center space-y-4">
          <p className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
            Awaiting Admin Approval
          </p>
          <h1 className="font-display text-2xl font-bold">
            Welcome, {user.name}! Your account is in review.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Your email (<span className="font-mono text-teal-300">{user.email}</span>) and College ID (
            <span className="font-mono text-amber-300">{user.college_id}</span>) have been submitted.
            Once an Administrator approves your access in the Admin Console, all courses, exams,
            and mentor doubt rooms unlock automatically.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => refreshUser()}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-teal-500"
            >
              Check Approval Status
            </button>
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2.5 rounded-xl text-sm glass-card"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (user.approval_status === "rejected") {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center glass-card rounded-3xl p-8 space-y-3">
        <h1 className="font-display text-2xl font-bold text-rose-400">Registration Declined</h1>
        <p className="text-sm text-slate-400">
          Your access request was declined by an administrator. Please contact support or sign out.
        </p>
      </div>
    );
  }
  if (roles && !roles.includes(user.role)) return <Navigate to="/portal/dashboard" replace />;
  return <>{children}</>;
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const { reducedMotion } = useTheme();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={reducedMotion ? undefined : { opacity: 0, y: 6 }}
        animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
        exit={reducedMotion ? undefined : { opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        <Suspense
          fallback={
            <div className="max-w-6xl mx-auto px-4 py-10">
              <PortalSkeleton />
            </div>
          }
        >
          <Routes location={location}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/courses" element={<CoursesCatalogPage />} />
            <Route path="/courses/:slug" element={<CourseDetailPage />} />
            <Route path="/verify" element={<VerifyCertificatePage />} />
            <Route path="/verify/:certId" element={<VerifyCertificatePage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/signup" element={<AuthPage mode="signup" />} />
            <Route path="/terms" element={<LegalPage kind="terms" />} />
            <Route path="/privacy" element={<LegalPage kind="privacy" />} />
            <Route path="/refund" element={<LegalPage kind="refund" />} />

            {/* Student Portal Routes */}
            <Route
              path="/portal/*"
              element={
                <ProtectedRoute>
                  <PortalLayout>
                    <Routes>
                      <Route path="dashboard" element={<StudentDashboardPage />} />
                      <Route path="courses" element={<MyCoursesPage />} />
                      <Route path="lessons/:slug" element={<LessonPlayerPage />} />
                      <Route path="exams" element={<ExamsPage />} />
                      <Route path="exams/:examId" element={<ExamRunnerPage />} />
                      <Route path="exams/result/:attemptId" element={<ExamResultPage />} />
                      <Route path="marks" element={<MarksAnalyticsPage />} />
                      <Route path="doubts" element={<DoubtsPage />} />
                      <Route path="internships" element={<InternshipsPage />} />
                      <Route path="certificates" element={<CertificatesPage />} />
                      <Route path="notifications" element={<NotificationsPage />} />
                      <Route path="profile" element={<ProfilePage />} />
                      <Route path="help" element={<HelpSupportPage />} />
                      <Route path="*" element={<Navigate to="/portal/dashboard" replace />} />
                    </Routes>
                  </PortalLayout>
                </ProtectedRoute>
              }
            />

            {/* Instructor & Admin Routes */}
            <Route
              path="/instructor"
              element={
                <ProtectedRoute roles={["instructor", "admin"]}>
                  <InstructorPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={["admin"]}>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};

const AppShell: React.FC = () => {
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative">
      <StarfieldCanvas />
      <CursorGlow />
      <Navbar onOpenCommand={() => setCmdOpen(true)} />
      <div className="flex-1">
        <AnimatedRoutes />
      </div>
      <Footer />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
