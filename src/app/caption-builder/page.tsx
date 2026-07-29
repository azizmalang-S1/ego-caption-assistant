"use client";

import BuilderWorkspace from "@/components/builder/BuilderWorkspace";

export default function CaptionBuilderPage() {
  return (
    <main className="min-h-screen bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <h1 className="text-2xl font-bold text-white">✍️ Caption Builder</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Smart Library — Search, A-Z, Categories, Favorites, Color Picker
        </p>
        <div className="mt-6">
          <BuilderWorkspace />
        </div>
      </div>
    </main>
  );
}
