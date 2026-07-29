"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Film,
  Pen,
  Bot,
  Settings,
  CheckCheck,
  BookOpen,
  Star,
  Folder,
  PlusCircle,
  ChevronDown,
} from "@/utils/icons";

const annotationItems = [
  { name: "Clip Export Pro", icon: Film, path: "/clip-export", badge: null },
  { name: "Caption Builder", icon: Pen, path: "/caption-builder", badge: null },
  { name: "AI Caption Generator", icon: Bot, path: "/ai-caption", badge: "AI" },
  { name: "Caption Checker", icon: CheckCheck, path: "/caption-checker", badge: null },
  { name: "Rules Library", icon: BookOpen, path: "/rules", badge: null },
  { name: "Caption Library", icon: Star, path: "/favorites", badge: null },
];

const projectItems = [
  { name: "My Projects", icon: Folder, path: "/projects" },
  { name: "New Project", icon: PlusCircle, path: "/projects/create" },
];

function isActivePath(pathname: string, path: string) {
  if (path === "/projects") {
    return pathname === "/projects";
  }
  return pathname === path;
}

export default function Sidebar() {
  const pathname = usePathname();
  const [annotationOpen, setAnnotationOpen] = useState(true);

  return (
    <aside className="glass-panel relative z-20 flex min-h-screen w-64 shrink-0 flex-col border-y-0 border-l-0 border-r border-[color:var(--glass-border)] rounded-none">
      {/* Brand */}
      <div className="border-b border-[color:var(--glass-border)] px-4 py-4">
        <Link href="/clip-export" className="group flex items-center gap-3">
          <img
            src="/porman-ai-logo.png"
            alt="PORMAN AI"
            className="h-8 transition-opacity group-hover:opacity-90"
          />
        </Link>
        <p className="mt-2 font-data text-[10px] uppercase leading-relaxed tracking-[0.14em] text-[color:var(--color-muted)]">
          <span className="block text-[color:var(--color-foreground)]">PORMAN AI</span>
          <span className="text-[color:var(--color-accent)]">EGO Vision Workspace</span>
        </p>
      </div>

      {/* Workspace status pill */}
      <div className="px-3 pt-4">
        <div className="flex items-center gap-2 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--color-accent)] opacity-40" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[color:var(--color-accent)]" />
          </span>
          <span className="text-[11px] font-medium text-[color:var(--color-foreground)]">
            Workspace
          </span>
          <span className="ml-auto font-data text-[10px] text-[color:var(--color-accent)]">
            Live
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {/* Annotation tools */}
        <div>
          <button
            type="button"
            onClick={() => setAnnotationOpen(!annotationOpen)}
            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-[color:var(--color-muted)] transition-colors hover:text-white"
          >
            <span>Annotation Tools</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                annotationOpen ? "rotate-0" : "-rotate-90"
              }`}
            />
          </button>

          {annotationOpen && (
            <div className="mt-1 space-y-0.5">
              {annotationItems.map((item) => {
                const active = isActivePath(pathname, item.path);
                return (
                  <Link
                    key={item.name}
                    href={item.path}
                    className={`relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all duration-150 ${
                      active
                        ? "font-medium text-white"
                        : "text-[color:var(--color-muted)] hover:bg-[color:var(--glass-fill-hover)] hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="sidebar-active"
                        className="absolute inset-0 rounded-lg bg-[color:var(--color-primary)]/12 shadow-[inset_0_0_0_1px_var(--glow-primary),0_0_20px_var(--glow-primary)]"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    {active && (
                      <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-[color:var(--color-accent)] shadow-[0_0_8px_var(--glow-accent)]" />
                    )}
                    <item.icon
                      className={`relative z-10 h-4 w-4 ${
                        active
                          ? "text-[color:var(--color-primary-light)]"
                          : ""
                      }`}
                    />
                    <span className="relative z-10 truncate">{item.name}</span>
                    {item.badge && (
                      <span className="relative z-10 ml-auto rounded-md bg-[color:var(--color-accent)]/15 px-1.5 py-0.5 font-data text-[9px] font-semibold uppercase tracking-wider text-[color:var(--color-accent)]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Projects */}
        <div>
          <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-[color:var(--color-muted)]">
            Projects
          </p>
          <div className="space-y-0.5">
            {projectItems.map((item) => {
              const active = isActivePath(pathname, item.path);
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  className={`relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all duration-150 ${
                    active
                      ? "font-medium text-white"
                      : "text-[color:var(--color-muted)] hover:bg-[color:var(--glass-fill-hover)] hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-lg bg-[color:var(--color-primary)]/12 shadow-[inset_0_0_0_1px_var(--glow-primary),0_0_20px_var(--glow-primary)]"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-[color:var(--color-accent)] shadow-[0_0_8px_var(--glow-accent)]" />
                  )}
                  <item.icon
                    className={`relative z-10 h-4 w-4 ${
                      active ? "text-[color:var(--color-primary-light)]" : ""
                    }`}
                  />
                  <span className="relative z-10">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Settings */}
        <div>
          <Link
            href="/settings"
            className={`relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all duration-150 ${
              pathname === "/settings"
                ? "font-medium text-white"
                : "text-[color:var(--color-muted)] hover:bg-[color:var(--glass-fill-hover)] hover:text-white"
            }`}
          >
            {pathname === "/settings" && (
              <motion.span
                layoutId="sidebar-active"
                className="absolute inset-0 rounded-lg bg-[color:var(--color-primary)]/12 shadow-[inset_0_0_0_1px_var(--glow-primary),0_0_20px_var(--glow-primary)]"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            {pathname === "/settings" && (
              <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-[color:var(--color-accent)] shadow-[0_0_8px_var(--glow-accent)]" />
            )}
            <Settings
              className={`relative z-10 h-4 w-4 ${
                pathname === "/settings"
                  ? "text-[color:var(--color-primary-light)]"
                  : ""
              }`}
            />
            <span className="relative z-10">Settings</span>
          </Link>
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-[color:var(--glass-border)] px-4 py-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-2.5 py-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[color:var(--color-primary)] to-[color:var(--color-accent)] text-[10px] font-bold text-white">
            A
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-white">Annotator</p>
            <p className="truncate font-data text-[10px] text-[color:var(--color-muted)]">
              EGO Task Workspace
            </p>
          </div>
        </div>
        <p className="mt-2 text-center font-data text-[9px] text-[color:var(--color-muted)]">
          v0.1.0
        </p>
      </div>
    </aside>
  );
}
