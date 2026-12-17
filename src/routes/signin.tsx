import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FACTORIES } from "../data/factories";
import { useStore } from "../store/store";

export const Route = createFileRoute("/signin")({ component: SignIn });

// Placeholder: step 3 restyles this into the final factory cards.
function SignIn() {
  const signIn = useStore((s) => s.signIn);
  const navigate = useNavigate();
  return (
    <section>
      <h1 className="text-3xl font-bold">Choose a factory to sign in as</h1>
      <p className="text-muted mt-1">Demo mode: pick any factory.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FACTORIES.map((f) => (
          <button
            key={f.id}
            onClick={() => {
              signIn(f.id);
              navigate({ to: "/" });
            }}
            className="border-line bg-paper hover:border-loop rounded-lg border p-4 text-left"
          >
            <div className="font-display text-lg font-semibold">{f.name}</div>
            <div className="text-muted text-sm">
              {f.industry} · {f.city}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
