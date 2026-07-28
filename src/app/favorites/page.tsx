"use client";

import { useEffect, useState } from "react";
import { loadData, saveData } from "@/utils/storage";

function extractCaption(item: any): string {
  if (typeof item === "string") return item;
  if (item && typeof item === "object" && item.caption) return item.caption;
  return String(item);
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<any[]>([]);

  useEffect(() => {
    const saved = loadData("caption_favorites");
    if (saved) {
      setFavorites(Array.isArray(saved) ? saved : []);
    }
  }, []);

  function deleteFavorite(index: number) {
    const updated = favorites.filter((_, i) => i !== index);
    setFavorites(updated);
    saveData("caption_favorites", updated);
  }

  function copyCaption(text: string) {
    navigator.clipboard.writeText(text);
    alert("Caption copied");
  }

  function clearFavorites() {
    setFavorites([]);
    saveData("caption_favorites", []);
  }

  return (
    <main className="min-h-screen bg-[color:var(--color-background)] p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">⭐ Favorites</h1>
            <p className="mt-1 text-sm text-[color:var(--color-muted)]">Saved EGO captions.</p>
          </div>

          {favorites.length > 0 && (
            <button onClick={clearFavorites} className="btn-danger">
              Clear All
            </button>
          )}
        </div>

        <div className="mt-8 space-y-4">
          {favorites.length === 0 && (
            <div className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-6 text-[color:var(--color-muted)]">
              No saved captions yet.
            </div>
          )}

          {favorites.map((item, index) => {
            const caption = extractCaption(item);
            return (
              <div
                key={index}
                className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5 transition-colors hover:border-[color:var(--color-primary)]"
              >
                <p className="text-sm text-white">⭐ {caption}</p>

                {item && typeof item === "object" && item.date && (
                  <p className="mt-1 text-xs text-[color:var(--color-muted)]">
                    Saved: {item.date}
                  </p>
                )}

                <div className="mt-4 flex gap-3">
                  <button onClick={() => copyCaption(caption)} className="btn-primary">
                    📋 Copy
                  </button>
                  <button onClick={() => deleteFavorite(index)} className="btn-danger">
                    🗑 Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
