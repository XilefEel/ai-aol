import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { LoopVisual } from "../features/impact/LoopVisual";
import { FACTORIES } from "../data/factories";
import { PLATFORM_FEE_RATE } from "../data/materials";
import { impactSummary } from "../lib/calculations";
import { formatCo2, formatRp, formatTonnes } from "../lib/format";
import { useStore } from "../store/store";

export const Route = createFileRoute("/")({ component: Landing });

const STEPS = [
  {
    title: "Post what you have or need",
    body: "List a material, how many tonnes a month, and its condition. It takes under a minute.",
  },
  {
    title: "Get ranked matches",
    body: "Ouro finds nearby factories with the right material and condition, and scores each match from 0 to 100 with a clear breakdown.",
  },
  {
    title: "Connect and close the loop",
    body: "Accept a request and the tonnes are committed. Both factories see what they save, and the waste becomes someone else’s raw material.",
  },
];

function Landing() {
  const signedIn = useStore((s) => !!s.currentFactoryId);
  const listings = useStore((s) => s.listings);
  const requests = useStore((s) => s.requests);
  const { annual, deals } = useMemo(
    () => impactSummary(requests, listings, FACTORIES),
    [requests, listings],
  );

  const primary =
    "rounded-md bg-loop px-5 py-3 font-semibold text-paper hover:bg-loop-dark";
  const secondary =
    "rounded-md border border-ink px-5 py-3 font-semibold hover:bg-ink hover:text-paper";

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1 className="text-5xl leading-tight font-bold">
            One factory’s waste is another factory’s input.
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted">
            Ouro matches factories that have leftover material with nearby
            factories that need it, so waste becomes raw material and both sides
            save.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {signedIn ? (
              <Link to="/dashboard" className={primary}>
                Go to dashboard
              </Link>
            ) : (
              <Link to="/signin" className={primary}>
                Sign in
              </Link>
            )}
            <Link to="/impact" className={secondary}>
              See our impact
            </Link>
          </div>
        </div>
        <LoopVisual />
      </section>

      <section>
        <h2 className="text-3xl font-bold">How it works</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-4 border-ink pt-4">
              <span className="font-display text-4xl font-bold text-loop">
                {i + 1}
              </span>
              <h3 className="mt-2 text-xl font-semibold">{s.title}</h3>
              <p className="mt-1 text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-xl bg-ink p-8 text-paper">
        <p className="text-sm font-semibold tracking-wide text-signal uppercase">
          Across all factories on Ouro, per year
        </p>
        <div className="mt-4 grid gap-6 md:grid-cols-3">
          <div>
            <div className="font-display text-5xl leading-none font-bold">
              {formatTonnes(annual.tonnes)}
            </div>
            <div className="mt-1 text-paper/75">diverted from disposal</div>
          </div>
          <div>
            <div className="font-display text-5xl leading-none font-bold">
              {formatRp(annual.rpSaved)}
            </div>
            <div className="mt-1 text-paper/75">saved by factories</div>
          </div>
          <div>
            <div className="font-display text-5xl leading-none font-bold">
              {formatCo2(annual.co2Kg)}
            </div>
            <div className="mt-1 text-paper/75">CO₂ avoided</div>
          </div>
        </div>
        <p className="mt-6 text-sm text-paper/75">
          From {deals.length} accepted deal{deals.length === 1 ? "" : "s"}.{" "}
          <Link to="/impact" className="font-semibold text-signal underline">
            See the full impact and how we calculate it →
          </Link>
        </p>
      </section>

      <section>
        <h2 className="text-3xl font-bold">Simple pricing</h2>
        <p className="mt-2 max-w-2xl text-muted">
          Ouro charges a {Math.round(PLATFORM_FEE_RATE * 100)}% success fee on
          the value of each accepted deal, paid by the seller. Factories pay
          nothing until a deal closes and they start saving.
        </p>
      </section>
    </div>
  );
}
