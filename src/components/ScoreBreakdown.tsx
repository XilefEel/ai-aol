import type { FactorScore } from "../types";

export function ScoreBreakdown({ factors }: { factors: FactorScore[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {factors.map((f) => (
        <div key={f.key}>
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">{f.label}</span>
            <span className="text-muted">
              {Math.round(f.points)} / {f.weight}
            </span>
          </div>

          <div className="bg-line mt-1 h-2 rounded-full">
            <div
              className="bg-loop h-2 rounded-full"
              style={{ width: `${Math.round(f.ratio * 100)}%` }}
            />
          </div>

          <div className="text-muted mt-1 text-xs">{f.note}</div>
        </div>
      ))}
    </div>
  );
}
