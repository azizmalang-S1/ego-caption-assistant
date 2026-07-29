"use client";

import { useState, useEffect } from "react";
import { loadData, saveData } from "@/utils/storage";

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
    <div className="rounded-2xl border border-zinc-700 bg-zinc-900/60 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">📋 Use Caption</h3>
          <p className="mt-0.5 text-xs text-zinc-500">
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
                    ? "bg-emerald-600 text-white"
                    : "bg-emerald-600/70 text-white"
                  : "border border-zinc-600 text-zinc-500"
              }`}
            >
              {step <= usedCount ? "✓" : step}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={handleUse}
          disabled={reachedLimit || !caption}
          className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${
            reachedLimit
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              : "bg-emerald-600 text-white hover:bg-emerald-700"
          }`}
        >
          {reachedLimit
            ? "❌ Limit Reached"
            : usedCount === 0
            ? "Use This Caption"
            : usedCount === 1
            ? "Use Again (2/3)"
            : usedCount === 2
            ? "Use Again (3/3)"
            : ""}
        </button>

        {usedCount > 0 && (
          <button
            onClick={handleReset}
            className="rounded-xl border border-zinc-700 px-4 py-2.5 text-xs text-zinc-400 hover:text-white"
          >
            Reset
          </button>
        )}
      </div>

      {reachedLimit && (
        <div className="mt-3 rounded-lg bg-yellow-900/30 px-3 py-2 text-xs text-yellow-300">
          Caption limit reached. Create a new variation.
        </div>
      )}
    </div>
  );
}
