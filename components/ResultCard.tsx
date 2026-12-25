import type { FitResult } from "@/lib/analyze";

export default function ResultCard({ result }: { result: FitResult }) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex items-baseline gap-3">
        <span className="text-5xl font-semibold tabular-nums">{result.score.toFixed(1)}</span>
        <span className="text-sm text-slate-400">out of 10</span>
      </div>
      <p className="mt-3 text-slate-200">{result.reason}</p>

      <h2 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-400">Biggest gaps</h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-200">
        {result.gaps.map((gap) => (
          <li key={gap}>{gap}</li>
        ))}
      </ol>

      <h2 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-400">
        Bullets for this job
      </h2>
      <ul className="mt-2 space-y-2">
        {result.bullets.map((bullet) => (
          <li key={bullet} className="rounded-lg bg-slate-950 px-4 py-3 text-sm text-slate-200">
            {bullet}
          </li>
        ))}
      </ul>
    </section>
  );
}
