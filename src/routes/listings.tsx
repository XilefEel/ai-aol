import { createFileRoute, Link } from "@tanstack/react-router";
import { EmptyState } from "../components/EmptyState";
import { ListingCard } from "../components/ListingCard";
import { RequestCard } from "../components/RequestCard";
import { FACTORIES } from "../data/factories";
import { MATERIALS } from "../data/materials";
import { getIncoming, useStore } from "../store/store";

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

  const mine = listings
    .filter((l) => l.factoryId === factoryId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const mineIds = new Set(mine.map((l) => l.id));
  const incoming = getIncoming(listings, requests, factoryId);
  const incomingIds = new Set(incoming.map((r) => r.id));
  // Everything else involving my listings: requests I sent, and deals already decided.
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

  return (
    <section className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold">My listings</h1>
        <Link
          to="/post"
          className="bg-loop text-paper hover:bg-loop-dark rounded-md px-4 py-2 text-sm font-semibold"
        >
          Post a listing
        </Link>
      </div>

      <div>
        <h2 className="text-xl font-semibold">Incoming requests</h2>
        <div className="mt-3">
          {incoming.length ? (
            <ul className="divide-line border-line bg-paper divide-y rounded-lg border">
              {incoming.map((r) => (
                <RequestCard key={r.id} request={r} />
              ))}
            </ul>
          ) : (
            <EmptyState title="No requests waiting">
              When another factory asks to connect on one of your listings, it
              appears here to accept or decline.
            </EmptyState>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold">Your listings</h2>
        <ul className="divide-line border-line bg-paper mt-3 divide-y rounded-lg border">
          {mine.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </ul>
      </div>

      {history.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold">Request history</h2>
          <ul className="divide-line border-line bg-paper mt-3 divide-y rounded-lg border">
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
