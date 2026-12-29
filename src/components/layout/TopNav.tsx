import { Link } from "@tanstack/react-router";
import { getIncoming, useStore } from "../../store/store";
import { FactoryMenu } from "./FactoryMenu";
import { Logo } from "./Logo";

const NAV: {
  to: "/dashboard" | "/matches" | "/post" | "/listings";
  label: string;
}[] = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/matches", label: "Matches" },
  { to: "/post", label: "Post a listing" },
  { to: "/listings", label: "My listings" },
];

export function TopNav() {
  const listings = useStore((s) => s.listings);
  const requests = useStore((s) => s.requests);
  const factoryId = useStore((s) => s.currentFactoryId);
  const waiting = getIncoming(listings, requests, factoryId).length;

  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-8">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 font-display text-xl font-bold"
          >
            <Logo /> Ouro
          </Link>

          <nav className="flex gap-5 text-sm font-medium">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="text-muted hover:text-ink"
                activeProps={{
                  className:
                    "text-ink underline decoration-loop decoration-2 underline-offset-8",
                }}
              >
                {n.label}
                {n.to === "/listings" && waiting > 0 && (
                  <span className="ml-1.5 rounded-full bg-signal px-1.5 py-0.5 text-xs font-bold text-ink">
                    {waiting}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </div>
        <FactoryMenu />
      </div>
    </header>
  );
}
