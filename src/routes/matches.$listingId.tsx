import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { EmptyState } from "../components/ui/EmptyState";
import { MaterialTag } from "../components/ui/MaterialTag";
import { FACTORIES } from "../data/factories";
import { findMatches, noMatchHint } from "../lib/matching";
import { useStore } from "../store/store";
import type { ExcludedCandidate, Listing } from "../types";
import { MatchRow } from "../features/matching/MatchRow";

export const Route = createFileRoute("/matches/$listingId")({
  component: Matches,
});

const describe = (l: Listing) =>
  `${l.side === "offering" ? "Offering" : "Needing"} ${l.tonnesPerMonth} t/month · ${l.condition}`;

function whyBlocked(e: ExcludedCandidate, source: Listing) {
  if (e.reason === "distance")
    return `${Math.round(e.distanceKm)} km away, beyond the 100 km limit`;
  return source.side === "offering"
    ? `needs ${e.listing.condition} material, yours is ${source.condition}`
    : `only offers ${e.listing.condition} material, you need ${source.condition}`;
}

function Matches() {
  const { listingId } = Route.useParams();
  const listings = useStore((s) => s.listings);
  const requests = useStore((s) => s.requests);
  const factoryId = useStore((s) => s.currentFactoryId);

  const source = listings.find((l) => l.id === listingId);
  const result = useMemo(
    () => (source ? findMatches(source, listings, FACTORIES, requests) : null),
    [source, listings, requests],
  );

  if (
    !source ||
    !result ||
    source.factoryId !== factoryId ||
    source.status !== "open"
  )
    return <Navigate to="/matches" replace />;

  const mine = listings.filter(
    (l) => l.factoryId === factoryId && l.status === "open",
  );

  return (
    <section>
      <h1 className="text-3xl font-bold">Matches</h1>
      <p className="mt-1 text-sm text-muted">
        Savings and CO₂ are estimates based on assumed prices and emission
        factors.{" "}
        <Link
          to="/impact"
          hash="method"
          className="font-semibold text-loop-dark underline"
        >
          How we estimate
        </Link>
      </p>

      <div
        className="mt-4 flex flex-wrap gap-2"
        role="tablist"
        aria-label="Your listings"
      >
        {mine.map((l) => (
          <Link
            key={l.id}
            to="/matches/$listingId"
            params={{ listingId: l.id }}
            className="rounded-md border border-line bg-paper px-3 py-2 text-sm hover:border-ink"
            activeProps={{
              className: "border-ink bg-ink hover:border-ink",
            }}
          >
            {l.side === "offering" ? "Offering" : "Needing"} {l.tonnesPerMonth}{" "}
            t · {l.material}
          </Link>
        ))}
      </div>

      <p className="mt-5 flex flex-wrap items-center gap-3 text-muted">
        <MaterialTag material={source.material} /> {describe(source)}
      </p>

      <div className="mt-6">
        {result.matches.length ? (
          <ol className="divide-y divide-line rounded-lg border border-line bg-paper">
            {result.matches.map((m, i) => (
              <MatchRow
                key={m.partnerListing.id}
                match={m}
                source={source}
                rank={i + 1}
                myFactoryId={factoryId ?? ""}
              />
            ))}
          </ol>
        ) : (
          <EmptyState title="No matches for this listing">
            {noMatchHint(result)}
          </EmptyState>
        )}
      </div>

      {result.excluded.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-semibold tracking-wide text-muted uppercase">
            Filtered out
          </h2>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            {result.excluded.map((e) => (
              <li key={e.listing.id}>
                <span className="font-medium text-ink">{e.factory.name}</span>:{" "}
                {whyBlocked(e, source)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
