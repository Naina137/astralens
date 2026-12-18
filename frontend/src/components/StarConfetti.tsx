import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";

export const StarConfetti: React.FC<{ active: boolean }> = ({ active }) => {
  const { reducedMotion } = useTheme();

  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        delay: (i % 7) * 0.08,
        duration: 1.8 + (i % 5) * 0.35,
        size: 10 + (i % 4) * 5,
        color: ["#FBBF24", "#2DD4BF", "#A78BFA", "#F472B6"][i % 4],
        drift: ((i % 2 === 0 ? 1 : -1) * (20 + (i % 6) * 14)),
      })),
    []
  );

  if (!active || reducedMotion) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((p) => (
        <motion.svg
          key={p.id}
          viewBox="0 0 24 24"
          width={p.size}
          height={p.size}
          style={{ left: p.left, top: -24, position: "absolute" }}
          initial={{ y: -20, x: 0, opacity: 1, rotate: 0, scale: 0.6 }}
          animate={{
            y: "105vh",
            x: p.drift,
            opacity: [1, 1, 0],
            rotate: 360,
            scale: [0.8, 1.15, 0.7],
          }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
        >
          <path
            d="M12 2 C13.5 8.5, 15.5 10.5, 22 12 C15.5 13.5, 13.5 15.5, 12 22 C10.5 15.5, 8.5 13.5, 2 12 C8.5 10.5, 10.5 8.5, 12 2 Z"
            fill={p.color}
          />
        </motion.svg>
      ))}
    </div>
  );
};
