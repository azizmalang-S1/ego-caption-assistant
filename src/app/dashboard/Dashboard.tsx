"use client";

interface AnnotationMetrics {
  totalAnnotations: number;
  validAnnotations: number;
  failedChecks: number;
  averageScore: number;
  favoritesCount: number;
  historyCount: number;
  rulesCount: number;
  projectsCount: number;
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
}: AnnotationMetrics) {
  const passRate = totalAnnotations > 0 ? Math.round((validAnnotations / totalAnnotations) * 100) : 0;

  const metricCards = [
    { label: "Total Annotations", value: totalAnnotations.toLocaleString(), icon: "📝", sub: "All time" },
    { label: "Pass Rate", value: `${passRate}%`, icon: "✅", sub: `${validAnnotations} validated` },
    { label: "Failed Checks", value: failedChecks.toLocaleString(), icon: "❌", sub: "Needs attention" },
    { label: "Avg. Quality Score", value: `${averageScore}%`, icon: "📊", sub: "Across all captions" },
    { label: "Favorites", value: favoritesCount.toLocaleString(), icon: "⭐", sub: "Saved captions" },
    { label: "History", value: historyCount.toLocaleString(), icon: "🕒", sub: "Recent entries" },
    { label: "Rules Library", value: rulesCount.toLocaleString(), icon: "📚", sub: "Annotation rules" },
    { label: "Active Projects", value: projectsCount.toLocaleString(), icon: "📁", sub: "In progress" },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">📈 Annotation Dashboard</h1>
        <p className="mt-1 text-sm text-[color:var(--color-muted)]">
          Quality metrics and performance overview for the annotation workspace.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metricCards.map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5 transition-all duration-200 hover:border-[color:var(--color-primary)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-lg">{card.icon}</span>
              <span className="text-[11px] text-[color:var(--color-muted)]">{card.sub}</span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-white">{card.value}</p>
            <p className="mt-1 text-sm text-[color:var(--color-muted)]">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Quality Distribution */}
      <div className="mt-8">
        <div className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
          <h2 className="mb-4 text-base font-semibold text-white">📊 Quality Distribution</h2>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[color:var(--color-muted)]">Pass Rate</span>
                <span className="font-medium text-white">{passRate}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[color:var(--color-secondary)]">
                <div className="h-full rounded-full bg-[color:var(--color-success)] transition-all duration-500" style={{ width: `${passRate}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[color:var(--color-muted)]">Quality Score</span>
                <span className="font-medium text-white">{averageScore}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[color:var(--color-secondary)]">
                <div className="h-full rounded-full bg-[color:var(--color-primary)] transition-all duration-500" style={{ width: `${averageScore}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[color:var(--color-muted)]">Favorites Ratio</span>
                <span className="font-medium text-white">{totalAnnotations > 0 ? Math.round((favoritesCount / totalAnnotations) * 100) : 0}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[color:var(--color-secondary)]">
                <div className="h-full rounded-full bg-[color:var(--color-warning)] transition-all duration-500"
                  style={{ width: `${totalAnnotations > 0 ? Math.round((favoritesCount / totalAnnotations) * 100) : 0}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Data Summary */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
          <h3 className="text-sm font-medium text-white">📋 Valid Annotations</h3>
          <p className="mt-2 text-3xl font-bold text-[color:var(--color-success)]">{validAnnotations.toLocaleString()}</p>
          <p className="mt-1 text-xs text-[color:var(--color-muted)]">Passed all EGO rule checks</p>
        </div>
        <div className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-5">
          <h3 className="text-sm font-medium text-white">⚠️ Failed Checks</h3>
          <p className="mt-2 text-3xl font-bold text-[color:var(--color-error)]">{failedChecks.toLocaleString()}</p>
          <p className="mt-1 text-xs text-[color:var(--color-muted)]">Requires review & correction</p>
        </div>
      </div>
    </div>
  );
}
