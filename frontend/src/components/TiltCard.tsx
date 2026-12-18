import React, { useRef, useState } from "react";
import { useTheme } from "../context/ThemeContext";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const TiltCard: React.FC<TiltCardProps> = ({ children, className = "", onClick }) => {
  const { reducedMotion } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const [shine, setShine] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 16;
    const rotateX = (0.5 - py) * 16;

    setStyle({
      transform: `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px) scale(1.015)`,
      transformStyle: "preserve-3d",
      transition: "transform 80ms ease-out",
    });
    setShine({ x: px * 100, y: py * 100, opacity: 0.24 });
  };

  const handleLeave = () => {
    setStyle({
      transform: "perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)",
      transformStyle: "preserve-3d",
      transition: "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
    });
    setShine((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={style}
      className={`relative overflow-hidden will-change-transform ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: shine.opacity,
          background: `radial-gradient(circle at ${shine.x}% ${shine.y}%, rgba(255,255,255,0.7), rgba(45,212,191,0.25) 35%, transparent 65%)`,
        }}
      />
      <div style={{ transform: "translateZ(18px)" }} className="h-full flex flex-col justify-between">
        {children}
      </div>
    </div>
  );
};
