"use client";

import { useState, useEffect } from "react";
import { loadData, saveData } from "@/utils/storage";
import { ClipboardList, Check, XCircle } from "@/utils/icons";

interface CaptionUsage {
  caption: string;
  count: number;
}

const STORAGE_KEY = "caption_usage_tracker";

export default function UseCaptionTracker({ caption }: { caption: string }) {
  const [usage, setUsage] = useState<CaptionUsage[]>([]);
  const maxUses = 3;

  useEffect(() => {
    const saved = loadData(STORAGE_KEY) as CaptionUsage[] | null;
    if (saved) setUsage(saved);
  }, []);

  useEffect(() => {
    saveData(STORAGE_KEY, usage);
  }, [usage]);

  const currentUsage = usage.find((u) => u.caption === caption);
  const usedCount = currentUsage?.count ?? 0;
  const reachedLimit = usedCount >= maxUses;

  function handleUse() {
    if (!caption || reachedLimit) return;

    setUsage((prev) => {
      const existing = prev.find((u) => u.caption === caption);
      if (existing) {
        return prev.map((u) =>
          u.caption === caption ? { ...u, count: u.count + 1 } : u
        );
      }
      return [...prev, { caption, count: 1 }];
    });
  }

  function handleReset() {
    setUsage((prev) => prev.filter((u) => u.caption !== caption));
  }

  if (!caption) return null;

  return (
    <div className="glass-panel rounded-xl p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-1 text-sm font-semibold text-white">
            <ClipboardList className="h-4 w-4 text-[color:var(--color-accent)]" />{" "}
            Use Caption
          </h3>
          <p className="mt-0.5 text-xs text-[color:var(--color-muted)]">
            Use this caption in your annotation
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                step <= usedCount
                  ? step === maxUses
                    ? "bg-[color:var(--color-success)] text-white shadow-[0_0_12px_var(--color-success)]"
                    : "bg-[color:var(--color-primary)]/80 text-white"
                  : "border border-[color:var(--glass-border)] text-[color:var(--color-muted)]"
              }`}
            >
              {step <= usedCount ? <Check className="h-4 w-4" /> : step}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={handleUse}
          disabled={reachedLimit || !caption}
          className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${
            reachedLimit
              ? "cursor-not-allowed bg-[color:var(--glass-fill)] text-[color:var(--color-muted)]"
              : "btn-primary"
          }`}
        >
          {reachedLimit ? (
            <>
              <XCircle className="mr-1 inline h-4 w-4" /> Limit Reached
            </>
          ) : usedCount === 0 ? (
            "Use This Caption"
          ) : usedCount === 1 ? (
            "Use Again (2/3)"
          ) : usedCount === 2 ? (
            "Use Again (3/3)"
          ) : (
            ""
          )}
        </button>

        {usedCount > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="btn-ghost px-4 py-2.5 text-xs"
          >
            Reset
          </button>
        )}
      </div>

      {reachedLimit && (
        <div className="mt-3 rounded-lg border border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/10 px-3 py-2 text-xs text-[color:var(--color-warning)]">
          Caption limit reached. Create a new variation.
        </div>
      )}
    </div>
  );
}
