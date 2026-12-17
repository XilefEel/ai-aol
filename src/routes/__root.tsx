import {
  createRootRoute,
  Navigate,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { TopNav } from "../components/layout/TopNav";
import { getFactory, useStore } from "../store/store";

export const Route = createRootRoute({ component: Shell });

function Shell() {
  const factory = getFactory(useStore((s) => s.currentFactoryId));
  const path = useRouterState({ select: (s) => s.location.pathname });

  // No factory chosen yet: everything except /signin redirects to it.
  if (!factory && path !== "/signin") return <Navigate to="/signin" replace />;

  return (
    <div className="min-h-screen">
      <TopNav signedIn={!!factory} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
