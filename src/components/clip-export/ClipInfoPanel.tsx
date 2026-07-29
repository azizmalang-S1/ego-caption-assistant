"use client";

import { Film, Clock, FileText, MapPin } from "@/utils/icons";

interface ClipInfoPanelProps {
  title: string;
  environment: string;
  durationSec: number;
  environmentOptions: string[];
  onTitleChange: (value: string) => void;
  onEnvironmentChange: (value: string) => void;
  onDurationChange: (value: number) => void;
}

/**
 * Compact clip metadata row — presentation only.
 */
export default function ClipInfoPanel({
  title,
  environment,
  durationSec,
  environmentOptions,
  onTitleChange,
  onEnvironmentChange,
  onDurationChange,
}: ClipInfoPanelProps) {
  return (
    <div className="glass-panel flex shrink-0 flex-wrap items-end gap-2 rounded-xl px-3 py-2">
      <div className="flex min-w-[10rem] flex-1 flex-col gap-0.5">
        <label className="flex items-center gap-1 font-data text-[9px] uppercase tracking-wider text-[color:var(--color-muted)]">
          <FileText className="h-3 w-3" /> Title
        </label>
        <input
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Clip title"
          className="glass-input w-full py-1.5 text-sm"
        />
      </div>
      <div className="flex min-w-[8rem] flex-col gap-0.5">
        <label className="flex items-center gap-1 font-data text-[9px] uppercase tracking-wider text-[color:var(--color-muted)]">
          <MapPin className="h-3 w-3" /> Env
        </label>
        <select
          value={environment}
          onChange={(e) => onEnvironmentChange(e.target.value)}
          className="glass-input w-full py-1.5 text-sm capitalize"
        >
          <option value="">Detect</option>
          {environmentOptions.map((env) => (
            <option key={env} value={env} className="capitalize">
              {env}
            </option>
          ))}
        </select>
      </div>
      <div className="flex w-24 flex-col gap-0.5">
        <label className="flex items-center gap-1 font-data text-[9px] uppercase tracking-wider text-[color:var(--color-muted)]">
          <Clock className="h-3 w-3" /> Sec
        </label>
        <input
          type="number"
          min={0}
          step={1}
          value={durationSec || ""}
          onChange={(e) =>
            onDurationChange(Math.max(0, Number(e.target.value) || 0))
          }
          placeholder="0"
          className="glass-input w-full py-1.5 font-data text-sm"
        />
      </div>
      <Film className="mb-2 hidden h-4 w-4 text-[color:var(--color-accent)] sm:block" />
    </div>
  );
}
