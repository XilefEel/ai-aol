import { Link } from "@tanstack/react-router";
import { getIncoming, useStore } from "../../store/store";
import { FactoryMenu } from "./FactoryMenu";

function Logo() {
  // Open ring: the loop that closes when a match is accepted
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
      <circle
        cx="13"
        cy="13"
        r="10"
        fill="none"
        stroke="var(--color-line)"
        strokeWidth="4"
      />
      <circle
        cx="13"
        cy="13"
        r="10"
        fill="none"
        stroke="var(--color-loop)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="50 63"
        transform="rotate(-90 13 13)"
      />
    </svg>
  );
}

// Add each link here as its route is built (matches, post, listings, impact).
const NAV: {
  to: "/" | "/matches" | "/post" | "/listings" | "/impact";
  label: string;
}[] = [
  { to: "/", label: "Home" },
  { to: "/matches", label: "Matches" },
  { to: "/post", label: "Post a listing" },
  { to: "/listings", label: "My listings" },
  { to: "/impact", label: "Impact" },
];

export function TopNav({ signedIn }: { signedIn: boolean }) {
  const listings = useStore((s) => s.listings);
  const requests = useStore((s) => s.requests);
  const factoryId = useStore((s) => s.currentFactoryId);
  const waiting = getIncoming(listings, requests, factoryId).length;

  return (
    <header className="border-line bg-paper border-b">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="font-display flex items-center gap-2 text-xl font-bold"
          >
            <Logo /> Ouro
          </Link>

          {signedIn && (
            <nav className="flex gap-5 text-sm font-medium">
              {NAV.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  activeOptions={{ exact: n.to === "/" }}
                  className="text-muted hover:text-ink"
                  activeProps={{
                    className:
                      "text-ink underline decoration-loop decoration-2 underline-offset-8",
                  }}
                >
                  {n.label}
                  {n.to === "/listings" && waiting > 0 && (
                    <span className="bg-signal text-ink ml-1.5 rounded-full px-1.5 py-0.5 text-xs font-bold">
                      {waiting}
                    </span>
                  )}
                </Link>
              ))}
            </nav>
          )}
        </div>
        <FactoryMenu />
      </div>
    </header>
  );
}
