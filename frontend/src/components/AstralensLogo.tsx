import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "../context/ThemeContext";

interface AstralensLogoProps {
  size?: number;
  interactive?: boolean;
  className?: string;
}

export const AstralensLogo: React.FC<AstralensLogoProps> = ({
  size = 36,
  interactive = false,
  className = "",
}) => {
  const { reducedMotion } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!interactive || reducedMotion) {
      setOffset({ x: 0, y: 0 });
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (window.innerWidth * 0.45);
      const dy = (e.clientY - cy) / (window.innerHeight * 0.45);
      const clampedX = Math.max(-1, Math.min(1, dx)) * 10;
      const clampedY = Math.max(-1, Math.min(1, dy)) * 6;
      setOffset({ x: clampedX, y: clampedY });
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const x = Math.max(-1, Math.min(1, e.gamma / 30)) * 9;
      const y = Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * 5;
      setOffset({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("deviceorientation", handleOrientation, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("deviceorientation", handleOrientation);
    };
  }, [interactive, reducedMotion]);

  return (
    <div
      ref={containerRef}
      style={{ width: size, height: size * 0.68 }}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      aria-label="ASTRALENS eye-star emblem"
    >
      <svg
        viewBox="0 0 120 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id="astralensEyeStroke" x1="0" y1="0" x2="120" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="50%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
          <radialGradient id="astralensIrisGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="1" />
            <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.1" />
          </radialGradient>
          <filter id="astralensGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path
          d="M8 40 C28 10, 92 10, 112 40 C92 70, 28 70, 8 40 Z"
          stroke="url(#astralensEyeStroke)"
          strokeWidth="3.2"
          fill="rgba(16, 24, 54, 0.45)"
          filter={interactive ? "url(#astralensGlow)" : undefined}
        />

        <g
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px)`,
            transition: interactive ? "transform 110ms ease-out" : undefined,
          }}
        >
          <circle
            cx="60"
            cy="40"
            r="17"
            stroke="#2DD4BF"
            strokeWidth="2"
            fill="url(#astralensIrisGlow)"
            fillOpacity="0.28"
          />
          <circle cx="60" cy="40" r="11" stroke="rgba(245,158,11,0.5)" strokeWidth="1" />
          <path
            d="M60 24 C62.6 34.8, 65.2 37.4, 76 40 C65.2 42.6, 62.6 45.2, 60 56 C57.4 45.2, 54.8 42.6, 44 40 C54.8 37.4, 57.4 34.8, 60 24 Z"
            fill="#FBBF24"
            filter="url(#astralensGlow)"
          />
          <circle cx="60" cy="40" r="2.6" fill="#FFFBEB" />
        </g>
      </svg>
    </div>
  );
};
