import { useState } from "react";
import { findRequest, useStore } from "../store/store";
import type { Listing, Match } from "../types";
import { formatCo2, formatKm, formatRp, formatTonnes } from "../lib/format";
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
        className="bg-loop text-paper hover:bg-loop-dark rounded-md px-4 py-2 text-sm font-semibold"
      >
        Request contact
      </button>
    );
  } else if (req.status === "accepted") {
    action = (
      <span className="bg-loop/15 text-loop-dark rounded-md px-3 py-2 text-sm font-semibold">
        Accepted
      </span>
    );
  } else if (req.requestedBy === myFactoryId) {
    action = (
      <span className="border-line text-muted rounded-md border px-3 py-2 text-sm font-semibold">
        Requested
      </span>
    );
  } else {
    action = (
      <span className="bg-signal/40 rounded-md px-3 py-2 text-sm font-semibold">
        They asked you
      </span>
    );
  }

  return (
    <li className="p-4">
      <div className="flex flex-wrap items-center gap-4">
        <span className="font-display text-muted w-6 text-2xl font-bold">
          {rank}
        </span>

        <MatchRing score={match.score} />

        <div className="min-w-48 flex-1">
          <div className="font-display text-lg leading-tight font-semibold">
            {f.name}
          </div>

          <div className="text-muted text-sm">
            {match.label} · {f.city} · {formatKm(match.distanceKm)} ·{" "}
            {formatTonnes(e.tonnes)}/month
          </div>

          <div className="mt-1 text-sm">
            You save{" "}
            <span className="bg-signal/40 rounded px-1.5 font-semibold">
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
            className="text-muted hover:text-ink text-sm underline"
          >
            {open ? "Hide score" : "Why this score?"}
          </button>
          {action}
        </div>
      </div>

      {open && (
        <div className="bg-concrete mt-4 rounded-md p-4">
          <ScoreBreakdown factors={match.factors} />
        </div>
      )}
    </li>
  );
}
