import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { EmptyState } from "../components/EmptyState";
import { MatchRow } from "../components/MatchRow";
import { MaterialTag } from "../components/MaterialTag";
import { FACTORIES } from "../data/factories";
import { findMatches, noMatchHint } from "../lib/matching";
import { useStore } from "../store/store";
import type { ExcludedCandidate, Listing } from "../types";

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

  // Not yours (e.g. after switching factory) or closed: go back to your own first listing.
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
            className="border-line bg-paper hover:border-ink rounded-md border px-3 py-2 text-sm"
            activeProps={{
              className: "border-ink bg-ink text-paper hover:border-ink",
            }}
          >
            {l.side === "offering" ? "Offering" : "Needing"} {l.tonnesPerMonth}{" "}
            t · {l.material}
          </Link>
        ))}
      </div>

      <p className="text-muted mt-5 flex flex-wrap items-center gap-3">
        <MaterialTag material={source.material} /> {describe(source)}
      </p>

      <div className="mt-6">
        {result.matches.length ? (
          <ol className="divide-line border-line bg-paper divide-y rounded-lg border">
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
          <h2 className="text-muted text-sm font-semibold tracking-wide uppercase">
            Filtered out
          </h2>
          <ul className="text-muted mt-2 space-y-1 text-sm">
            {result.excluded.map((e) => (
              <li key={e.listing.id}>
                <span className="text-ink font-medium">{e.factory.name}</span>:{" "}
                {whyBlocked(e, source)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
