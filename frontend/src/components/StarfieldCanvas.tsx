import React, { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  depth: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
}

interface Meteor {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export const StarfieldCanvas: React.FC<{ parallax?: boolean }> = ({ parallax = true }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme, reducedMotion } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const starCount = Math.min(135, Math.floor((width * height) / 13000));
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.18,
      r: Math.random() * 1.7 + 0.5,
      depth: Math.random() * 1.1 + 0.25,
      alpha: Math.random() * 0.7 + 0.25,
      twinkleSpeed: Math.random() * 0.015 + 0.005,
      phase: Math.random() * Math.PI * 2,
    }));

    const meteors: Meteor[] = [];
    let pointerX = -9999;
    let pointerY = -9999;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onMouseMove = (e: MouseEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!parallax || reducedMotion) return;
      targetX = (e.clientX / width - 0.5) * 42;
      targetY = (e.clientY / height - 0.5) * 30;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      mouseX += (targetX - mouseX) * 0.06;
      mouseY += (targetY - mouseY) * 0.06;
      const scrollY = parallax && !reducedMotion ? window.scrollY * 0.1 : 0;

      const rendered: { px: number; py: number }[] = [];

      for (const s of stars) {
        if (!reducedMotion) {
          s.x = (s.x + s.vx * s.depth + width) % width;
          s.y = (s.y + s.vy * s.depth + height) % height;
        }
        const twinkle = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(t * s.twinkleSpeed + s.phase);
        const px = (s.x - mouseX * s.depth + width) % width;
        const py = (s.y - mouseY * s.depth - scrollY * s.depth + height * 10) % height;
        rendered.push({ px, py });

        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle =
          theme === "dark"
            ? `rgba(226, 232, 240, ${(s.alpha * twinkle).toFixed(3)})`
            : `rgba(109, 40, 217, ${(s.alpha * 0.35 * twinkle).toFixed(3)})`;
        ctx.fill();
      }

      // Interactive constellation lines near cursor
      if (!reducedMotion && pointerX > 0) {
        for (let i = 0; i < rendered.length; i++) {
          const a = rendered[i];
          const da = Math.hypot(a.px - pointerX, a.py - pointerY);
          if (da > 165) continue;

          // Connect to cursor
          ctx.beginPath();
          ctx.moveTo(a.px, a.py);
          ctx.lineTo(pointerX, pointerY);
          ctx.strokeStyle =
            theme === "dark"
              ? `rgba(45, 212, 191, ${(0.28 * (1 - da / 165)).toFixed(3)})`
              : `rgba(139, 92, 246, ${(0.2 * (1 - da / 165)).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();

          // Connect nearby stars
          for (let j = i + 1; j < rendered.length; j++) {
            const b = rendered[j];
            const dist = Math.hypot(a.px - b.px, a.py - b.py);
            if (dist < 110) {
              ctx.beginPath();
              ctx.moveTo(a.px, a.py);
              ctx.lineTo(b.px, b.py);
              ctx.strokeStyle =
                theme === "dark"
                  ? `rgba(167, 139, 250, ${(0.22 * (1 - dist / 110)).toFixed(3)})`
                  : `rgba(20, 184, 166, ${(0.18 * (1 - dist / 110)).toFixed(3)})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }
        }
      }

      // Occasional drifting shooting stars
      if (!reducedMotion && Math.random() < 0.015 && meteors.length < 3) {
        meteors.push({
          x: Math.random() * width * 0.8,
          y: Math.random() * height * 0.35,
          len: 75 + Math.random() * 55,
          speed: 7 + Math.random() * 4,
          alpha: 0.9,
        });
      }

      for (let m = meteors.length - 1; m >= 0; m--) {
        const met = meteors[m];
        const grad = ctx.createLinearGradient(met.x, met.y, met.x - met.len, met.y - met.len * 0.45);
        grad.addColorStop(0, `rgba(251, 191, 36, ${met.alpha})`);
        grad.addColorStop(1, "rgba(45, 212, 191, 0)");
        ctx.beginPath();
        ctx.moveTo(met.x, met.y);
        ctx.lineTo(met.x - met.len, met.y - met.len * 0.45);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        met.x += met.speed;
        met.y += met.speed * 0.45;
        met.alpha -= 0.018;
        if (met.alpha <= 0) meteors.splice(m, 1);
      }

      if (!reducedMotion) {
        animId = requestAnimationFrame(draw);
      }
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [theme, parallax, reducedMotion]);

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full" />
      <div className="absolute -top-32 -left-32 w-[540px] h-[540px] rounded-full bg-violet-600/20 blur-[130px] animate-pulse" />
      <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-teal-500/15 blur-[130px]" />
      <div className="absolute -bottom-40 left-1/3 w-[520px] h-[520px] rounded-full bg-pink-500/15 blur-[130px]" />
    </div>
  );
};
