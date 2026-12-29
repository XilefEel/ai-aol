import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { DEMO_PASSWORD, accountEmail, findAccount } from "../data/accounts";
import { FACTORIES } from "../data/factories";
import { useStore } from "../store/store";

export const Route = createFileRoute("/signin")({ component: SignIn });

function SignIn() {
  const signIn = useStore((s) => s.signIn);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const picked = FACTORIES.find(
    (f) => accountEmail(f.id) === email.trim().toLowerCase(),
  )?.id;

  const pick = (factoryId: string) => {
    setEmail(accountEmail(factoryId));
    setPassword(DEMO_PASSWORD);
    setError("");
  };

  const submit = (e: React.SubmitEvent) => {
    e.preventDefault();
    const factory = findAccount(email, password);
    if (!factory) {
      setError(
        "Email or password not recognised. Use one of the demo accounts.",
      );
      return;
    }
    signIn(factory.id);
    navigate({ to: "/dashboard" });
  };

  return (
    <section className="flex min-h-[calc(100vh-8rem)] items-center justify-center py-8">
      <div className="w-full max-w-md">
        <header className="mb-6 text-center">
          <h1 className="text-4xl leading-tight font-bold">Sign in to Ouro</h1>
          <p className="mt-2 text-muted">
            One factory's waste is another factory's input.
          </p>
        </header>

        <form
          onSubmit={submit}
          className="space-y-5 rounded-lg border border-line bg-paper p-6"
        >
          <div>
            <label htmlFor="factory" className="block text-sm font-semibold">
              Demo factory
            </label>

            <div className="relative mt-2">
              <select
                id="factory"
                value={picked ?? ""}
                onChange={(e) => {
                  if (e.target.value) {
                    pick(e.target.value);
                  } else {
                    setEmail("");
                    setPassword("");
                    setError("");
                  }
                }}
                className="w-full appearance-none rounded-md border border-line bg-concrete px-3 py-3 pr-10 text-sm font-medium transition-colors hover:border-ink focus:border-loop focus:ring-2 focus:ring-loop/20 focus:outline-none"
              >
                <option value="">Choose a factory (optional)</option>
                {FACTORIES.map((factory) => (
                  <option key={factory.id} value={factory.id}>
                    {factory.name}
                  </option>
                ))}
              </select>

              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted"
              >
                <path
                  d="m5 7.5 5 5 5-5"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.75"
                />
              </svg>
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-semibold">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="off"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              className="mt-2 w-full rounded-md border border-line bg-concrete px-3 py-2"
              placeholder="ops@yourfactory.test"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="off"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              className="mt-2 w-full rounded-md border border-line bg-concrete px-3 py-2"
            />
          </div>

          <p role="alert" className="min-h-5 text-sm text-alert">
            {error}
          </p>

          <button
            type="submit"
            className="w-full rounded-md bg-loop px-4 py-3 font-semibold text-paper hover:bg-loop-dark"
          >
            Sign in
          </button>
        </form>
      </div>
    </section>
  );
}
