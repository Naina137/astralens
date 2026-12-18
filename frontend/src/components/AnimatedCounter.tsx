import React, { useEffect, useState } from "react";
import { useTheme } from "../context/ThemeContext";

export const AnimatedCounter: React.FC<{
  value: number;
  suffix?: string;
  decimals?: number;
}> = ({ value, suffix = "", decimals = 0 }) => {
  const { reducedMotion } = useTheme();
  const [display, setDisplay] = useState<number>(reducedMotion ? value : 0);

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(value);
      return;
    }
    const start = 0;
    const duration = 700;
    const startTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + (value - start) * eased);
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reducedMotion]);

  return (
    <span>
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
};
