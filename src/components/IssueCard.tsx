import { Issue } from "@/types/rule";
import { Lightbulb } from "@/utils/icons";

interface IssueCardProps {
  issue: Issue;
}

export default function IssueCard({
  issue,
}: IssueCardProps) {
  const borderColor =
    issue.severity === "error"
      ? "border-red-700"
      : issue.severity === "warning"
      ? "border-yellow-600"
      : "border-blue-600";

  const titleColor =
    issue.severity === "error"
      ? "text-red-400"
      : issue.severity === "warning"
      ? "text-yellow-400"
      : "text-blue-400";

  return (
    <div
      className={`rounded-xl border ${borderColor} bg-zinc-900 p-4`}
    >
      <h3 className={`font-bold ${titleColor}`}>
        {issue.title}
      </h3>

      <p className="mt-2 text-zinc-300">
        {issue.message}
      </p>

      <p className="mt-3 text-emerald-400 flex items-center gap-1">
        <Lightbulb className="h-4 w-4 inline" /> {issue.suggestion}
      </p>

      <p className="mt-3 text-sm text-zinc-500">
        Severity: {issue.severity}
      </p>
    </div>
  );
}
