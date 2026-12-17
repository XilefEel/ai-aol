import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { EmptyState } from "../components/EmptyState";
import { useStore } from "../store/store";

export const Route = createFileRoute("/matches/")({
  // Jump straight to the signed-in factory's first open listing.
  beforeLoad: () => {
    const { listings, currentFactoryId } = useStore.getState();
    const first = listings.find(
      (l) => l.factoryId === currentFactoryId && l.status === "open",
    );
    if (first)
      throw redirect({
        to: "/matches/$listingId",
        params: { listingId: first.id },
        replace: true,
      });
  },
  component: () => (
    <EmptyState title="No open listings">
      This factory has no open listings, so there is nothing to match yet.{" "}
      <Link to="/post" className="text-loop-dark font-semibold underline">
        Post a listing
      </Link>{" "}
      to see ranked partners.
    </EmptyState>
  ),
});
