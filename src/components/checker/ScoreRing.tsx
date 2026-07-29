"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  /** Hide Excellent / Needs Work badge (saves vertical space) */
  showLabel?: boolean;
  className?: string;
}

function scoreColor(score: number): string {
  if (score >= 80) return "var(--color-success)";
  if (score >= 40) return "var(--color-warning)";
  return "var(--color-error)";
}

function scoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 40) return "Needs Work";
  return "Critical";
}

/**
 * Circular score gauge — presentation only.
 * Animates stroke from existing score value; does not compute scores.
 */
export default function ScoreRing({
  score,
  size = 140,
  strokeWidth = 10,
  showLabel = true,
  className = "",
}: ScoreRingProps) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(prefersReducedMotion ? score : 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const color = scoreColor(clamped);
  const numberClass =
    size < 72 ? "text-lg" : size < 96 ? "text-xl" : size < 120 ? "text-2xl" : "text-3xl";
  const unitClass = size < 96 ? "text-[8px]" : "text-[10px]";

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplay(clamped);
      return;
    }

    setDisplay(0);
    const start = performance.now();
    const duration = 600;
    let frame = 0;

    function tick(now: number) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(clamped * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [clamped, prefersReducedMotion]);

  const offset = circumference - (display / 100) * circumference;

  return (
    <div
      className={`flex flex-col items-center ${showLabel ? "gap-2 sm:gap-3" : "gap-0"} ${className}`.trim()}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              filter: `drop-shadow(0 0 8px ${color})`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-data font-bold tabular-nums ${numberClass}`}
            style={{ color }}
          >
            {display}
          </span>
          <span
            className={`font-data uppercase tracking-widest text-[color:var(--color-muted)] ${unitClass}`}
          >
            / 100
          </span>
        </div>
      </div>
      {showLabel && (
        <span
          className="rounded-full border px-3 py-1 font-data text-[11px] font-medium uppercase tracking-wider"
          style={{
            color,
            borderColor: `color-mix(in srgb, ${color} 40%, transparent)`,
            background: `color-mix(in srgb, ${color} 12%, transparent)`,
          }}
        >
          {scoreLabel(clamped)}
        </span>
      )}
    </div>
  );
}
