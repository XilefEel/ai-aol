import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function PublicHeader({ signedIn }: { signedIn: boolean }) {
  const cta =
    "rounded-md bg-ink px-3 py-1.5 font-semibold text-paper hover:bg-loop-dark";
  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-xl font-bold"
        >
          <Logo /> Ouro
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium">
          <Link
            to="/impact"
            className="text-muted hover:text-ink"
            activeProps={{
              className:
                "text-ink underline decoration-loop decoration-2 underline-offset-8",
            }}
          >
            Impact
          </Link>

          {signedIn ? (
            <Link to="/dashboard" className={cta}>
              Go to dashboard
            </Link>
          ) : (
            <Link to="/signin" className={cta}>
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
