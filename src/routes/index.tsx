import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { MatchRing } from "../components/MatchRing";
import { MaterialTag } from "../components/MaterialTag";
import { FACTORIES } from "../data/factories";
import { MATERIALS } from "../data/materials";
import { impactSummary } from "../lib/calculations";
import { findMatches } from "../lib/matching";
import { formatRp, formatTonnes } from "../lib/format";
import { getFactory, getIncoming, useStore } from "../store/store";
import type { DealRequest } from "../types";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const factory = getFactory(useStore((s) => s.currentFactoryId));
  const listings = useStore((s) => s.listings);
  const requests = useStore((s) => s.requests);
  const factoryId = factory?.id ?? null;

  const summary = useMemo(
    () => impactSummary(requests, listings, FACTORIES),
    [requests, listings],
  );
  const openListings = useMemo(
    () =>
      listings.filter(
        (listing) =>
          listing.factoryId === factoryId && listing.status === "open",
      ),
    [factoryId, listings],
  );
  const incoming = useMemo(
    () => getIncoming(listings, requests, factoryId),
    [factoryId, listings, requests],
  );
  const listingMatches = useMemo(
    () =>
      openListings.map((listing) => ({
        listing,
        matches: findMatches(listing, listings, FACTORIES, requests).matches,
      })),
    [openListings, listings, requests],
  );
  const recentDeals = useMemo(
    () =>
      summary.deals
        .filter((deal) => {
          const offer = listings.find(
            (listing) => listing.id === deal.request.offerListingId,
          );
          const need = listings.find(
            (listing) => listing.id === deal.request.needListingId,
          );
          return (
            offer?.factoryId === factoryId || need?.factoryId === factoryId
          );
        })
        .sort((a, b) =>
          (b.request.decidedAt ?? b.request.createdAt).localeCompare(
            a.request.decidedAt ?? a.request.createdAt,
          ),
        )
        .slice(0, 4),
    [factoryId, listings, summary.deals],
  );

  const firstRequest = incoming[0];
  const strongest = [...listingMatches]
    .filter(({ matches }) => matches.length > 0)
    .sort((a, b) => b.matches[0].score - a.matches[0].score)[0];
  const action = firstRequest
    ? {
        eyebrow: "A request needs your attention",
        title: `Review ${incoming.length} incoming request${incoming.length === 1 ? "" : "s"}`,
        description:
          "A partner is waiting to hear from you. Review the details and accept or decline.",
        label: "Review requests",
        to: "/listings" as const,
      }
    : strongest
      ? {
          eyebrow: "Your strongest opportunity",
          title: `A ${strongest.matches[0].label.toLowerCase()} is waiting`,
          description: `${strongest.matches[0].partnerFactory.name} could use your ${MATERIALS[strongest.listing.material].name.toLowerCase()}. Compare the match and start a conversation.`,
          label: "Review top match",
          to: "/matches/$listingId" as const,
          listingId: strongest.listing.id,
        }
      : openListings.length
        ? {
            eyebrow: "Keep things moving",
            title: "Find a partner for your listings",
            description:
              "Browse your open listings and see whether a new partner has joined the network.",
            label: "Check my listings",
            to: "/matches" as const,
          }
        : {
            eyebrow: "Get started",
            title: "List a material to find a partner",
            description:
              "Share what your factory has available or needs, and Ouro will find nearby matches.",
            label: "Post a listing",
            to: "/post" as const,
          };

  const partnerForRequest = (request: DealRequest) => {
    const offer = listings.find(
      (listing) => listing.id === request.offerListingId,
    );
    const need = listings.find(
      (listing) => listing.id === request.needListingId,
    );
    const mine = [offer, need].find(
      (listing) => listing?.factoryId === factoryId,
    );
    const partner = [offer, need].find(
      (listing) => listing && listing.id !== mine?.id,
    );
    const material = offer ? MATERIALS[offer.material] : null;
    return {
      factory: FACTORIES.find(
        (candidate) => candidate.id === partner?.factoryId,
      ),
      material,
      tonnes: Math.min(offer?.tonnesPerMonth ?? 0, need?.tonnesPerMonth ?? 0),
      isSeller: offer?.factoryId === factoryId,
    };
  };

  const partnerForDeal = (request: DealRequest) => {
    const offer = listings.find(
      (listing) => listing.id === request.offerListingId,
    );
    const need = listings.find(
      (listing) => listing.id === request.needListingId,
    );
    const mine = [offer, need].find(
      (listing) => listing?.factoryId === factoryId,
    );
    const partner = [offer, need].find(
      (listing) => listing && listing.id !== mine?.id,
    );
    return {
      factory: FACTORIES.find(
        (candidate) => candidate.id === partner?.factoryId,
      ),
      isSeller: offer?.factoryId === factoryId,
    };
  };

  return (
    <div className="space-y-8">
      <section className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <div className="bg-ink text-paper rounded-xl p-6 sm:p-8">
          <p className="text-signal text-sm font-semibold tracking-wide uppercase">
            {action.eyebrow}
          </p>
          <h1 className="font-display mt-3 max-w-2xl text-3xl leading-tight font-bold sm:text-4xl">
            {action.title}
          </h1>
          <p className="text-paper/75 mt-3 max-w-xl">{action.description}</p>
          <Link
            to={action.to}
            params={
              "listingId" in action
                ? { listingId: action.listingId }
                : undefined
            }
            className="bg-signal text-ink hover:bg-signal/90 mt-6 inline-flex rounded-md px-4 py-2.5 font-semibold"
          >
            {action.label}
            <span aria-hidden="true" className="ml-2">
              →
            </span>
          </Link>
        </div>

        <div className="border-line bg-paper grid grid-cols-2 gap-px overflow-hidden rounded-xl border">
          <div className="p-5">
            <p className="text-muted text-sm">Open listings</p>
            <p className="font-display mt-1 text-3xl font-bold">
              {openListings.length}
            </p>
          </div>
          <div className="p-5">
            <p className="text-muted text-sm">Requests waiting</p>
            <p className="font-display mt-1 text-3xl font-bold">
              {incoming.length}
            </p>
          </div>
          <div className="border-line col-span-2 border-t p-5">
            <p className="text-muted text-sm">Your recent deals</p>
            <p className="font-display mt-1 text-3xl font-bold">
              {
                summary.deals.filter((deal) => {
                  const offer = listings.find(
                    (listing) => listing.id === deal.request.offerListingId,
                  );
                  const need = listings.find(
                    (listing) => listing.id === deal.request.needListingId,
                  );
                  return (
                    offer?.factoryId === factoryId ||
                    need?.factoryId === factoryId
                  );
                }).length
              }
            </p>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-muted text-sm font-semibold tracking-wide uppercase">
                Needs a response
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold">
                Requests waiting for you
              </h2>
            </div>
            {incoming.length > 0 && (
              <Link
                to="/listings"
                className="text-loop-dark shrink-0 text-sm font-semibold underline"
              >
                Review all
              </Link>
            )}
          </div>

          {incoming.length > 0 ? (
            <ul className="divide-line border-line bg-paper mt-4 divide-y rounded-xl border">
              {incoming.slice(0, 3).map((request) => {
                const partner = partnerForRequest(request);
                return (
                  <li key={request.id} className="flex items-center gap-3 p-4">
                    <span className="bg-signal/40 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg">
                      ↗
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {partner.factory?.name ?? "A nearby factory"}
                      </p>
                      <p className="text-muted mt-0.5 text-sm">
                        {partner.isSeller ? "Wants to buy" : "Can supply"}{" "}
                        {partner.material?.name.toLowerCase() ??
                          "your material"}
                        {partner.tonnes > 0
                          ? ` · up to ${formatTonnes(partner.tonnes)}/month`
                          : ""}
                      </p>
                    </div>
                    <Link
                      to="/listings"
                      aria-label={`Review request from ${partner.factory?.name ?? "a nearby factory"}`}
                      className="text-loop-dark shrink-0 text-sm font-semibold"
                    >
                      Review →
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="border-line bg-paper text-muted mt-4 rounded-xl border p-5 text-sm">
              No requests waiting. New partner requests will show up here.
            </div>
          )}
        </section>

        <section>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-muted text-sm font-semibold tracking-wide uppercase">
                Recently completed
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold">
                Your recent deals
              </h2>
            </div>
            <Link
              to="/impact"
              className="text-loop-dark shrink-0 text-sm font-semibold underline"
            >
              View impact
            </Link>
          </div>

          {recentDeals.length > 0 ? (
            <ul className="divide-line border-line bg-paper mt-4 divide-y rounded-xl border">
              {recentDeals.map(({ request, material, economics }) => {
                const partner = partnerForDeal(request);
                const mySavings = partner.isSeller
                  ? economics.sellerSavings
                  : economics.buyerSavings;
                const date = new Date(
                  request.decidedAt ?? request.createdAt,
                ).toLocaleDateString("en", {
                  month: "short",
                  day: "numeric",
                });
                return (
                  <li
                    key={request.id}
                    className="flex flex-wrap items-center gap-3 p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {partner.factory?.name ?? "Partner factory"}
                      </p>
                      <div className="text-muted mt-1 flex flex-wrap items-center gap-2 text-sm">
                        <MaterialTag material={material} />
                        <span>·</span>
                        <span>{formatTonnes(economics.tonnes)}/month</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-loop-dark text-sm font-semibold">
                        {formatRp(mySavings)}/mo saved
                      </p>
                      <p className="text-muted mt-1 text-xs">{date}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="border-line bg-paper text-muted mt-4 rounded-xl border p-5 text-sm">
              Accepted deals with {factory?.name ?? "your factory"} will appear
              here.
            </div>
          )}
        </section>
      </div>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-muted text-sm font-semibold tracking-wide uppercase">
              Opportunities
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold">
              Your open listings
            </h2>
          </div>
          <Link
            to="/post"
            className="bg-loop text-paper hover:bg-loop-dark rounded-md px-4 py-2 text-sm font-semibold"
          >
            + Post a listing
          </Link>
        </div>

        {listingMatches.length > 0 ? (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {listingMatches.map(({ listing, matches }) => (
              <li
                key={listing.id}
                className="border-line bg-paper flex min-w-0 items-center gap-4 rounded-xl border p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-semibold tracking-wide uppercase ${
                        listing.side === "offering"
                          ? "bg-loop/15 text-loop-dark"
                          : "bg-signal/40"
                      }`}
                    >
                      {listing.side === "offering" ? "Offering" : "Needing"}
                    </span>
                    <MaterialTag material={listing.material} />
                  </div>
                  <p className="text-muted mt-2 text-sm">
                    {formatTonnes(listing.tonnesPerMonth)}/month ·{" "}
                    {matches.length} match{matches.length === 1 ? "" : "es"}
                  </p>
                  {matches[0] ? (
                    <p className="mt-1 truncate text-sm">
                      Top match:{" "}
                      <span className="font-medium">
                        {matches[0].partnerFactory.name}
                      </span>
                    </p>
                  ) : (
                    <p className="text-muted mt-1 text-sm">
                      No matches yet — check back later
                    </p>
                  )}
                </div>
                {matches[0] ? (
                  <div className="flex shrink-0 flex-col items-center">
                    <MatchRing score={matches[0].score} size={48} />
                    <span className="text-muted text-xs">top score</span>
                  </div>
                ) : null}
                <Link
                  to="/matches/$listingId"
                  params={{ listingId: listing.id }}
                  aria-label={`See ${matches.length} matches for ${MATERIALS[listing.material].name}`}
                  className="text-loop-dark shrink-0 text-sm font-semibold"
                >
                  View →
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="border-line bg-paper mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5">
            <p className="text-muted text-sm">
              No open listings yet. Add a material to start finding partners.
            </p>
            <Link
              to="/post"
              className="text-loop-dark text-sm font-semibold underline"
            >
              Post a listing
            </Link>
          </div>
        )}
      </section>

      <p className="text-muted border-line border-t pt-4 text-xs">
        Across Ouro: {formatTonnes(summary.monthly.tonnes)}/month diverted ·{" "}
        {formatRp(summary.monthly.rpSaved)}/month saved ·{" "}
        {formatRp(summary.annual.platformFee)}/year platform fees. Illustrative
        figures.
      </p>
    </div>
  );
}
