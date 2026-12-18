import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { LoopVisual } from "../components/LoopVisual";
import { FACTORIES } from "../data/factories";
import { MATERIALS, PLATFORM_FEE_RATE } from "../data/materials";
import { impactSummary } from "../lib/calculations";
import { formatRp, formatTonnes } from "../lib/format";
import { getFactory, getIncoming, useStore } from "../store/store";
import type { Listing } from "../types";

export const Route = createFileRoute("/")({ component: Home });

const join = (xs: string[]) =>
  xs.length > 1
    ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`
    : xs[0];
const names = (ls: Listing[]) =>
  join([...new Set(ls.map((l) => MATERIALS[l.material].name.toLowerCase()))]);

function pitch(factoryName: string, open: Listing[]) {
  const offers = open.filter((l) => l.side === "offering");
  const needs = open.filter((l) => l.side === "needing");
  if (offers.length && needs.length)
    return `${factoryName} has ${names(offers)} to move and needs ${names(needs)}. Ouro finds partners on both sides.`;
  if (offers.length)
    return `${factoryName} has ${names(offers)} to move. Ouro finds the nearby factory that needs it, so waste becomes an input.`;
  if (needs.length)
    return `${factoryName} needs ${names(needs)}. Ouro finds nearby factories with it to spare, cheaper than virgin material.`;
  return "Post what you have or what you need, and Ouro finds the match.";
}

function Home() {
  const factory = getFactory(useStore((s) => s.currentFactoryId));
  const listings = useStore((s) => s.listings);
  const requests = useStore((s) => s.requests);
  const summary = useMemo(
    () => impactSummary(requests, listings, FACTORIES),
    [requests, listings],
  );
  const open = listings.filter(
    (l) => l.factoryId === factory?.id && l.status === "open",
  );
  const waiting = getIncoming(listings, requests, factory?.id ?? null).length;

  return (
    <div className="space-y-12">
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <p className="text-muted text-sm font-semibold tracking-wide uppercase">
            Diverted from disposal each year
          </p>
          <p className="font-display mt-1 text-7xl leading-none font-bold">
            {formatTonnes(summary.annual.tonnes)}
          </p>
          <p className="text-muted mt-3">
            From {summary.deals.length} accepted deal
            {summary.deals.length === 1 ? "" : "s"}, saving{" "}
            {formatRp(summary.annual.rpSaved)}. Illustrative figures.
          </p>
          <p className="mt-6 max-w-md text-lg">
            {pitch(factory?.name ?? "Your factory", open)}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/post"
              className="bg-loop text-paper hover:bg-loop-dark rounded-md px-5 py-3 font-semibold"
            >
              Post a listing
            </Link>
            <Link
              to="/matches"
              className="border-ink hover:bg-ink hover:text-paper rounded-md border px-5 py-3 font-semibold"
            >
              See my matches
            </Link>
          </div>
          {waiting > 0 && (
            <Link
              to="/listings"
              className="bg-signal/40 mt-4 inline-block rounded-md px-3 py-2 text-sm font-semibold"
            >
              {waiting} request{waiting === 1 ? "" : "s"} waiting for you →
            </Link>
          )}
        </div>
        <LoopVisual />
      </section>

      <section className="border-line bg-paper rounded-lg border p-6">
        <h2 className="text-xl font-semibold">How Ouro earns</h2>
        <p className="text-muted mt-2 max-w-2xl">
          A {Math.round(PLATFORM_FEE_RATE * 100)}% success fee on the value of
          each accepted deal, paid by the seller. Factories pay nothing until
          they save money, and every savings figure here is after the fee. On
          the accepted deals above, that is{" "}
          <span className="bg-signal/40 text-ink rounded px-1.5 font-semibold">
            {formatRp(summary.annual.platformFee)}
          </span>{" "}
          a year.
        </p>
      </section>
    </div>
  );
}
