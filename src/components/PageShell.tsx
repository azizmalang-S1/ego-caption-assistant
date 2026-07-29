import type { ReactNode } from "react";

const MAX_WIDTH = {
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  "7xl": "max-w-7xl",
  full: "max-w-full",
} as const;

export type PageShellMaxWidth = keyof typeof MAX_WIDTH;

interface PageShellProps {
  children: ReactNode;
  maxWidth?: PageShellMaxWidth;
  className?: string;
  /** Skip outer horizontal/vertical padding (rare) */
  bare?: boolean;
}

/**
 * Transparent page wrapper so Phase 1 ambient background remains visible.
 * Inner container fills height so workstation pages can use calc(100vh - header).
 */
export default function PageShell({
  children,
  maxWidth = "7xl",
  className = "",
  bare = false,
}: PageShellProps) {
  return (
    <div
      className={`relative min-h-0 bg-transparent ${
        bare ? "" : "p-6 lg:p-8"
      } ${className}`.trim()}
    >
      <div
        className={`mx-auto flex h-full min-h-0 w-full flex-col ${MAX_WIDTH[maxWidth]}`}
      >
        {children}
      </div>
    </div>
  );
}
