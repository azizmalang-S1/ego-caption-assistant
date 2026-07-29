"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Search, Star, Zap } from "@/utils/icons";

export interface LibraryItem {
  id: string;
  label: string;
  category: string;
}

interface SmartLibraryComboboxProps {
  label: string;
  value: string;
  placeholder: string;
  items: LibraryItem[];
  categories: readonly string[];
  favorites: string[];
  recent: string[];
  onSelect: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  suggestionIds?: string[];
  emptyMessage?: string;
}

function chipClass(active: boolean) {
  return `px-2.5 py-1 text-xs rounded-full border transition ${
    active
      ? "border-[color:var(--color-primary)] bg-[color:var(--color-primary)]/20 text-[color:var(--color-primary-light)]"
      : "border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] text-[color:var(--color-muted)] hover:text-white"
  }`;
}

function FastChip({
  id,
  selected,
  onSelect,
  tone = "default",
}: {
  id: string;
  selected: boolean;
  onSelect: (id: string) => void;
  tone?: "default" | "accent" | "favorite";
}) {
  const toneClass =
    tone === "favorite"
      ? selected
        ? "border-yellow-400/50 bg-yellow-400/10 text-yellow-300"
        : "border-[color:var(--glass-border)] text-[color:var(--color-muted)] hover:text-yellow-300"
      : tone === "accent"
        ? selected
          ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent)]/15 text-[color:var(--color-accent)]"
          : "border-[color:var(--glass-border)] text-[color:var(--color-muted)] hover:text-[color:var(--color-accent)]"
        : selected
          ? "border-[color:var(--color-primary)] bg-[color:var(--color-primary)]/15 text-[color:var(--color-primary-light)]"
          : "border-[color:var(--glass-border)] text-[color:var(--color-muted)] hover:text-white";

  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      className={`rounded-full border px-2.5 py-0.5 text-xs transition ${toneClass}`}
    >
      {id}
    </button>
  );
}

function normalizeSearchText(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

/**
 * Case-insensitive name match with priority rank:
 * 0 = exact, 1 = starts with, 2 = contains. null = no match.
 */
function rankNameMatch(name: string, query: string): number | null {
  const n = normalizeSearchText(name);
  const q = normalizeSearchText(query);
  if (!q) return 0;
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  if (n.includes(q)) return 2;
  return null;
}

/** Best rank across label + id (object/verb name). */
function rankItemMatch(item: LibraryItem, query: string): number | null {
  const q = normalizeSearchText(query);
  if (!q) return 0;

  const ranks = [rankNameMatch(item.label, q), rankNameMatch(item.id, q)].filter(
    (r): r is number => r !== null
  );
  if (ranks.length === 0) return null;
  return Math.min(...ranks);
}

/**
 * Stable inline Smart Library combobox.
 * Click field → type instantly → filter → select.
 * Single search input · one dropdown panel · no floating overlay.
 */
export default function SmartLibraryCombobox({
  label,
  value,
  placeholder,
  items,
  categories,
  favorites,
  recent,
  onSelect,
  onToggleFavorite,
  suggestionIds = [],
  emptyMessage = "No matches.",
}: SmartLibraryComboboxProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [highlight, setHighlight] = useState(0);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
        setCategory("all");
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const validSuggestions = useMemo(
    () =>
      suggestionIds
        .filter((id) => items.some((item) => item.id === id))
        .slice(0, 8),
    [suggestionIds, items]
  );

  const validFavorites = useMemo(
    () =>
      favorites.filter((id) => items.some((item) => item.id === id)).slice(0, 6),
    [favorites, items]
  );

  const validRecent = useMemo(
    () =>
      recent.filter((id) => items.some((item) => item.id === id)).slice(0, 6),
    [recent, items]
  );

  const filtered = useMemo(() => {
    const q = query;
    const ranked: { item: LibraryItem; rank: number }[] = [];
    const seen = new Set<string>();

    for (const item of items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      if (category !== "all" && item.category !== category) continue;
      const rank = rankItemMatch(item, q);
      if (rank === null) continue;
      ranked.push({ item, rank });
    }

    ranked.sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return a.item.label.localeCompare(b.item.label, undefined, {
        sensitivity: "base",
      });
    });

    return ranked.map((r) => r.item);
  }, [items, query, category]);

  const isSearching = normalizeSearchText(query).length > 0;

  useEffect(() => {
    setHighlight(0);
  }, [query, category, open]);

  function closePanel() {
    setOpen(false);
    setQuery("");
    setCategory("all");
  }

  function selectItem(id: string) {
    onSelect(id);
    closePanel();
  }

  function onFocus() {
    setQuery("");
    setCategory("all");
    setOpen(true);
  }

  function onChange(next: string) {
    setQuery(next);
    if (!open) setOpen(true);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) =>
        Math.min(h + 1, Math.max(filtered.length - 1, 0))
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = filtered[highlight];
      if (item) selectItem(item.id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closePanel();
      inputRef.current?.blur();
    }
  }

  const hasQuickAccess =
    !isSearching &&
    (validFavorites.length > 0 ||
      validRecent.length > 0 ||
      validSuggestions.length > 0);

  const displayValue = open ? query : value;

  return (
    <div ref={rootRef} className="relative">
      <label className="text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted)]">
        {label}
      </label>

      {/* Single search field — click and type immediately */}
      <div className="relative mt-1.5">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[color:var(--color-muted)]" />
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          value={displayValue}
          placeholder={placeholder}
          onFocus={onFocus}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          className="glass-input w-full pl-9 pr-3 text-sm"
        />
      </div>

      {/* One inline dropdown — below input, inside Build flow */}
      {open && (
        <div
          className="absolute left-0 right-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-[color:var(--glass-border-hover)] bg-[color:var(--color-surface)] shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
        >
          <div className="space-y-2 p-2.5">
            <p className="font-data text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)]">
              Categories
            </p>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setCategory("all")}
                className={chipClass(category === "all")}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={chipClass(category === cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {hasQuickAccess && (
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-2 py-1.5">
                <Zap className="h-3 w-3 shrink-0 text-[color:var(--color-accent)]" />
                {validSuggestions.map((id) => (
                  <FastChip
                    key={`s-${id}`}
                    id={id}
                    selected={value === id}
                    onSelect={selectItem}
                    tone="accent"
                  />
                ))}
                {validFavorites.map((id) => (
                  <FastChip
                    key={`f-${id}`}
                    id={id}
                    selected={value === id}
                    onSelect={selectItem}
                    tone="favorite"
                  />
                ))}
                {validRecent.map((id) => (
                  <FastChip
                    key={`r-${id}`}
                    id={id}
                    selected={value === id}
                    onSelect={selectItem}
                  />
                ))}
              </div>
            )}

            <p className="font-data text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)]">
              Results
              {category !== "all" ? ` · ${category}` : ""}
              {filtered.length > 0 ? ` · ${filtered.length}` : ""}
            </p>

            <div
              id={listId}
              role="listbox"
              className="max-h-64 space-y-0.5 overflow-y-auto pr-0.5"
            >
              {filtered.length === 0 && (
                <p className="px-2 py-3 text-xs text-[color:var(--color-muted)]">
                  {emptyMessage}
                </p>
              )}

              {filtered.map((item, index) => {
                const active = index === highlight;
                const isFav = favorites.includes(item.id);
                return (
                  <div
                    key={item.id}
                    role="option"
                    aria-selected={active}
                    className={`flex items-center justify-between rounded-lg px-2 py-1 transition ${
                      active
                        ? "bg-[color:var(--color-primary)]/20"
                        : "hover:bg-[color:var(--glass-fill-hover)]"
                    }`}
                    onMouseEnter={() => setHighlight(index)}
                  >
                    <button
                      type="button"
                      onClick={() => selectItem(item.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <span className="block truncate text-sm text-white">
                        {item.label}
                      </span>
                      <span className="block truncate font-data text-[10px] text-[color:var(--color-muted)]">
                        {item.category}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={isFav ? "Remove favorite" : "Add favorite"}
                      onClick={() => onToggleFavorite(item.id)}
                      className={
                        isFav
                          ? "text-yellow-400"
                          : "text-[color:var(--color-muted)]"
                      }
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${isFav ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            <p className="font-data text-[10px] text-[color:var(--color-muted)]">
              ↑↓ navigate · Enter select · Esc close
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
