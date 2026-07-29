"use client";

import { motion } from "framer-motion";
import { Activity, Bot, CheckCircle, Sparkles } from "@/utils/icons";

type AnalysisPhase = "idle" | "analyzing" | "ready" | "empty";

interface AIAnalysisPanelProps {
  phase: AnalysisPhase;
  objectCount: number;
  modelHint?: string;
}

/**
 * AI analysis status strip — presentation only.
 */
export default function AIAnalysisPanel({
  phase,
  objectCount,
  modelHint,
}: AIAnalysisPanelProps) {
  const copy =
    phase === "analyzing"
      ? {
          title: "Running vision analysis",
          detail: "Detecting objects, dominant colors, and frame positions…",
          tone: "accent" as const,
        }
      : phase === "ready"
        ? {
            title: "Analysis complete",
            detail: `${objectCount} object${objectCount === 1 ? "" : "s"} detected. Select one to build captions.`,
            tone: "success" as const,
          }
        : phase === "empty"
          ? {
              title: "No objects found",
              detail: "Try another frame with clearer, closer objects.",
              tone: "warning" as const,
            }
          : {
              title: "Waiting for image",
              detail: "Upload a frame to start AI vision analysis.",
              tone: "muted" as const,
            };

  return (
    <motion.div
      layout
      className="glass-panel rounded-2xl p-5"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[color:var(--glass-border)] ${
            copy.tone === "success"
              ? "text-[color:var(--color-success)]"
              : copy.tone === "accent"
                ? "text-[color:var(--color-accent)]"
                : copy.tone === "warning"
                  ? "text-[color:var(--color-warning)]"
                  : "text-[color:var(--color-muted)]"
          }`}
        >
          {phase === "analyzing" ? (
            <Activity className="h-5 w-5 animate-pulse" />
          ) : phase === "ready" ? (
            <CheckCircle className="h-5 w-5" />
          ) : (
            <Bot className="h-5 w-5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-data text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)]">
            AI analysis
          </p>
          <h3 className="mt-0.5 text-sm font-semibold text-white">{copy.title}</h3>
          <p className="mt-1 text-xs text-[color:var(--color-muted)]">{copy.detail}</p>
          {modelHint && (
            <p className="mt-2 flex items-center gap-1 text-[11px] text-[color:var(--color-accent)]">
              <Sparkles className="h-3 w-3" /> {modelHint}
            </p>
          )}
        </div>
        {phase === "analyzing" && (
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[color:var(--color-accent)] border-t-transparent" />
        )}
      </div>
    </motion.div>
  );
}
