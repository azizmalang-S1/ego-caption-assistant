"use client";

import { useMemo, useState } from "react";
import { Clock, Search } from "@/utils/icons";
import CaptionEntryCard from "@/components/library/CaptionEntryCard";
import EmptyState from "@/components/ui/EmptyState";

interface CaptionHistoryProps {
  captions: string[];
  onCopy: (caption: string) => void;
  onDelete: (index: number) => void;
}

export default function CaptionHistory({
  captions,
  onCopy,
  onDelete,
}: CaptionHistoryProps) {
  const [query, setQuery] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return captions
      .map((caption, index) => ({ caption, index }))
      .filter(({ caption }) =>
        q ? caption.toLowerCase().includes(q) : true
      );
  }, [captions, query]);

  return (
    <div className="rounded-xl p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-base font-semibold text-white">
        <Clock className="h-4 w-4 text-[color:var(--color-accent)]" /> Caption
        History
      </h2>

      {captions.length > 0 && (
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[color:var(--color-muted)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter history…"
            className="glass-input w-full py-2 pl-9 text-sm"
          />
        </div>
      )}

      <div className="mt-4 space-y-3">
        {captions.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No saved captions yet"
            description="Copy a caption to add it to history."
            className="py-8"
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matches"
            description="Try a different filter."
            className="py-8"
          />
        ) : (
          filtered.map(({ caption, index }) => (
            <CaptionEntryCard
              key={index}
              index={index}
              caption={caption}
              copied={copiedIndex === index}
              removeLabel="Delete"
              onCopy={() => {
                onCopy(caption);
                setCopiedIndex(index);
                window.setTimeout(() => setCopiedIndex(null), 1600);
              }}
              onRemove={() => onDelete(index)}
            />
          ))
        )}
      </div>
    </div>
  );
}
