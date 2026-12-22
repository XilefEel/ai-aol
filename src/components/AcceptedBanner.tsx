import { Link } from "@tanstack/react-router";
import type { Totals } from "../lib/calculations";
import { formatCo2, formatRp, formatTonnes } from "../lib/format";
import { ClosingRing } from "./ClosingRing";
import { CountUp } from "./CountUp";

export interface Celebration {
  id: string;
  partner: string;
  material: string;
  tonnesPerMonth: number;
  before: Totals; // annual impact before this deal
  after: Totals; // annual impact with this deal
}

export function AcceptedBanner({
  c,
  onDismiss,
}: {
  c: Celebration;
  onDismiss: () => void;
}) {
  const stat = "font-display text-3xl font-bold leading-none";
  const label = "text-xs font-semibold uppercase tracking-wide text-muted";
  return (
    <div
      role="status"
      className="mb-4 flex flex-wrap items-center gap-6 rounded-lg border-2 border-loop bg-paper p-5"
    >
      <ClosingRing />
      <div className="min-w-56 flex-1">
        <h3 className="text-2xl font-bold">Loop closed with {c.partner}</h3>
        <p className="mt-1 text-muted">
          {c.tonnesPerMonth.toLocaleString("id-ID", {
            maximumFractionDigits: 1,
          })}{" "}
          t a month of {c.material.toLowerCase()} now has a home.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <div className={label}>Tonnes per year</div>
            <div className={stat}>
              <CountUp
                from={c.before.tonnes}
                to={c.after.tonnes}
                format={formatTonnes}
              />
            </div>
          </div>
          <div>
            <div className={label}>Rp saved per year</div>
            <div className={stat}>
              <span className="rounded bg-signal/40 px-1">
                <CountUp
                  from={c.before.rpSaved}
                  to={c.after.rpSaved}
                  format={formatRp}
                />
              </span>
            </div>
          </div>
          <div>
            <div className={label}>CO₂ avoided per year</div>
            <div className={stat}>
              <CountUp
                from={c.before.co2Kg}
                to={c.after.co2Kg}
                format={formatCo2}
              />
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-4 text-sm">
          <Link to="/impact" className="font-semibold text-loop-dark underline">
            See the full impact
          </Link>
          <button
            onClick={onDismiss}
            className="text-muted underline hover:text-ink"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
