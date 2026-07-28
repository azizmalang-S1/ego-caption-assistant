"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const annotationItems = [
  { name: "Clip Export Maker", icon: "🎬", path: "/clip-export" },
  { name: "Caption Builder", icon: "✍️", path: "/caption-builder" },
  { name: "AI Caption Generator", icon: "🤖", path: "/ai-caption" },
  { name: "Caption Checker", icon: "✅", path: "/caption-checker" },
  { name: "Rules Library", icon: "📚", path: "/rules" },
  { name: "Favorites", icon: "⭐", path: "/favorites" },
];

const projectItems = [
  { name: "My Projects", icon: "📁", path: "/projects" },
  { name: "New Project", icon: "➕", path: "/projects/create" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [annotationOpen, setAnnotationOpen] = useState(true);

  const isInAnnotation = annotationItems.some((item) => pathname === item.path);

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-[color:var(--color-border)] bg-[color:var(--color-background)]">
      {/* Brand — Logo */}
      <div className="border-b border-[color:var(--color-border)] px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <img src="/porman-logo.svg" alt="PORMAN AI" className="h-8" />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {/* === EGO Project Annotation Tools (collapsible) === */}
        <div>
          <button
            onClick={() => setAnnotationOpen(!annotationOpen)}
            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-[11px] font-semibold uppercase tracking-widest text-[color:var(--color-muted)] hover:text-white transition-colors"
          >
            <span>EGO Project Annotation Tools</span>
            <svg
              className={`h-3 w-3 transition-transform duration-200 ${annotationOpen ? "rotate-0" : "-rotate-90"}`}
              fill="none"
              viewBox="0 0 12 12"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 5l3 3 3-3" />
            </svg>
          </button>

          {annotationOpen && (
            <div className="mt-1 space-y-0.5">
              {annotationItems.map((item) => {
                const isActive = pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    href={item.path}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all duration-150 ${
                      isActive
                        ? "bg-[color:var(--color-primary)]/10 text-[color:var(--color-primary)] font-medium"
                        : "text-[color:var(--color-muted)] hover:bg-[color:var(--color-surface)] hover:text-white"
                    }`}
                  >
                    <span className="text-base">{item.icon}</span>
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* === Projects === */}
        <div>
          <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-widest text-[color:var(--color-muted)]">
            Projects
          </p>
          <div className="space-y-0.5">
            {projectItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all duration-150 ${
                    isActive
                      ? "bg-[color:var(--color-primary)]/10 text-[color:var(--color-primary)] font-medium"
                      : "text-[color:var(--color-muted)] hover:bg-[color:var(--color-surface)] hover:text-white"
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* === Settings === */}
        <div>
          <Link
            href="/settings"
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all duration-150 ${
              pathname === "/settings"
                ? "bg-[color:var(--color-primary)]/10 text-[color:var(--color-primary)] font-medium"
                : "text-[color:var(--color-muted)] hover:bg-[color:var(--color-surface)] hover:text-white"
            }`}
          >
            <span className="text-base">⚙️</span>
            <span>Settings</span>
          </Link>
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-[color:var(--color-border)] px-4 py-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[color:var(--color-primary)] text-[10px] font-bold text-white">
            A
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium text-white">Annotator</p>
            <p className="text-[11px] text-[color:var(--color-muted)]">EGO Task Workspace</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
