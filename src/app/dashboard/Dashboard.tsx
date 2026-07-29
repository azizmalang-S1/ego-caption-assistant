"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/ui/StatCard";
import EmptyState from "@/components/ui/EmptyState";
import {
  extractCaptionDate,
  extractCaptionText,
  isCaptionValid,
} from "@/utils/captionEntry";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle,
  Clock,
  FileText,
  Folder,
  FolderOpen,
  Rocket,
  Star,
  XCircle,
} from "@/utils/icons";

interface AnnotationMetrics {
  totalAnnotations: number;
  validAnnotations: number;
  failedChecks: number;
  averageScore: number;
  favoritesCount: number;
  historyCount: number;
  rulesCount: number;
  projectsCount: number;
  recentHistory: unknown[];
  projects: unknown[];
}

function projectTitle(project: unknown, index: number): string {
  if (
    project &&
    typeof project === "object" &&
    "name" in project &&
    typeof (project as { name: unknown }).name === "string"
  ) {
    return (project as { name: string }).name;
  }
  if (
    project &&
    typeof project === "object" &&
    "title" in project &&
    typeof (project as { title: unknown }).title === "string"
  ) {
    return (project as { title: string }).title;
  }
  return `Project ${index + 1}`;
}

function projectMeta(project: unknown): string {
  if (
    project &&
    typeof project === "object" &&
    "category" in project &&
    typeof (project as { category: unknown }).category === "string"
  ) {
    return (project as { category: string }).category;
  }
  if (
    project &&
    typeof project === "object" &&
    "status" in project &&
    typeof (project as { status: unknown }).status === "string"
  ) {
    return (project as { status: string }).status;
  }
  return "Annotation project";
}

export default function Dashboard({
  totalAnnotations,
  validAnnotations,
  failedChecks,
  averageScore,
  favoritesCount,
  historyCount,
  rulesCount,
  projectsCount,
  recentHistory,
  projects,
}: AnnotationMetrics) {
  const passRate =
    totalAnnotations > 0
      ? Math.round((validAnnotations / totalAnnotations) * 100)
      : 0;
  const favoritesRatio =
    totalAnnotations > 0
      ? Math.round((favoritesCount / totalAnnotations) * 100)
      : 0;

  const metricCards = [
    {
      label: "Total Annotations",
      value: totalAnnotations.toLocaleString(),
      icon: FileText,
      sub: "All time",
      accent: "primary" as const,
    },
    {
      label: "Pass Rate",
      value: `${passRate}%`,
      icon: CheckCircle,
      sub: `${validAnnotations} validated`,
      accent: "success" as const,
    },
    {
      label: "Failed Checks",
      value: failedChecks.toLocaleString(),
      icon: XCircle,
      sub: "Needs attention",
      accent: "error" as const,
    },
    {
      label: "Avg. Quality Score",
      value: `${averageScore}%`,
      icon: BarChart3,
      sub: "Across captions",
      accent: "accent" as const,
    },
    {
      label: "Favorites",
      value: favoritesCount.toLocaleString(),
      icon: Star,
      sub: "Saved captions",
      accent: "warning" as const,
    },
    {
      label: "History",
      value: historyCount.toLocaleString(),
      icon: Clock,
      sub: "Recent entries",
      accent: "muted" as const,
    },
    {
      label: "Rules Library",
      value: rulesCount.toLocaleString(),
      icon: BookOpen,
      sub: "Annotation rules",
      accent: "primary" as const,
    },
    {
      label: "Active Projects",
      value: projectsCount.toLocaleString(),
      icon: Folder,
      sub: "In progress",
      accent: "accent" as const,
    },
  ];

  const quickLinks = [
    { href: "/caption-builder", label: "Caption Builder", icon: Rocket },
    { href: "/ai-caption", label: "AI Caption", icon: Activity },
    { href: "/clip-export", label: "Clip Export", icon: FileText },
    { href: "/favorites", label: "Favorites", icon: Star },
  ];

  const recent = recentHistory.slice(0, 6);
  const projectList = projects.slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BarChart3}
        title="Command Center"
        description="Quality metrics, recent activity, and project overview."
      />

      {/* Quick launch */}
      <div className="flex flex-wrap gap-2">
        {quickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-xs"
          >
            <link.icon className="h-3.5 w-3.5" />
            {link.label}
          </Link>
        ))}
      </div>

      {/* Statistics */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metricCards.map((card, i) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            sub={card.sub}
            icon={card.icon}
            accent={card.accent}
            delay={i * 0.03}
          />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Quality + activity */}
        <div className="space-y-6">
          <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <BarChart3 className="h-4 w-4 text-[color:var(--color-accent)]" />{" "}
              Quality distribution
            </h2>
            <div className="mt-4 space-y-4">
              {(
                [
                  {
                    label: "Pass Rate",
                    value: passRate,
                    color: "bg-[color:var(--color-success)]",
                  },
                  {
                    label: "Quality Score",
                    value: averageScore,
                    color: "bg-[color:var(--color-primary)]",
                  },
                  {
                    label: "Favorites Ratio",
                    value: favoritesRatio,
                    color: "bg-[color:var(--color-warning)]",
                  },
                ] as const
              ).map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[color:var(--color-muted)]">
                      {row.label}
                    </span>
                    <span className="font-data font-medium text-white">
                      {row.value}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[color:var(--glass-fill)]">
                    <motion.div
                      className={`h-full rounded-full ${row.color}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${row.value}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <Clock className="h-4 w-4 text-[color:var(--color-accent)]" />{" "}
                Recent activity
              </h2>
              <Link
                href="/favorites"
                className="text-xs text-[color:var(--color-primary-light)] hover:underline"
              >
                View library
              </Link>
            </div>

            {recent.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={Clock}
                  title="No recent activity"
                  description="Copy captions from Builder or Clip Export to populate history."
                />
              </div>
            ) : (
              <ul className="mt-4 space-y-2">
                {recent.map((item, i) => {
                  const caption = extractCaptionText(item);
                  const date = extractCaptionDate(item);
                  const valid = isCaptionValid(item);
                  return (
                    <li
                      key={`${caption}-${i}`}
                      className="rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-2.5"
                    >
                      <p className="line-clamp-2 font-data text-xs text-[color:var(--color-data)]">
                        {caption}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-[color:var(--color-muted)]">
                        {date && <span>{date}</span>}
                        {valid === true && (
                          <span className="text-[color:var(--color-success)]">
                            Valid
                          </span>
                        )}
                        {valid === false && (
                          <span className="text-[color:var(--color-warning)]">
                            Review
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Projects + summary */}
        <div className="space-y-6">
          <div className="glass-panel-elevated rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <FolderOpen className="h-4 w-4 text-[color:var(--color-primary-light)]" />{" "}
                Project overview
              </h2>
              <Link
                href="/projects"
                className="text-xs text-[color:var(--color-primary-light)] hover:underline"
              >
                All projects
              </Link>
            </div>

            {projectList.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={Folder}
                  title="No projects yet"
                  description="Create a project in Project Center to track annotation work."
                  action={
                    <Link href="/projects/create" className="btn-primary px-4 py-2 text-xs">
                      Create project
                    </Link>
                  }
                />
              </div>
            ) : (
              <ul className="mt-4 space-y-2">
                {projectList.map((project, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 rounded-xl border border-[color:var(--glass-border)] bg-[color:var(--glass-fill)] px-3 py-2.5"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color:var(--color-primary)]/15 text-[color:var(--color-primary-light)]">
                      <Folder className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">
                        {projectTitle(project, i)}
                      </p>
                      <p className="truncate text-[11px] text-[color:var(--color-muted)]">
                        {projectMeta(project)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="glass-panel rounded-2xl p-5">
              <h3 className="flex items-center gap-1.5 text-sm font-medium text-white">
                <CheckCircle className="h-4 w-4 text-[color:var(--color-success)]" />{" "}
                Valid annotations
              </h3>
              <p className="mt-2 font-data text-3xl font-semibold text-[color:var(--color-success)]">
                {validAnnotations.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-[color:var(--color-muted)]">
                Passed EGO rule checks
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <h3 className="flex items-center gap-1.5 text-sm font-medium text-white">
                <AlertTriangle className="h-4 w-4 text-[color:var(--color-error)]" />{" "}
                Failed checks
              </h3>
              <p className="mt-2 font-data text-3xl font-semibold text-[color:var(--color-error)]">
                {failedChecks.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-[color:var(--color-muted)]">
                Requires review & correction
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
