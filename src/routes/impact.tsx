import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { EmptyState } from "../components/ui/EmptyState";
import { FACTORIES } from "../data/factories";
import { MATERIALS, MONTHS_PER_YEAR } from "../data/materials";
import { impactSummary } from "../lib/calculations";
import { formatCo2, formatRp, formatTonnes } from "../lib/format";
import { useStore } from "../store/store";
import { HowWeCalculate } from "../features/impact/HowWeCalculate";
import { ImpactChart } from "../features/impact/ImpactChart";

export const Route = createFileRoute("/impact")({ component: Impact });

function Impact() {
  const listings = useStore((s) => s.listings);
  const requests = useStore((s) => s.requests);
  const [period, setPeriod] = useState<"year" | "month">("year");

  const summary = useMemo(
    () => impactSummary(requests, listings, FACTORIES),
    [requests, listings],
  );
  const totals = period === "year" ? summary.annual : summary.monthly;
  const k = period === "year" ? 1 : 1 / MONTHS_PER_YEAR;
  const chart = summary.byMaterial.map((m) => ({
    name: m.name,
    tonnes: m.tonnes * k,
    rpSaved: m.rpSaved * k,
    co2Kg: m.co2Kg * k,
    color: m.color,
  }));
  const L = new Map(listings.map((l) => [l.id, l]));
  const name = (listingId: string) =>
    FACTORIES.find((f) => f.id === L.get(listingId)?.factoryId)?.name ?? "";

  const stat = "rounded-lg border border-line bg-paper p-5";
  const big = "mt-1 font-display text-4xl font-bold leading-none";

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Ouro platform impact</h1>
          <p className="mt-1 text-muted">
            Across all factories on Ouro, counted from accepted matches only.
            Savings are after Ouro's fee. Illustrative assumptions, not measured
            data.
          </p>
        </div>
        <div
          className="flex rounded-md border border-line bg-paper p-1 text-sm font-semibold"
          role="radiogroup"
          aria-label="Period"
        >
          {(["year", "month"] as const).map((p) => (
            <button
              key={p}
              role="radio"
              aria-checked={period === p}
              onClick={() => setPeriod(p)}
              className={`rounded px-3 py-1.5 ${period === p ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
            >
              Per {p}
            </button>
          ))}
        </div>
      </div>

      {summary.deals.length === 0 ? (
        <EmptyState title="No accepted matches yet">
          Accept a request in My listings and the impact appears here.
        </EmptyState>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className={stat}>
              <div className="text-sm font-semibold text-muted">
                Tonnes diverted from disposal
              </div>
              <div className={big}>{formatTonnes(totals.tonnes)}</div>
            </div>
            <div className={stat}>
              <div className="text-sm font-semibold text-muted">Rp saved</div>
              <div className={`${big}`}>
                <span className="rounded bg-signal/40 px-1.5">
                  {formatRp(totals.rpSaved)}
                </span>
              </div>
            </div>
            <div className={stat}>
              <div className="text-sm font-semibold text-muted">
                CO₂ avoided
              </div>
              <div className={big}>{formatCo2(totals.co2Kg)}</div>
              <div className="mt-2 text-sm text-muted">
                Over a year, about the emissions of{" "}
                {Math.round(summary.carsEquivalent).toLocaleString("id-ID")}{" "}
                cars.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full border border-ink px-3 py-1">
              SDG 12 · Responsible consumption and production
            </span>
            <span className="rounded-full border border-ink px-3 py-1">
              SDG 13 · Climate action
            </span>
          </div>

          <div className="rounded-lg border border-line bg-paper p-5">
            <h2 className="text-xl font-semibold">
              Tonnes diverted by material
            </h2>
            <p className="mb-3 text-sm text-muted">
              Per {period}. Hover a bar for savings and CO₂.
            </p>
            <ImpactChart data={chart} />
          </div>

          <div>
            <h2 className="text-xl font-semibold">Accepted deals</h2>
            <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-paper">
              {summary.deals.map((d) => (
                <li
                  key={d.request.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4 text-sm"
                >
                  <span className="min-w-64 flex-1 font-medium">
                    {name(d.request.offerListingId)} →{" "}
                    {name(d.request.needListingId)}
                  </span>
                  <span className="text-muted">
                    {MATERIALS[d.material].name} ·{" "}
                    {formatTonnes(d.economics.tonnes)}/month
                  </span>
                  <span className="font-semibold">
                    {formatRp(d.economics.totalSavings)}/month
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      <HowWeCalculate />
    </section>
  );
}
