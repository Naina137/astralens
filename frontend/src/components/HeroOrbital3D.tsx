import React, { useState } from "react";
import { motion } from "framer-motion";
import { Award, MessageCircle, Trophy } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { AstralensLogo } from "./AstralensLogo";

export const HeroOrbital3D: React.FC = () => {
  const { reducedMotion } = useTheme();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 18, ry: px * 18 });
  };

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className="relative w-full max-w-[440px] h-[390px] mx-auto flex items-center justify-center select-none"
      style={{ perspective: "1200px" }}
    >
      <div
        className="relative w-full h-full flex items-center justify-center transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Ambient 3D Halo */}
        <div
          className="absolute w-72 h-72 rounded-full bg-gradient-to-tr from-violet-600/30 via-teal-400/20 to-pink-500/30 blur-2xl"
          style={{ transform: "translateZ(-60px)" }}
        />

        {/* Rotating 3D Outer Orbital Ring */}
        <motion.div
          animate={reducedMotion ? undefined : { rotateZ: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          className="absolute w-80 h-80 rounded-full border border-violet-400/40 shadow-[0_0_30px_rgba(139,92,246,0.25)]"
          style={{ transform: "rotateX(68deg) rotateY(-12deg)" }}
        >
          <span className="absolute -top-1.5 left-1/2 w-3 h-3 rounded-full bg-teal-300 shadow-[0_0_12px_#2dd4bf]" />
        </motion.div>

        {/* Rotating 3D Inner Orbital Ring */}
        <motion.div
          animate={reducedMotion ? undefined : { rotateZ: -360 }}
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
          className="absolute w-64 h-64 rounded-full border border-teal-400/45 border-dashed"
          style={{ transform: "rotateX(62deg) rotateY(22deg)" }}
        >
          <span className="absolute -bottom-1.5 left-1/2 w-3 h-3 rounded-full bg-amber-300 shadow-[0_0_14px_#fbbf24]" />
        </motion.div>

        {/* Center 3D Glass Core with Interactive Eye-Star Lens */}
        <div
          className="relative glass-card aurora-border-glow rounded-3xl px-10 py-9 flex flex-col items-center text-center shadow-2xl"
          style={{ transform: "translateZ(36px)" }}
        >
          <AstralensLogo size={185} interactive />
          <p className="mt-4 font-display text-xs tracking-[0.26em] uppercase text-teal-300 font-semibold">
            ASTRALENS OBSERVATORY
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Move cursor to steer the 3D lens</p>
        </div>

        {/* Floating 3D Telemetry Card: Rank */}
        <motion.div
          animate={reducedMotion ? undefined : { y: [-6, 6, -6] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-3 -left-2 sm:left-0 glass-card rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 border border-amber-400/40 shadow-gold"
          style={{ transform: "translateZ(68px)" }}
        >
          <Trophy className="w-4 h-4 text-amber-300" />
          <div className="text-left">
            <p className="text-[10px] uppercase text-slate-400">Exam Rank</p>
            <p className="font-display text-xs font-bold text-amber-300">#1 · Top 5%</p>
          </div>
        </motion.div>

        {/* Floating 3D Telemetry Card: Live Doubt Room */}
        <motion.div
          animate={reducedMotion ? undefined : { y: [6, -6, 6] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-6 -left-2 sm:left-2 glass-card rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 border border-teal-400/40"
          style={{ transform: "translateZ(78px)" }}
        >
          <MessageCircle className="w-4 h-4 text-teal-300" />
          <div className="text-left">
            <p className="text-[10px] uppercase text-slate-400">Doubt Session</p>
            <p className="font-display text-xs font-bold text-teal-300">Mentor LIVE</p>
          </div>
        </motion.div>

        {/* Floating 3D Telemetry Card: Verified ID */}
        <motion.div
          animate={reducedMotion ? undefined : { y: [-5, 7, -5] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-12 -right-2 sm:right-0 glass-card rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 border border-violet-400/40"
          style={{ transform: "translateZ(64px)" }}
        >
          <Award className="w-4 h-4 text-violet-300" />
          <div className="text-left">
            <p className="text-[10px] uppercase text-slate-400">Credential</p>
            <p className="font-display text-xs font-bold text-violet-200">QR Verified</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
