"use client";

import { motion } from "framer-motion";
import { CheckCheck, ClipboardCopy, Star, Trash2 } from "@/utils/icons";

interface CaptionEntryCardProps {
  caption: string;
  meta?: string | null;
  badge?: string | null;
  valid?: boolean | null;
  copied?: boolean;
  onCopy: () => void;
  onRemove: () => void;
  removeLabel?: string;
  index?: number;
}

/**
 * Shared favorite/history caption card — presentation only.
 */
export default function CaptionEntryCard({
  caption,
  meta,
  badge,
  valid,
  copied,
  onCopy,
  onRemove,
  removeLabel = "Remove",
  index = 0,
}: CaptionEntryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.24) }}
      className="glass-panel rounded-2xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <Star className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--color-warning)]" />
          <p className="min-w-0 font-data text-sm leading-relaxed text-[color:var(--color-data)]">
            {caption}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {badge && (
            <span className="rounded-full border border-[color:var(--glass-border)] px-2 py-0.5 font-data text-[10px] uppercase tracking-wider text-[color:var(--color-muted)]">
              {badge}
            </span>
          )}
          {valid === true && (
            <span className="rounded-full border border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/10 px-2 py-0.5 text-[10px] text-[color:var(--color-success)]">
              Valid
            </span>
          )}
          {valid === false && (
            <span className="rounded-full border border-[color:var(--color-warning)]/30 bg-[color:var(--color-warning)]/10 px-2 py-0.5 text-[10px] text-[color:var(--color-warning)]">
              Review
            </span>
          )}
        </div>
      </div>

      {meta && (
        <p className="mt-2 pl-5 text-xs text-[color:var(--color-muted)]">{meta}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2 pl-0 sm:pl-5">
        <button
          type="button"
          onClick={onCopy}
          className="btn-primary flex items-center gap-1 px-3 py-2 text-sm"
        >
          {copied ? (
            <>
              <CheckCheck className="h-4 w-4" /> Copied
            </>
          ) : (
            <>
              <ClipboardCopy className="h-4 w-4" /> Copy
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="btn-danger flex items-center gap-1 px-3 py-2 text-sm"
        >
          <Trash2 className="h-4 w-4" /> {removeLabel}
        </button>
      </div>
    </motion.div>
  );
}
