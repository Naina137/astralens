import React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import type { ConstellationStar } from "../types";

interface ConstellationProgressProps {
  stars: ConstellationStar[];
  constellationName?: string;
  progressPct: number;
  height?: number;
  onStarClick?: (star: ConstellationStar) => void;
}

export const ConstellationProgress: React.FC<ConstellationProgressProps> = ({
  stars,
  constellationName,
  progressPct,
  height = 120,
  onStarClick,
}) => {
  const { reducedMotion } = useTheme();
  const isComplete = progressPct >= 100;

  if (!stars || stars.length === 0) {
    return null;
  }

  return (
    <div
      className={`relative w-full rounded-xl overflow-hidden border transition-colors ${
        isComplete
          ? "border-amber-400/50 bg-gradient-to-br from-amber-500/10 via-violet-500/10 to-teal-500/10"
          : "border-slate-700/30 dark:border-slate-700/50 bg-slate-950/35 dark:bg-midnight-950/60"
      }`}
      style={{ height }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        <defs>
          <linearGradient id="constellationLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="50%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        </defs>

        {/* Connecting lines between consecutive stars */}
        {stars.slice(0, -1).map((star, idx) => {
          const next = stars[idx + 1];
          const lit = star.completed && next.completed;
          return (
            <motion.line
              key={`${star.id}-${next.id}`}
              x1={star.x}
              y1={star.y}
              x2={next.x}
              y2={next.y}
              stroke={lit ? "url(#constellationLine)" : "rgba(148, 163, 184, 0.22)"}
              strokeWidth={lit ? 1.5 : 0.8}
              strokeDasharray={lit ? undefined : "2 2"}
              initial={reducedMotion ? undefined : { opacity: 0 }}
              animate={reducedMotion ? undefined : { opacity: 1 }}
              transition={{ duration: 0.6, delay: idx * 0.08 }}
            />
          );
        })}
      </svg>

      {/* Interactive star nodes positioned cleanly with CSS so they remain crisp circles */}
      {stars.map((star, idx) => (
        <motion.button
          key={star.id}
          type="button"
          title={`${idx + 1}. ${star.title} ${star.completed ? "(Lit)" : "(Unlit)"}`}
          onClick={() => onStarClick?.(star)}
          initial={reducedMotion ? undefined : { scale: 0.7, opacity: 0 }}
          animate={
            reducedMotion
              ? undefined
              : isComplete
              ? { scale: [1, 1.25, 1], opacity: 1 }
              : { scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.45, delay: idx * 0.07 }}
          style={{ left: `${star.x}%`, top: `${star.y}%` }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none`}
        >
          <span
            className={`block rounded-full transition-all duration-300 ${
              star.completed
                ? isComplete
                  ? "w-3.5 h-3.5 bg-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.95)] ring-2 ring-amber-400/50"
                  : "w-3 h-3 bg-teal-300 shadow-[0_0_10px_rgba(45,212,191,0.9)] ring-2 ring-violet-400/40"
                : "w-2.5 h-2.5 bg-slate-500/60 hover:bg-violet-400/70"
            }`}
          />
        </motion.button>
      ))}

      {/* Subtle constellation label */}
      <div className="absolute bottom-1.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] pointer-events-none">
        <span className="text-slate-400 font-medium tracking-wide">
          {constellationName ? `${constellationName} Constellation` : "Star Map"}
        </span>
        {isComplete && (
          <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
            <Sparkles className="w-3 h-3" /> Constellation complete
          </span>
        )}
      </div>
    </div>
  );
};
