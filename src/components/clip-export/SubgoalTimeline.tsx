"use client";

import { AnimatePresence } from "framer-motion";
import { PlusCircle, Rocket } from "@/utils/icons";
import SubgoalCard, {
  type SubgoalDraft,
  type SubgoalWarning,
} from "./SubgoalCard";

interface SubgoalTimelineProps {
  subgoals: SubgoalDraft[];
  warningsById: Record<number, SubgoalWarning[]>;
  onChange: (
    id: number,
    patch: Partial<Pick<SubgoalDraft, "caption" | "durationSec">>
  ) => void;
  onRemove: (id: number) => void;
  onAdd: () => void;
  canAdd: boolean;
}

/**
 * Vertical annotation timeline of subgoal cards.
 */
export default function SubgoalTimeline({
  subgoals,
  warningsById,
  onChange,
  onRemove,
  onAdd,
  canAdd,
}: SubgoalTimelineProps) {
  return (
    <div className="glass-panel-elevated workspace-zone flex h-full min-h-0 flex-col overflow-hidden rounded-2xl p-3 sm:p-4">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Rocket className="h-3.5 w-3.5 text-[color:var(--color-workspace)]" />{" "}
            Timeline
            <span className="rounded-full border border-[color:var(--color-workspace)]/40 bg-[color:var(--color-workspace)]/10 px-1.5 py-0.5 font-data text-[8px] uppercase tracking-wider text-[color:var(--color-workspace)]">
              Zone
            </span>
          </h2>
          <p className="mt-0.5 text-[11px] text-[color:var(--color-muted)]">
            Hand-level actions for this clip.
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          disabled={!canAdd}
          className="btn-ghost flex items-center gap-1 px-3 py-2 text-xs disabled:opacity-40"
        >
          <PlusCircle className="h-3.5 w-3.5" /> Add
        </button>
      </div>

      {subgoals.length === 0 ? (
        <div className="mt-4 flex min-h-[120px] flex-col items-center justify-center rounded-2xl border border-dashed border-[color:var(--glass-border)] px-4 text-center">
          <p className="text-sm text-[color:var(--color-muted)]">
            No subgoals yet — add cards to build a timeline.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="btn-primary mt-3 flex items-center gap-1 px-4 py-2 text-xs"
          >
            <PlusCircle className="h-3.5 w-3.5" /> Add first subgoal
          </button>
        </div>
      ) : (
        <div className="relative mt-5 space-y-4 pl-4">
          <div
            className="absolute bottom-3 left-[7px] top-3 w-px bg-gradient-to-b from-[color:var(--color-primary)]/50 via-[color:var(--glass-border)] to-transparent"
            aria-hidden
          />
          <AnimatePresence initial={false}>
            {subgoals.map((sg, i) => (
              <div key={sg.id} className="relative">
                <span
                  className="absolute -left-4 top-5 h-2.5 w-2.5 rounded-full border-2 border-[color:var(--color-primary-light)] bg-[color:var(--color-background)]"
                  aria-hidden
                />
                <SubgoalCard
                  index={i}
                  total={subgoals.length}
                  subgoal={sg}
                  warnings={warningsById[sg.id] || []}
                  onChange={onChange}
                  onRemove={onRemove}
                />
              </div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
