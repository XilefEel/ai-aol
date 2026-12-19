import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { MatchRing } from "../components/MatchRing";
import { MaterialTag } from "../components/MaterialTag";
import { FACTORIES } from "../data/factories";
import { MATERIALS } from "../data/materials";
import { impactSummary } from "../lib/calculations";
import { commitTonnes, remainingTonnes } from "../lib/capacity";
import { findMatches } from "../lib/matching";
import { formatRp, formatTonnes } from "../lib/format";
import { getFactory, getIncoming, useStore } from "../store/store";
import type { DealRequest, Listing } from "../types";

export const Route = createFileRoute("/")({ component: Home });

type Action = {
  eyebrow: string;
  title: string;
  description: string;
  label: string;
} & (
  | { to: "/listings" | "/matches" | "/post" }
  | { to: "/matches/$listingId"; listingId: string }
);

/** The other factory in a request or deal, and which side the current factory is on. */
function partnerOf(
  request: DealRequest,
  listings: Listing[],
  factoryId: string | null,
) {
  const offer = listings.find((l) => l.id === request.offerListingId);
  const need = listings.find((l) => l.id === request.needListingId);
  const isSeller = offer?.factoryId === factoryId;
  const theirs = isSeller ? need : offer;
  return {
    offer,
    need,
    isSeller,
    factory: FACTORIES.find((f) => f.id === theirs?.factoryId),
  };
}

function ActionLink({ action }: { action: Action }) {
  const className =
    "bg-signal text-ink hover:bg-signal/90 mt-6 inline-flex rounded-md px-4 py-2.5 font-semibold";
  const content = (
    <>
      {action.label}
      <span aria-hidden="true" className="ml-2">
        →
      </span>
    </>
  );
  if (action.to === "/matches/$listingId") {
    return (
      <Link
        to="/matches/$listingId"
        params={{ listingId: action.listingId }}
        className={className}
      >
        {content}
      </Link>
    );
  }
  return (
    <Link to={action.to} className={className}>
      {content}
    </Link>
  );
}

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
      listings.filter((l) => l.factoryId === factoryId && l.status === "open"),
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
  // All of this factory's accepted deals, newest first. The tile counts these; the list shows the latest few.
  const myDeals = useMemo(
    () =>
      summary.deals
        .filter(({ request }) => {
          const { offer, need } = partnerOf(request, listings, factoryId);
          return (
            offer?.factoryId === factoryId || need?.factoryId === factoryId
          );
        })
        .sort((a, b) =>
          (b.request.decidedAt ?? b.request.createdAt).localeCompare(
            a.request.decidedAt ?? a.request.createdAt,
          ),
        ),
    [factoryId, listings, summary.deals],
  );
  const recentDeals = myDeals.slice(0, 4);

  const strongest = [...listingMatches]
    .filter(({ matches }) => matches.length > 0)
    .sort((a, b) => b.matches[0].score - a.matches[0].score)[0];

  let action: Action;
  if (incoming.length > 0) {
    action = {
      eyebrow: "A request needs your attention",
      title: `Review ${incoming.length} incoming request${incoming.length === 1 ? "" : "s"}`,
      description:
        "A partner is waiting to hear from you. Review the details and accept or decline.",
      label: "Review requests",
      to: "/listings",
    };
  } else if (strongest) {
    const top = strongest.matches[0];
    const material = MATERIALS[strongest.listing.material].name.toLowerCase();
    const what =
      strongest.listing.side === "offering"
        ? `could use your ${material}`
        : `can supply the ${material} you need`;
    action = {
      eyebrow: "Your strongest opportunity",
      title: `Your best match is ${top.partnerFactory.name}`,
      description: `They ${what}. It scored ${top.score} out of 100 (${top.label.toLowerCase()}). Compare it and request contact.`,
      label: "Review top match",
      to: "/matches/$listingId",
      listingId: strongest.listing.id,
    };
  } else if (openListings.length > 0) {
    action = {
      eyebrow: "Keep things moving",
      title: "Find a partner for your listings",
      description:
        "Browse your open listings and see whether a new partner has joined the network.",
      label: "Check my listings",
      to: "/matches",
    };
  } else {
    action = {
      eyebrow: "Get started",
      title: "List a material to find a partner",
      description:
        "Share what your factory has available or needs, and Ouro will find nearby matches.",
      label: "Post a listing",
      to: "/post",
    };
  }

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
          <ActionLink action={action} />
        </div>

        <div className="border-line bg-paper divide-line grid grid-cols-2 divide-x overflow-hidden rounded-xl border">
          <div className="p-5">
            <p className="text-muted text-sm">Open listings</p>
            <p className="font-display mt-1 text-3xl font-bold">
              {openListings.length}
            </p>
          </div>
          <div className="p-5">
            <p className="text-muted text-sm">Accepted deals</p>
            <p className="font-display mt-1 text-3xl font-bold">
              {myDeals.length}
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
                const {
                  offer,
                  need,
                  isSeller,
                  factory: partner,
                } = partnerOf(request, listings, factoryId);
                const tonnes =
                  offer && need ? commitTonnes(offer, need, requests) : 0;

                return (
                  <li key={request.id} className="flex items-center gap-3 p-4">
                    <span className="bg-signal/40 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg">
                      ↗
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {partner?.name ?? "A nearby factory"}
                      </p>
                      <p className="text-muted mt-0.5 text-sm">
                        {isSeller ? "Wants to buy" : "Can supply"}{" "}
                        {offer
                          ? MATERIALS[offer.material].name.toLowerCase()
                          : "your material"}
                        {tonnes > 0
                          ? ` · up to ${formatTonnes(tonnes)}/month`
                          : ""}
                      </p>
                    </div>
                    <Link
                      to="/listings"
                      aria-label={`Review request from ${partner?.name ?? "a nearby factory"}`}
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
                const { isSeller, factory: partner } = partnerOf(
                  request,
                  listings,
                  factoryId,
                );
                const mySavings = isSeller
                  ? economics.sellerSavings
                  : economics.buyerSavings;
                const date = new Date(
                  request.decidedAt ?? request.createdAt,
                ).toLocaleDateString("en", { month: "short", day: "numeric" });
                return (
                  <li
                    key={request.id}
                    className="flex flex-wrap items-center gap-3 p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {partner?.name ?? "Partner factory"}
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
                    {formatTonnes(remainingTonnes(listing, requests))}/month ·{" "}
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
                      No matches yet. Check back later.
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
        {formatRp(summary.monthly.rpSaved)}/month saved, after Ouro's fee.
        Illustrative figures.
      </p>
    </div>
  );
}
