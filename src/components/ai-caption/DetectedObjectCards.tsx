"use client";

import { motion } from "framer-motion";
import type { DetectedObject } from "@/types/ai";
import { CheckCircle, Search } from "@/utils/icons";

interface DetectedObjectCardsProps {
  objects: DetectedObject[];
  selected: DetectedObject | null;
  onSelect: (obj: DetectedObject) => void;
}

function confidenceTone(confidence: number): string {
  if (confidence >= 0.7) return "text-[color:var(--color-success)]";
  if (confidence >= 0.4) return "text-[color:var(--color-warning)]";
  return "text-[color:var(--color-error)]";
}

function confidenceBar(confidence: number): string {
  if (confidence >= 0.7) return "bg-[color:var(--color-success)]";
  if (confidence >= 0.4) return "bg-[color:var(--color-warning)]";
  return "bg-[color:var(--color-error)]";
}

/**
 * Detected object cards with color swatch + confidence — presentation only.
 */
export default function DetectedObjectCards({
  objects,
  selected,
  onSelect,
}: DetectedObjectCardsProps) {
  if (objects.length === 0) return null;

  return (
    <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold text-white">
          <Search className="h-4 w-4 text-[color:var(--color-accent)]" /> Detected
          objects
        </h2>
        <span className="font-data text-xs text-[color:var(--color-muted)]">
          {objects.length} found
        </span>
      </div>
      <p className="mt-1 text-xs text-[color:var(--color-muted)]">
        Tap a card to target caption generation. Color and confidence come from
        vision analysis.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {objects.map((obj, i) => {
          const active = selected === obj;
          const pct = Math.round(obj.confidence * 100);
          return (
            <motion.button
              key={`${obj.label}-${i}-${obj.bbox.x}`}
              type="button"
              onClick={() => onSelect(obj)}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-[color:var(--color-primary)]/50 bg-[color:var(--color-primary)]/15 shadow-[inset_0_0_0_1px_var(--glow-primary)]"
                  : "border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] hover:border-[color:var(--glass-border-hover)]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-8 w-8 shrink-0 rounded-full border border-[color:var(--glass-border)] shadow-inner"
                    style={{
                      backgroundColor: obj.color || "transparent",
                      backgroundImage: obj.color
                        ? undefined
                        : "linear-gradient(135deg, #334155, #1e293b)",
                    }}
                    title={obj.color || "unknown color"}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {obj.matchedObject || obj.label}
                    </p>
                    <p className="mt-0.5 truncate font-data text-[10px] text-[color:var(--color-muted)]">
                      Raw: {obj.label}
                      {obj.position ? ` · ${obj.position}` : ""}
                    </p>
                  </div>
                </div>
                {active && (
                  <CheckCircle className="h-4 w-4 shrink-0 text-[color:var(--color-primary-light)]" />
                )}
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
                    Confidence
                  </span>
                  <span className={`font-data text-xs font-medium ${confidenceTone(obj.confidence)}`}>
                    {pct}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[color:var(--glass-fill)]">
                  <div
                    className={`h-full rounded-full ${confidenceBar(obj.confidence)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-full border border-[color:var(--glass-border)] px-2 py-0.5 text-[10px] capitalize text-[color:var(--color-muted)]">
                  Color: {obj.color || "unknown"}
                </span>
                {obj.matchedObject ? (
                  <span className="rounded-full border border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/10 px-2 py-0.5 text-[10px] text-[color:var(--color-success)]">
                    In library
                  </span>
                ) : (
                  <span className="rounded-full border border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/10 px-2 py-0.5 text-[10px] text-[color:var(--color-warning)]">
                    Not in library
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
