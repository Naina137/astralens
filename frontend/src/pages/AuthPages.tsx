import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AstralensLogo } from "../components/AstralensLogo";
import { MagneticButton } from "../components/MagneticButton";

const NAME_RE = /^[A-Za-z][A-Za-z .'-]{1,118}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const COLLEGE_ID_RE = /^[A-Za-z0-9][A-Za-z0-9/_-]{3,58}$/;
const DISPOSABLE = new Set(["mailinator.com", "tempmail.com", "10minutemail.com", "yopmail.com"]);

export const AuthPage: React.FC<{ mode: "login" | "signup" }> = ({ mode }) => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [college, setCollege] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [branch, setBranch] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validateSignup = (): string | null => {
    const cleanName = name.trim();
    if (!NAME_RE.test(cleanName) || cleanName.replace(/\s+/g, "").length < 3) {
      return "Please enter a valid full name using letters only (e.g. Naina Kumari).";
    }
    const cleanEmail = email.trim().toLowerCase();
    const domain = cleanEmail.split("@")[1] || "";
    if (!EMAIL_RE.test(cleanEmail) || DISPOSABLE.has(domain)) {
      return "Please enter a valid institutional or personal email address.";
    }
    if (college.trim().length < 2) {
      return "Please enter your college or university name.";
    }
    if (!COLLEGE_ID_RE.test(collegeId.trim())) {
      return "Please enter a valid College ID (4–60 characters, e.g. HIT-2026-CS042).";
    }
    if (password.length < 6) {
      return "Password must be at least 6 characters.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (mode === "signup") {
      const validationErr = validateSignup();
      if (validationErr) {
        setError(validationErr);
        return;
      }
    }

    setSubmitting(true);
    try {
      const user =
        mode === "login"
          ? await login(email.trim(), password)
          : await register({
              name: name.trim(),
              email: email.trim(),
              password,
              college: college.trim(),
              college_id: collegeId.trim().toUpperCase(),
              branch: branch.trim(),
            });
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "instructor") navigate("/instructor");
      else navigate("/portal/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (demoEmail: string, demoPass: string) => {
    setError("");
    setSubmitting(true);
    try {
      const user = await login(demoEmail, demoPass);
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "instructor") navigate("/instructor");
      else navigate("/portal/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const nameValid = NAME_RE.test(name.trim()) && name.trim().replace(/\s+/g, "").length >= 3;
  const emailValid = EMAIL_RE.test(email.trim()) && !DISPOSABLE.has((email.trim().split("@")[1] || "").toLowerCase());
  const collegeIdValid = COLLEGE_ID_RE.test(collegeId.trim());

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 glass-card aurora-border-glow rounded-3xl overflow-hidden">
        {/* Left animated brand panel */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 p-8 sm:p-10 bg-gradient-to-br from-violet-900/50 via-midnight-900/80 to-teal-900/40 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-slate-700/40"
        >
          <div className="space-y-4">
            <AstralensLogo size={96} interactive />
            <h1 className="font-display text-3xl font-bold text-white">
              {mode === "login" ? "Welcome back to ASTRALENS." : "Enter the ASTRALENS Observatory."}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              See clearly. Learn deeply. Rise with proof. Track course constellations, rank after
              every exam, fix weak topics, and join live mentor doubt rooms.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-amber-300 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Instant Demo Accounts
            </p>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => quickLogin("naina@astralens.edu", "Student@123")}
                className="text-left px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white transition-colors"
              >
                <span className="font-semibold">Student Demo:</span> naina@astralens.edu (HIT-2026-CS042)
              </button>
              <button
                type="button"
                onClick={() => quickLogin("instructor@astralens.edu", "Instructor@123")}
                className="text-left px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white transition-colors"
              >
                <span className="font-semibold">Mentor / Instructor:</span> instructor@astralens.edu
              </button>
              <button
                type="button"
                onClick={() => quickLogin("admin@astralens.edu", "Admin@123")}
                className="text-left px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white transition-colors"
              >
                <span className="font-semibold">Admin Demo:</span> admin@astralens.edu
              </button>
            </div>
          </div>
        </motion.div>

        {/* Right form */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold">
                {mode === "login" ? "Sign in to ASTRALENS" : "Create your verified student account"}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {mode === "login" ? (
                  <>
                    New here?{" "}
                    <Link to="/signup" className="text-teal-400 font-medium hover:underline">
                      Create an account with College ID
                    </Link>
                  </>
                ) : (
                  <>
                    Already registered?{" "}
                    <Link to="/login" className="text-teal-400 font-medium hover:underline">
                      Sign in
                    </Link>
                  </>
                )}
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label className="flex items-center justify-between text-xs font-medium mb-1.5">
                    <span>Valid Full Name *</span>
                    {name && nameValid && <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />}
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Naina Kumari"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/50 dark:border-slate-700/60 text-sm outline-none focus:border-violet-400"
                  />
                </div>
              )}

              <div>
                <label className="flex items-center justify-between text-xs font-medium mb-1.5">
                  <span>Valid Email Address *</span>
                  {mode === "signup" && email && emailValid && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                  )}
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="naina@college.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/50 dark:border-slate-700/60 text-sm outline-none focus:border-violet-400"
                />
              </div>

              {mode === "signup" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">College Name *</label>
                      <input
                        required
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        placeholder="Horizon Institute of Tech"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/50 dark:border-slate-700/60 text-sm outline-none focus:border-violet-400"
                      />
                    </div>
                    <div>
                      <label className="flex items-center justify-between text-xs font-medium mb-1.5">
                        <span>College ID / Roll No *</span>
                        {collegeId && collegeIdValid && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                        )}
                      </label>
                      <input
                        required
                        value={collegeId}
                        onChange={(e) => setCollegeId(e.target.value)}
                        placeholder="HIT-2026-CS042"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/50 dark:border-slate-700/60 text-sm font-mono uppercase outline-none focus:border-violet-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Branch / Semester (Optional)</label>
                    <input
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      placeholder="B.E. CSE · 5th Sem"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/50 dark:border-slate-700/60 text-sm outline-none focus:border-violet-400"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium mb-1.5">Password *</label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/60 border border-slate-300/50 dark:border-slate-700/60 text-sm outline-none focus:border-violet-400"
                />
              </div>

              <MagneticButton
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-violet-600 via-fuchsia-600 to-teal-500 shadow-aurora inline-flex items-center justify-center gap-2"
              >
                <span>
                  {submitting
                    ? "Bringing things into focus..."
                    : mode === "login"
                    ? "Sign In"
                    : "Create Verified Account"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
