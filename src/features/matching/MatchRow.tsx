import { useState } from "react";
import { formatKm, formatTonnes, formatRp, formatCo2 } from "../../lib/format";
import { findRequest, useStore } from "../../store/store";
import type { Match, Listing } from "../../types";
import { MatchRing } from "./MatchRing";
import { ScoreBreakdown } from "./ScoreBreakdown";

export function MatchRow({
  match,
  source,
  rank,
  myFactoryId,
}: {
  match: Match;
  source: Listing;
  rank: number;
  myFactoryId: string;
}) {
  const [open, setOpen] = useState(false);
  const requests = useStore((s) => s.requests);
  const requestContact = useStore((s) => s.requestContact);
  const req = findRequest(requests, source.id, match.partnerListing.id);
  const e = match.economics;
  const iAmSeller = source.side === "offering";
  const myGain = iAmSeller ? e.sellerSavings : e.buyerSavings;
  const theirGain = iAmSeller ? e.buyerSavings : e.sellerSavings;
  const f = match.partnerFactory;

  let action: React.ReactNode;
  if (!req) {
    action = (
      <button
        onClick={() => requestContact(source.id, match.partnerListing.id)}
        className="rounded-md bg-loop px-4 py-2 text-sm font-semibold text-paper hover:bg-loop-dark"
      >
        Request contact
      </button>
    );
  } else if (req.status === "accepted") {
    action = (
      <span className="rounded-md bg-loop/15 px-3 py-2 text-sm font-semibold text-loop-dark">
        Accepted
      </span>
    );
  } else if (req.requestedBy === myFactoryId) {
    action = (
      <span className="rounded-md border border-line px-3 py-2 text-sm font-semibold text-muted">
        Requested
      </span>
    );
  } else {
    action = (
      <span className="rounded-md bg-signal/40 px-3 py-2 text-sm font-semibold">
        They asked you
      </span>
    );
  }

  return (
    <li className="p-4">
      <div className="flex flex-wrap items-center gap-4">
        <span className="w-6 font-display text-2xl font-bold text-muted">
          {rank}
        </span>

        <MatchRing score={match.score} />

        <div className="min-w-48 flex-1">
          <div className="font-display text-lg leading-tight font-semibold">
            {f.name}
          </div>

          <div className="text-sm text-muted">
            {match.label} · {f.city} · {formatKm(match.distanceKm)} ·{" "}
            {formatTonnes(e.tonnes)}/month
          </div>

          <div className="mt-1 text-sm">
            Estimated: you save{" "}
            <span className="rounded bg-signal/40 px-1.5 font-semibold">
              {formatRp(myGain)}
            </span>{" "}
            · they save {formatRp(theirGain)} · {formatCo2(e.co2Avoided)}{" "}
            avoided
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            className="text-sm text-muted underline hover:text-ink"
          >
            {open ? "Hide score" : "Why this score?"}
          </button>
          {action}
        </div>
      </div>

      {open && (
        <div className="mt-4 rounded-md bg-concrete p-4">
          <ScoreBreakdown factors={match.factors} />
        </div>
      )}
    </li>
  );
}
