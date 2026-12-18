import { FACTORIES } from "../data/factories";
import { MATERIALS } from "../data/materials";
import { dealEconomics } from "../lib/calculations";
import { remainingTonnes } from "../lib/capacity";
import { distanceKm } from "../lib/distance";
import { formatCo2, formatKm, formatRp } from "../lib/format";
import { getFactory, useStore } from "../store/store";
import type { DealRequest } from "../types";

/** A pending request from another factory, with Accept and Decline. */
export function RequestCard({
  request,
  onAccept,
}: {
  request: DealRequest;
  onAccept: (r: DealRequest) => void;
}) {
  const listings = useStore((s) => s.listings);
  const factoryId = useStore((s) => s.currentFactoryId);
  const respond = useStore((s) => s.respond);
  const requests = useStore((s) => s.requests);

  const offer = listings.find((l) => l.id === request.offerListingId);
  const need = listings.find((l) => l.id === request.needListingId);
  const me = getFactory(factoryId);
  if (!offer || !need || !me) return null;

  const iAmSeller = offer.factoryId === me.id;
  const theirs = iAmSeller ? need : offer;
  const them = FACTORIES.find((f) => f.id === theirs.factoryId);
  if (!them) return null;

  const km = distanceKm(me, them);
  const e = dealEconomics(
    MATERIALS[offer.material],
    remainingTonnes(offer, requests),
    remainingTonnes(need, requests),
    km,
  );
  const mine = iAmSeller ? e.sellerSavings : e.buyerSavings;
  const material = MATERIALS[offer.material].name.toLowerCase();

  return (
    <li className="p-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-64 flex-1">
          <div className="font-display text-lg leading-tight font-semibold">
            {them.name}
          </div>
          <div className="text-muted text-sm">
            {iAmSeller
              ? `Wants to buy your ${material}`
              : `Can supply the ${material} you need`}{" "}
            · {them.city} · {formatKm(km)}
          </div>
          <div className="mt-1 text-sm">
            {e.tonnes} t/month · you save{" "}
            <span className="bg-signal/40 rounded px-1.5 font-semibold">
              {formatRp(mine)}
            </span>{" "}
            · {formatCo2(e.co2Avoided)} avoided
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onAccept(request)}
            className="bg-loop text-paper hover:bg-loop-dark rounded-md px-4 py-2 text-sm font-semibold"
          >
            Accept
          </button>
          <button
            onClick={() => respond(request.id, "declined")}
            className="border-line text-muted hover:border-ink hover:text-ink rounded-md border px-4 py-2 text-sm font-semibold"
          >
            Decline
          </button>
        </div>
      </div>
    </li>
  );
}
