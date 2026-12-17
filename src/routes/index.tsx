import { createFileRoute } from "@tanstack/react-router";
import { getFactory, getIncoming, useStore } from "../store/store";

export const Route = createFileRoute("/")({ component: Home });

// Placeholder: proves the store and persistence work. Replaced by the real Home page later.
function Home() {
  const factory = getFactory(useStore((s) => s.currentFactoryId));
  const listings = useStore((s) => s.listings);
  const requests = useStore((s) => s.requests);
  const myListings = listings.filter((l) => l.factoryId === factory?.id);
  const incoming = getIncoming(listings, requests, factory?.id ?? null);
  return (
    <section>
      <h1 className="text-3xl font-bold">{factory?.name}</h1>
      <p className="text-muted mt-1">{factory?.blurb}</p>
      <p className="mt-6">
        {myListings.length} listing{myListings.length === 1 ? "" : "s"} ·{" "}
        {incoming.length} incoming request{incoming.length === 1 ? "" : "s"}
      </p>
    </section>
  );
}
