"use client";

type Mode = "quick" | "guided";

interface ModeSelectorProps {
  mode: Mode;
  setMode: (mode: Mode) => void;
}

export default function ModeSelector({
  mode,
  setMode,
}: ModeSelectorProps) {
  return (
    <div className="mb-6 flex gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-2">
      <button
        onClick={() => setMode("quick")}
        className={`flex-1 rounded-xl px-4 py-3 font-semibold transition ${
          mode === "quick"
            ? "bg-emerald-600 text-white"
            : "text-zinc-400 hover:bg-zinc-800"
        }`}
      >
        ⚡ Quick Mode
      </button>

      <button
        onClick={() => setMode("guided")}
        className={`flex-1 rounded-xl px-4 py-3 font-semibold transition ${
          mode === "guided"
            ? "bg-emerald-600 text-white"
            : "text-zinc-400 hover:bg-zinc-800"
        }`}
      >
        🎓 Guided Mode
      </button>
    </div>
  );
}