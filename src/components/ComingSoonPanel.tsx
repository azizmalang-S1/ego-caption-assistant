import type { LucideIcon } from "lucide-react";
import PageShell from "@/components/PageShell";
import EmptyState from "@/components/ui/EmptyState";
import { Rocket } from "@/utils/icons";

interface ComingSoonPanelProps {
  icon: string | LucideIcon;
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
  const Icon = typeof icon === "string" ? null : icon;

  return (
    <PageShell maxWidth="4xl">
      <div className="flex items-center gap-4">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] text-[color:var(--color-primary-light)]">
          {Icon ? (
            <Icon className="h-6 w-6" />
          ) : (
            <span className="text-3xl">{icon as string}</span>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {title}
          </h1>
          <p className="mt-1 text-sm text-[color:var(--color-muted)]">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <EmptyState
          icon={Rocket}
          title="Coming soon"
          description="This module is scaffolded and ready for implementation."
          className="items-start px-8 py-8 text-left"
        />
      </div>

      <div className="glass-panel mt-4 rounded-2xl border-dashed p-6 sm:p-8">
        <p className="font-data text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-muted)]">
          Planned capabilities
        </p>
        <ul className="mt-3 space-y-2">
          {plannedFeatures.map((feature) => (
            <li key={feature} className="flex gap-2 text-sm text-white">
              <span className="text-[color:var(--color-accent)]">•</span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}
