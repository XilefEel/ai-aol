import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FACTORIES } from "../data/factories";
import { SEED_LISTINGS } from "../data/listings";
import { MATERIALS } from "../data/materials";
import { useStore } from "../store/store";

export const Route = createFileRoute("/signin")({ component: SignIn });

// Demo story: start as the seller, then switch to the buyer.
const STORY: Record<string, string> = {
  f01: "Start here: the seller",
  f02: "Then switch to: the buyer",
};

function SignIn() {
  const signIn = useStore((s) => s.signIn);
  const navigate = useNavigate();

  return (
    <section>
      <h1 className="max-w-2xl text-4xl leading-tight font-bold">
        One factory's waste is another factory's input.
      </h1>
      <p className="text-muted mt-3 max-w-2xl">
        Choose a factory to sign in as. Demo mode: no password, pick any
        factory.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FACTORIES.map((f) => {
          const first = SEED_LISTINGS.find((l) => l.factoryId === f.id);
          const color = first
            ? MATERIALS[first.material].color
            : "var(--color-loop)";
          return (
            <button
              key={f.id}
              onClick={() => {
                signIn(f.id);
                navigate({ to: "/matches" });
              }}
              className="border-line bg-paper hover:border-ink flex overflow-hidden rounded-lg border text-left transition-colors"
            >
              <span className="w-2 shrink-0" style={{ background: color }} />
              <span className="p-4">
                {STORY[f.id] && (
                  <span className="bg-signal/40 mb-2 inline-block rounded px-2 py-0.5 text-xs font-semibold">
                    {STORY[f.id]}
                  </span>
                )}
                <span className="font-display block text-lg leading-tight font-semibold">
                  {f.name}
                </span>
                <span className="text-muted block text-sm">
                  {f.industry} · {f.city}
                </span>
                <span className="mt-2 block text-sm">{f.blurb}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
