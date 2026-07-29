"use client";

import { usePathname } from "next/navigation";
import { Activity, Sparkles } from "@/utils/icons";

const ROUTE_LABELS: Record<string, string> = {
  "/": "Home",
  "/clip-export": "Clip Export Pro",
  "/caption-builder": "Caption Builder",
  "/ai-caption": "AI Caption Generator",
  "/caption-checker": "Caption Checker",
  "/rules": "Rules Library",
  "/favorites": "Caption Library",
  "/projects": "My Projects",
  "/projects/create": "New Project",
  "/settings": "Settings",
  "/dashboard": "Command Center",
  "/instruction-analyzer": "Instruction Analyzer",
  "/quality-control": "Quality Control",
};

function resolveLabel(pathname: string): string {
  if (ROUTE_LABELS[pathname]) return ROUTE_LABELS[pathname];
  if (pathname.startsWith("/projects/")) return "Project Detail";
  return "Workspace";
}

/**
 * App TopBar — AI SaaS status strip.
 * Mounted once in the root layout (not a marketing hero).
 */
export default function Header() {
  const pathname = usePathname();
  const label = resolveLabel(pathname);

  return (
    <header className="sticky top-0 z-20 border-b border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] backdrop-blur-xl">
      <div className="flex h-14 items-center justify-between gap-4 px-6 lg:px-8">
        {/* Left: workspace context */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color:var(--color-primary)]/15 text-[color:var(--color-primary-light)]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{label}</p>
            <p className="truncate font-data text-[10px] uppercase leading-relaxed tracking-[0.12em] text-[color:var(--color-muted)]">
              <span className="text-white">PORMAN AI</span>
              <span className="mx-1.5 text-[color:var(--glass-border-hover)]">·</span>
              <span className="text-[color:var(--color-accent)]">EGO Vision Workspace</span>
            </p>
          </div>
        </div>

        {/* Right: status indicators */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-1.5 sm:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--color-success)] opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[color:var(--color-success)]" />
            </span>
            <span className="font-data text-[11px] text-[color:var(--color-success)]">
              Online
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-1.5">
            <Activity className="h-3.5 w-3.5 text-[color:var(--color-accent)]" />
            <span className="hidden font-data text-[11px] text-[color:var(--color-data)] sm:inline">
              Workspace Ready
            </span>
            <span className="font-data text-[11px] text-[color:var(--color-data)] sm:hidden">
              Ready
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
