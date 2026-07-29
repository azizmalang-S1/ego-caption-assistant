"use client";

import { motion } from "framer-motion";
import UseCaptionTracker from "./UseCaptionTracker";
import CaptionIntelligence from "./CaptionIntelligence";
import {
  CheckCheck,
  ClipboardCopy,
  FileText,
  Star,
} from "@/utils/icons";

interface Action {
  id: number;
  verb: string;
  object: string;
  color: string;
  hand: string;
  reference: string;
  location: string;
}

interface LivePreviewPanelProps {
  actions: Action[];
  caption: string;
  copied: boolean;
  onCopy: () => void;
  onFavorite: () => void;
  onApplyLocation: (actionId: number, location: string) => void;
  onSuggestNextVerb: (verb: string) => void;
}

function StatChip({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-2 py-1">
      <p className="font-data text-[8px] uppercase tracking-wider text-[color:var(--color-muted)]">
        {label}
      </p>
      <p
        className={`truncate text-[11px] font-medium capitalize ${
          accent ? "text-[color:var(--color-accent)]" : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

/**
 * Live Preview command-center column — caption + suggestions + actions.
 */
export default function LivePreviewPanel({
  actions,
  caption,
  copied,
  onCopy,
  onFavorite,
  onApplyLocation,
  onSuggestNextVerb,
}: LivePreviewPanelProps) {
  const primary = actions[0];

  return (
    <div className="glass-panel-elevated workspace-zone flex h-full min-h-0 flex-col overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold text-white">
          <FileText className="h-4 w-4 text-[color:var(--color-workspace)]" /> Live
          Preview
          <span className="rounded-full border border-[color:var(--color-workspace)]/40 bg-[color:var(--color-workspace)]/10 px-2 py-0.5 font-data text-[9px] uppercase tracking-wider text-[color:var(--color-workspace)]">
            Zone
          </span>
        </h2>
        {caption && (
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--color-accent)] opacity-40" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[color:var(--color-accent)]" />
          </span>
        )}
      </div>

      <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
        {primary && (primary.verb || primary.object) ? (
          <div className="grid grid-cols-2 gap-1.5">
            {primary.verb && (
              <StatChip label="Verb" value={primary.verb} accent />
            )}
            {primary.object && (
              <StatChip
                label="Object"
                value={
                  primary.color
                    ? `${primary.color} ${primary.object}`
                    : primary.object
                }
              />
            )}
            {primary.hand && <StatChip label="Hand" value={primary.hand} />}
            {primary.location && (
              <StatChip label="Destination" value={primary.location} />
            )}
          </div>
        ) : null}

        <div>
          <p className="font-data text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)]">
            Generated caption
          </p>
          <motion.div
            key={caption || "empty"}
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            className="glass-panel-inset mt-1.5 min-h-[4.5rem] rounded-xl p-3"
          >
            <p
              className={`font-data text-sm leading-relaxed ${
                caption
                  ? "text-[color:var(--color-data)]"
                  : "text-[color:var(--color-muted)]"
              }`}
            >
              {caption || "Your caption will appear here…"}
            </p>
          </motion.div>
        </div>

        <CaptionIntelligence
          actions={actions}
          caption={caption}
          onApplyLocation={onApplyLocation}
          onSuggestNextVerb={onSuggestNextVerb}
        />
      </div>

      <div className="mt-3 shrink-0 space-y-2 border-t border-[color:var(--glass-border)] pt-3">
        <div className="flex gap-2">
          <motion.button
            type="button"
            onClick={onCopy}
            disabled={!caption}
            whileTap={{ scale: 0.98 }}
            className="btn-primary flex flex-1 items-center justify-center gap-1 py-2.5 text-sm disabled:opacity-40"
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
          </motion.button>
          <button
            type="button"
            onClick={onFavorite}
            disabled={!caption}
            className="btn-ghost flex items-center justify-center gap-1 px-3 py-2.5 text-sm disabled:opacity-40"
          >
            <Star className="h-4 w-4" /> Favorite
          </button>
        </div>
        <UseCaptionTracker caption={caption} />
      </div>
    </div>
  );
}
