interface ScoreCardProps {
  score: number;
  status: string;
}

export default function ScoreCard({
  score,
  status,
}: ScoreCardProps) {
  return (
    <div className="rounded-2xl border border-emerald-700 bg-zinc-900 p-5">
      <p className="text-sm text-zinc-400">Overall Score</p>

      <h2 className="mt-2 text-4xl font-bold text-emerald-400">
        {score}/100
      </h2>

      <p className="mt-2 text-lg font-semibold text-white">
        {status}
      </p>
    </div>
  );
}