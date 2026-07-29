import { CheckResult } from "@/types/rule";
import ScoreCard from "./ScoreCard";
import IssueCard from "./IssueCard";
import { Sparkles } from "@/utils/icons";

interface ResultPanelProps {
  result: CheckResult;
}

export default function ResultPanel({
  result,
}: ResultPanelProps) {
  return (
    <div className="mt-6 rounded-2xl border border-zinc-700 bg-zinc-950 p-5">
      <ScoreCard
        score={result.score}
        status={result.status}
      />

      {result.issues.length > 0 ? (
        <div className="mt-6 space-y-4">
          {result.issues.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-emerald-700 bg-emerald-900/20 p-4 text-center">
          <p className="text-emerald-400 flex items-center justify-center gap-1">
            <Sparkles className="h-4 w-4" /> No issues found.
          </p>
        </div>
      )}
    </div>
  );
}
