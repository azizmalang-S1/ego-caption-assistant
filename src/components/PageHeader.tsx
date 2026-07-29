import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  /** Optional short subtitle under the page title */
  description?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
  className?: string;
}

/**
 * Compact page title for workstation pages.
 * App branding stays in the top Header / Sidebar — not repeated here as an info bar.
 */
export default function PageHeader({
  title,
  description,
  icon: Icon,
  actions,
  className = "",
}: PageHeaderProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-between gap-3 ${className}`.trim()}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] text-[color:var(--color-primary-light)]">
            <Icon className="h-4 w-4" />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold tracking-tight text-white">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 truncate text-xs text-[color:var(--color-muted)]">
              {description}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
