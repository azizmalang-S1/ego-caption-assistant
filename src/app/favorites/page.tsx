"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { loadData, saveData } from "@/utils/storage";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import EmptyState from "@/components/ui/EmptyState";
import LoadingState from "@/components/ui/LoadingState";
import CaptionEntryCard from "@/components/library/CaptionEntryCard";
import {
  extractCaptionDate,
  extractCaptionText,
  extractCaptionType,
  isCaptionValid,
} from "@/utils/captionEntry";
import { Clock, Search, Star, Trash2 } from "@/utils/icons";

type LibraryTab = "favorites" | "history";
type ValidityFilter = "all" | "valid" | "review";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<unknown[]>([]);
  const [history, setHistory] = useState<unknown[]>([]);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<LibraryTab>("favorites");
  const [query, setQuery] = useState("");
  const [validity, setValidity] = useState<ValidityFilter>("all");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    const savedFav = loadData("caption_favorites");
    const savedHist = loadData("caption_history");
    setFavorites(Array.isArray(savedFav) ? savedFav : []);
    setHistory(Array.isArray(savedHist) ? savedHist : []);
    setReady(true);
  }, []);

  const source = tab === "favorites" ? favorites : history;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return source
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => {
        const caption = extractCaptionText(item).toLowerCase();
        if (q && !caption.includes(q)) return false;
        if (validity === "all") return true;
        const valid = isCaptionValid(item);
        if (validity === "valid") return valid === true || valid === null;
        return valid === false;
      });
  }, [source, query, validity]);

  function deleteFavorite(index: number) {
    const updated = favorites.filter((_, i) => i !== index);
    setFavorites(updated);
    saveData("caption_favorites", updated);
  }

  function deleteHistory(index: number) {
    const updated = history.filter((_, i) => i !== index);
    setHistory(updated);
    saveData("caption_history", updated);
  }

  function clearFavorites() {
    setFavorites([]);
    saveData("caption_favorites", []);
  }

  function clearHistory() {
    setHistory([]);
    saveData("caption_history", []);
  }

  async function copyCaption(text: string, index: number) {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    window.setTimeout(() => setCopiedIndex(null), 1600);
  }

  return (
    <PageShell maxWidth="6xl">
      <PageHeader
        icon={Star}
        title="Caption Library"
        description="Favorites and history for saved EGO captions."
        actions={
          source.length > 0 ? (
            <button
              type="button"
              onClick={tab === "favorites" ? clearFavorites : clearHistory}
              className="btn-danger flex items-center gap-1"
            >
              <Trash2 className="h-4 w-4" /> Clear {tab === "favorites" ? "favorites" : "history"}
            </button>
          ) : undefined
        }
      />

      {!ready ? (
        <LoadingState label="Loading library…" />
      ) : (
        <div className="space-y-5">
          {/* Tabs */}
          <div className="glass-panel relative flex gap-1 rounded-2xl p-1.5">
            {(
              [
                { id: "favorites" as const, label: "Favorites", icon: Star, count: favorites.length },
                { id: "history" as const, label: "History", icon: Clock, count: history.length },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setQuery("");
                    setValidity("all");
                  }}
                  className={`relative flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                    active
                      ? "text-white"
                      : "text-[color:var(--color-muted)] hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="library-tab"
                      className="absolute inset-0 rounded-xl bg-[color:var(--color-primary)]/25 shadow-[inset_0_0_0_1px_var(--glow-primary)]"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <item.icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{item.label}</span>
                  <span className="relative z-10 font-data text-xs text-[color:var(--color-muted)]">
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search / filter */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${tab}…`}
                className="glass-input w-full pl-10"
              />
            </div>
            <div className="flex gap-1 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] p-1">
              {(
                [
                  { id: "all" as const, label: "All" },
                  { id: "valid" as const, label: "Valid" },
                  { id: "review" as const, label: "Review" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setValidity(f.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    validity === f.id
                      ? "bg-[color:var(--color-primary)]/25 text-white"
                      : "text-[color:var(--color-muted)] hover:text-white"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {source.length === 0 ? (
            <EmptyState
              icon={tab === "favorites" ? Star : Clock}
              title={
                tab === "favorites"
                  ? "No saved captions yet"
                  : "No history yet"
              }
              description={
                tab === "favorites"
                  ? "Star captions from Caption Builder or Clip Export to collect them here."
                  : "Copy captions from annotation tools to build your recent history."
              }
              action={
                <Link href="/caption-builder" className="btn-primary px-4 py-2 text-xs">
                  Open Caption Builder
                </Link>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matches"
              description="Try a different search term or filter."
            />
          ) : (
            <div className="space-y-3">
              {filtered.map(({ item, index }) => {
                const caption = extractCaptionText(item);
                const date = extractCaptionDate(item);
                const type = extractCaptionType(item);
                return (
                  <CaptionEntryCard
                    key={`${tab}-${index}`}
                    index={index}
                    caption={caption}
                    meta={date ? `Saved: ${date}` : null}
                    badge={type}
                    valid={isCaptionValid(item)}
                    copied={copiedIndex === index}
                    removeLabel={tab === "favorites" ? "Delete" : "Delete"}
                    onCopy={() => copyCaption(caption, index)}
                    onRemove={() =>
                      tab === "favorites"
                        ? deleteFavorite(index)
                        : deleteHistory(index)
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
    </PageShell>
  );
}
