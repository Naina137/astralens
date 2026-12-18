import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Award, Check, Copy, Download, ExternalLink, RotateCw, Share2 } from "lucide-react";
import { apiRequest, getApiUrl } from "../../lib/api";
import type { CertificateItem } from "../../types";
import { AstralensLogo } from "../../components/AstralensLogo";
import { StarConfetti } from "../../components/StarConfetti";
import { SkeletonBlock } from "../../components/Skeleton";

const CertificateCard3D: React.FC<{
  cert: CertificateItem;
  onCelebrate: () => void;
}> = ({ cert, onCelebrate }) => {
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFlip = () => {
    setFlipped((f) => {
      if (!f) onCelebrate();
      return !f;
    });
  };

  const copyLink = () => {
    navigator.clipboard.writeText(cert.verify_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    cert.verify_url
  )}`;

  return (
    <div className="space-y-3">
      <div
        className="relative h-64 cursor-pointer"
        style={{ perspective: 1200 }}
        onClick={handleFlip}
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative w-full h-full"
        >
          {/* Front */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 glass-card aurora-border-glow rounded-3xl p-6 flex flex-col justify-between bg-gradient-to-br from-midnight-900 via-violet-950/60 to-midnight-950"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AstralensLogo size={32} />
                <span className="font-display font-bold text-sm tracking-wider text-amber-300">
                  ASTRALENS CREDENTIAL
                </span>
              </div>
              <span className="text-xs font-mono text-teal-300">{cert.certificate_code}</span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs text-slate-400">
                Awarded to {cert.student_name} {cert.college_id ? `(${cert.college_id})` : ""}
              </p>
              <h2 className="font-display text-xl font-bold text-white leading-snug">
                {cert.course_title}
              </h2>
              <p className="text-xs text-amber-300 font-semibold">
                Score: {cert.final_score.toFixed(1)}% · {cert.constellation_name} Constellation
              </p>
              <p className="text-[11px] text-slate-300 line-clamp-2 pt-1">
                {cert.mastery_summary}
              </p>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Issued {new Date(cert.issued_at).toLocaleDateString()}</span>
              <span className="inline-flex items-center gap-1 text-violet-300">
                <RotateCw className="w-3.5 h-3.5" /> Click to flip in 3D
              </span>
            </div>
          </div>

          {/* Back */}
          <div
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
            className="absolute inset-0 glass-card rounded-3xl p-6 flex flex-col justify-between border border-amber-400/40 bg-midnight-950/90"
          >
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-widest text-teal-400 font-semibold">
                Verified Competencies & QR Proof
              </p>
              <div className="flex flex-wrap gap-1.5">
                {cert.skills_verified?.slice(0, 4).map((s) => (
                  <span key={s} className="text-[10px] px-2 py-0.5 rounded bg-violet-500/20 text-violet-200">
                    {s}
                  </span>
                ))}
              </div>
              <p className="text-xs font-mono p-2 rounded-xl bg-slate-900 border border-slate-700 break-all text-amber-300">
                {cert.verify_url}
              </p>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Signed by Academic Director</span>
              <span className="text-teal-300">Click to flip back</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        <a
          href={getApiUrl(`/api/certificates/${cert.certificate_code}/pdf`)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-teal-500"
        >
          <Download className="w-3.5 h-3.5" /> Download PDF
        </a>
        <a
          href={linkedInUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold glass-card hover:border-teal-400/50"
        >
          <Share2 className="w-3.5 h-3.5 text-sky-400" /> Share on LinkedIn
        </a>
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold glass-card"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy Verify Link"}
        </button>
        <Link
          to={`/verify/${cert.certificate_code}`}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs text-amber-300 hover:underline"
        >
          Verify Page <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
};

export const CertificatesPage: React.FC = () => {
  const [certs, setCerts] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [confetti, setConfetti] = useState(false);

  useEffect(() => {
    apiRequest<CertificateItem[]>("/api/certificates/my")
      .then((res) => {
        setCerts(res);
        if (res.length > 0) {
          setConfetti(true);
          setTimeout(() => setConfetti(false), 3000);
        }
      })
      .catch(() => setCerts([]))
      .finally(() => setLoading(false));
  }, []);

  const triggerConfetti = () => {
    setConfetti(true);
    setTimeout(() => setConfetti(false), 2600);
  };

  return (
    <div className="space-y-6">
      <StarConfetti active={confetti} />
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">My Certificates</h1>
        <p className="text-sm text-slate-400">
          Each completed constellation unlocks a signed PDF certificate with a live QR verification link.
        </p>
      </div>

      {loading ? (
        <SkeletonBlock className="h-64" />
      ) : certs.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center space-y-3">
          <Award className="w-10 h-10 mx-auto text-amber-400" />
          <h2 className="font-display text-xl font-bold">No certificates unlocked yet</h2>
          <p className="text-sm text-slate-400">
            Finish 100% of a course constellation to unlock your first certificate.
          </p>
          <Link
            to="/portal/courses"
            className="inline-block px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold"
          >
            Continue Learning
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {certs.map((c) => (
            <CertificateCard3D key={c.id} cert={c} onCelebrate={triggerConfetti} />
          ))}
        </div>
      )}
    </div>
  );
};
