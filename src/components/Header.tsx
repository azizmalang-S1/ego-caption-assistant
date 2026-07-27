export default function Header() {
  return (
    <div className="mb-8 text-center">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-3xl">
        🧠
      </div>

      <h1 className="mt-4 text-5xl font-bold text-white">
        EGO Caption Checker
      </h1>

      <p className="mt-2 text-zinc-400">
        AI-powered caption validation for the EGO Project
      </p>
    </div>
  );
}