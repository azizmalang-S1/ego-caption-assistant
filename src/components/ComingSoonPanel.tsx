interface ComingSoonPanelProps {
  icon: string;
  title: string;
  description: string;
  plannedFeatures: string[];
}

export default function ComingSoonPanel({
  icon,
  title,
  description,
  plannedFeatures,
}: ComingSoonPanelProps) {
  return (
    <main className="min-h-screen bg-zinc-950 p-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center gap-4">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-3xl">
            {icon}
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white">{title}</h1>
            <p className="mt-1 text-zinc-400">{description}</p>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/50 p-8">
          <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-semibold text-zinc-400">
            🚧 Coming Soon
          </span>

          <p className="mt-4 text-zinc-400">
            This module is scaffolded and ready for implementation. Planned
            capabilities:
          </p>

          <ul className="mt-4 space-y-2">
            {plannedFeatures.map((feature) => (
              <li key={feature} className="flex gap-2 text-white">
                <span className="text-emerald-400">•</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
