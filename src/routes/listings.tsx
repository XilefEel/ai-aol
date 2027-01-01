import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { EmptyState } from "../components/ui/EmptyState";
import { FACTORIES } from "../data/factories";
import { MATERIALS } from "../data/materials";
import { dealEconomics } from "../lib/calculations";
import { commitTonnes } from "../lib/capacity";
import { distanceKm } from "../lib/distance";
import { getFactory, getIncoming, useStore } from "../store/store";
import type { DealRequest } from "../types";
import { ListingCard } from "../features/listings/ListingCard";
import {
  type Celebration,
  AcceptedBanner,
} from "../features/matching/AcceptedBanner";
import { RequestCard } from "../features/matching/RequestCard";

export const Route = createFileRoute("/listings")({ component: Listings });

const STATUS_STYLE = {
  requested: "border border-line text-muted",
  accepted: "bg-loop/15 text-loop-dark",
  declined: "bg-alert/10 text-alert",
} as const;

function Listings() {
  const listings = useStore((s) => s.listings);
  const requests = useStore((s) => s.requests);
  const factoryId = useStore((s) => s.currentFactoryId);
  const respond = useStore((s) => s.respond);
  const [done, setDone] = useState<Celebration | null>(null);

  const mine = listings
    .filter((l) => l.factoryId === factoryId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const mineIds = new Set(mine.map((l) => l.id));
  const incoming = getIncoming(listings, requests, factoryId);
  const incomingIds = new Set(incoming.map((r) => r.id));

  const history = requests.filter(
    (r) =>
      (mineIds.has(r.offerListingId) || mineIds.has(r.needListingId)) &&
      !incomingIds.has(r.id),
  );

  const partnerOf = (r: (typeof requests)[number]) => {
    const other = listings.find(
      (l) =>
        l.id ===
        (mineIds.has(r.offerListingId) ? r.needListingId : r.offerListingId),
    );
    return { other, factory: FACTORIES.find((f) => f.id === other?.factoryId) };
  };

  function accept(r: DealRequest) {
    const offer = listings.find((l) => l.id === r.offerListingId);
    const need = listings.find((l) => l.id === r.needListingId);
    const me = getFactory(factoryId);
    if (!offer || !need || !me) return;

    const tonnes = commitTonnes(offer, need, requests);
    if (tonnes <= 0) return;

    const iAmSeller = mineIds.has(offer.id);
    const partner = iAmSeller ? need : offer;
    const partnerFactory = FACTORIES.find((f) => f.id === partner.factoryId);
    const e = dealEconomics(
      MATERIALS[offer.material],
      tonnes,
      tonnes,
      partnerFactory ? distanceKm(me, partnerFactory) : 0,
    );

    respond(r.id, "accepted");
    setDone({
      id: r.id,
      partner: partnerFactory?.name ?? "your partner",
      material: MATERIALS[offer.material].name,
      tonnesPerMonth: tonnes,
      savingsPerMonth: iAmSeller ? e.sellerSavings : e.buyerSavings,
      co2KgPerMonth: e.co2Avoided,
    });
  }

  return (
    <section className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold">My listings</h1>
        <Link
          to="/post"
          className="rounded-md bg-loop px-4 py-2 text-sm font-semibold text-paper hover:bg-loop-dark"
        >
          Post a listing
        </Link>
      </div>

      <div>
        <h2 className="text-xl font-semibold">Incoming requests</h2>
        <div className="mt-3">
          {done && (
            <AcceptedBanner
              key={done.id}
              c={done}
              onDismiss={() => setDone(null)}
            />
          )}
          {incoming.length ? (
            <ul className="divide-y divide-line rounded-lg border border-line bg-paper">
              {incoming.map((r) => (
                <RequestCard key={r.id} request={r} onAccept={accept} />
              ))}
            </ul>
          ) : done ? null : (
            <EmptyState title="No requests waiting">
              When another factory asks to connect on one of your listings, it
              appears here to accept or decline.
            </EmptyState>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold">Your listings</h2>
        <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-paper">
          {mine.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </ul>
      </div>

      {history.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold">Request history</h2>
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-paper">
            {history.map((r) => {
              const { other, factory } = partnerOf(r);
              return (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center gap-3 p-4 text-sm"
                >
                  <span
                    className={`w-24 rounded px-2 py-0.5 text-center text-xs font-semibold tracking-wide uppercase ${STATUS_STYLE[r.status]}`}
                  >
                    {r.status}
                  </span>
                  <span className="font-medium">{factory?.name}</span>
                  <span className="text-muted">
                    {other
                      ? `${MATERIALS[other.material].name} · ${other.tonnesPerMonth} t/month`
                      : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
