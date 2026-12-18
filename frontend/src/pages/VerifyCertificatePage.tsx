import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Award,
  CheckCircle2,
  Download,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { apiRequest, getApiUrl } from "../lib/api";
import { useTheme } from "../context/ThemeContext";
import { AstralensLogo } from "../components/AstralensLogo";

interface VerifyResponse {
  valid: boolean;
  status: "Verified" | "Revoked" | "Not found";
  certificate_code?: string;
  student_name?: string;
  college?: string;
  college_id?: string;
  course_title?: string;
  course_category?: string;
  course_level?: string;
  course_duration?: string;
  constellation_name?: string;
  skills_verified?: string[];
  mastery_summary?: string;
  final_score?: number;
  issued_at?: string;
}

export const VerifyCertificatePage: React.FC = () => {
  const { certId } = useParams<{ certId?: string }>();
  const navigate = useNavigate();
  const { reducedMotion } = useTheme();
  const [inputCode, setInputCode] = useState(certId || "");
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const runVerify = async (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    try {
      const data = await apiRequest<VerifyResponse>(
        `/api/certificates/verify/${encodeURIComponent(trimmed)}`
      );
      setResult(data);
    } catch {
      setResult({ valid: false, status: "Not found" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (certId) {
      setInputCode(certId);
      runVerify(certId);
    }
  }, [certId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    navigate(`/verify/${encodeURIComponent(inputCode.trim().toUpperCase())}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-teal-500/15 text-teal-400 border border-teal-400/30">
          <ShieldCheck className="w-4 h-4" /> ASTRALENS Public Credential Registry
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Verify an ASTRALENS Certificate
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
          Inspect full verified mastery details—student College ID, curriculum modules completed,
          competencies tested, and timed exam score. Try{" "}
          <button
            type="button"
            onClick={() => navigate("/verify/AST-2026-STAR01")}
            className="text-amber-400 font-mono underline"
          >
            AST-2026-STAR01
          </button>
          .
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-3 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2.5 px-3">
          <Search className="w-4 h-4 text-violet-400" />
          <input
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder="e.g. AST-2026-STAR01"
            className="w-full bg-transparent py-2 text-sm font-mono uppercase outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-teal-500"
        >
          {loading ? "Checking..." : "Verify Credential"}
        </button>
      </form>

      {result && (
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
          animate={reducedMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
          className={`glass-card rounded-3xl p-8 border-2 ${
            result.status === "Verified"
              ? "border-teal-400/50 shadow-aurora"
              : result.status === "Revoked"
              ? "border-amber-400/50"
              : "border-rose-500/40"
          }`}
        >
          {result.status === "Verified" ? (
            <div className="space-y-6">
              <div className="flex items-start justify-between flex-wrap gap-4 pb-5 border-b border-slate-700/40">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-widest text-teal-400 font-bold">
                      Verified ASTRALENS Credential
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
                      {result.student_name}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {result.college || "ASTRALENS Fellow"}
                      {result.college_id ? ` · ID: ${result.college_id}` : ""}
                    </p>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <span className="inline-block px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 font-mono text-xs font-semibold">
                    {result.certificate_code}
                  </span>
                  <p className="text-[11px] text-slate-400">
                    Issued {result.issued_at ? new Date(result.issued_at).toLocaleDateString() : "—"}
                  </p>
                </div>
              </div>

              {/* Course & Score Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2 rounded-2xl p-4 bg-slate-900/45 border border-slate-700/40">
                  <p className="text-xs text-slate-400">Constellation Completed</p>
                  <p className="font-display text-lg font-bold text-teal-300 mt-1">
                    {result.course_title}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {result.course_category} · {result.course_level} · {result.course_duration}
                  </p>
                </div>
                <div className="rounded-2xl p-4 bg-slate-900/45 border border-slate-700/40">
                  <p className="text-xs text-slate-400">Assessment Score</p>
                  <p className="font-display text-2xl font-bold text-amber-300 mt-1">
                    {result.final_score?.toFixed(1)}%
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">100% Modules Done</p>
                </div>
                <div className="rounded-2xl p-4 bg-slate-900/45 border border-slate-700/40">
                  <p className="text-xs text-slate-400">Constellation</p>
                  <p className="font-display text-lg font-bold text-violet-300 mt-1">
                    {result.constellation_name || "Orion"}
                  </p>
                  <p className="text-[11px] text-teal-300 mt-0.5">All Stars Lit</p>
                </div>
              </div>

              {/* Detailed Explanatory Citation */}
              {result.mastery_summary && (
                <div className="rounded-2xl p-5 bg-violet-500/10 border border-violet-400/30 space-y-2">
                  <p className="text-xs uppercase tracking-widest text-violet-300 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" /> What This Credential Proves
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed">{result.mastery_summary}</p>
                </div>
              )}

              {/* Verified Competencies */}
              {result.skills_verified && result.skills_verified.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
                    Verified Curriculum Modules & Competencies
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.skills_verified.map((sk) => (
                      <span
                        key={sk}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500/15 border border-teal-400/30 text-xs text-teal-200 font-medium"
                      >
                        <Award className="w-3.5 h-3.5 text-amber-300" /> {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-700/40">
                <div className="flex items-center gap-2.5 text-xs text-slate-400">
                  <AstralensLogo size={26} />
                  <span>Signed by Dr. Aria Sen (Academic Director) & Prof. Aarav Mehta</span>
                </div>
                <a
                  href={getApiUrl(`/api/certificates/${result.certificate_code}/pdf`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-teal-500 shadow-aurora"
                >
                  <Download className="w-4 h-4" /> Download Full Official PDF
                </a>
              </div>
            </div>
          ) : result.status === "Revoked" ? (
            <div className="flex items-center gap-4 text-amber-300">
              <ShieldAlert className="w-10 h-10 shrink-0" />
              <div>
                <h2 className="font-display text-xl font-bold">Credential Revoked</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Certificate {result.certificate_code} is no longer active.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4 text-rose-400">
              <XCircle className="w-10 h-10 shrink-0" />
              <div>
                <h2 className="font-display text-xl font-bold">Certificate Not Found</h2>
                <p className="text-sm text-slate-400 mt-1">
                  No verified credential matched “{inputCode.toUpperCase()}”. Please double-check the ID.
                </p>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
