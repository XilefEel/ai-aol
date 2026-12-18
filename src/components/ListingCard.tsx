import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "../store/store";
import type { Listing } from "../types";
import { MaterialTag } from "./MaterialTag";
import { remainingTonnes } from "../lib/capacity";

export function ListingCard({ listing }: { listing: Listing }) {
  const closeListing = useStore((s) => s.closeListing);
  const requests = useStore((s) => s.requests);
  const left = remainingTonnes(listing, requests);
  const [confirming, setConfirming] = useState(false);
  const open = listing.status === "open";

  return (
    <li
      className={`flex flex-wrap items-center gap-4 p-4 ${open ? "" : "opacity-60"}`}
    >
      <span
        className={`w-24 rounded px-2 py-0.5 text-center text-xs font-semibold tracking-wide uppercase ${listing.side === "offering" ? "bg-loop/15 text-loop-dark" : "bg-signal/40"}`}
      >
        {listing.side === "offering" ? "Offering" : "Needing"}
      </span>
      <div className="min-w-48 flex-1">
        <MaterialTag material={listing.material} />
        <div className="text-muted text-sm">
          {left < listing.tonnesPerMonth
            ? `${left} of ${listing.tonnesPerMonth} t per month still available`
            : `${listing.tonnesPerMonth} t per month`}{" "}
          · {listing.condition}
        </div>
      </div>
      {open ? (
        <div className="flex items-center gap-3 text-sm">
          <Link
            to="/matches/$listingId"
            params={{ listingId: listing.id }}
            className="text-loop-dark font-semibold underline"
          >
            See matches
          </Link>
          {confirming ? (
            <span className="flex items-center gap-2">
              <button
                onClick={() => closeListing(listing.id)}
                className="bg-alert text-paper rounded-md px-2 py-1 font-semibold"
              >
                Close it
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="text-muted underline"
              >
                Keep
              </button>
            </span>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="text-muted hover:text-ink underline"
            >
              Close listing
            </button>
          )}
        </div>
      ) : (
        <span className="text-muted text-sm font-semibold">
          {listing.status === "filled" ? "Filled" : "Closed"}
        </span>
      )}
    </li>
  );
}
