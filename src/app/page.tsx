import BackgroundEffects from "@/components/BackgroundEffects";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";

export default function Home() {
  return (
    <>
      <BackgroundEffects />

      <main className="min-h-screen bg-zinc-950 p-6">
        <div className="mx-auto flex max-w-7xl gap-6">

          <Sidebar />

          <div className="flex-1">
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-2xl backdrop-blur">

              <Header />

              <div className="mt-8">
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Caption
                </label>

                <textarea
                  placeholder="Paste your EGO caption here..."
                  className="h-72 w-full rounded-2xl border border-zinc-700 bg-zinc-950 p-4 text-white outline-none transition focus:border-emerald-500"
                />
              </div>

              <div className="mt-6 flex gap-4">
                <button className="flex-1 rounded-2xl bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700">
                  Check Caption
                </button>

                <button className="rounded-2xl border border-zinc-700 px-6 py-3 text-white transition hover:bg-zinc-800">
                  Clear
                </button>
              </div>

              <p className="mt-8 text-center text-sm text-zinc-500">
                Built with ❤️ by Porman
              </p>

            </div>
          </div>

        </div>
      </main>
    </>
  );
}