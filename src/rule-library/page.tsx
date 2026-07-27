export default function RuleLibraryPage() {
  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">

      <h1 className="text-5xl font-bold">
        📚 Rule Library
      </h1>

      <p className="mt-3 text-zinc-400">
        Browse all EGO captioning rules in one place.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-2xl font-bold">
            🚫 Forbidden Words
          </h2>

          <p className="mt-3 text-zinc-400">
            Words that should never be used in subgoals.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-2xl font-bold">
            ✍ Grammar
          </h2>

          <p className="mt-3 text-zinc-400">
            Grammar and sentence structure rules.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-2xl font-bold">
            🖐 Hand Rules
          </h2>

          <p className="mt-3 text-zinc-400">
            Left hand, right hand and both hands.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-2xl font-bold">
            📦 Destination Rules
          </h2>

          <p className="mt-3 text-zinc-400">
            Rules for put, place, hang and stack.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-2xl font-bold">
            🎬 Clip Export
          </h2>

          <p className="mt-3 text-zinc-400">
            Clip export writing guidelines.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-2xl font-bold">
            📖 Examples
          </h2>

          <p className="mt-3 text-zinc-400">
            Good and bad caption examples.
          </p>
        </div>

      </div>

    </main>
  );
}