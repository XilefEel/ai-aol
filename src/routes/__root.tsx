import {
  createRootRoute,
  Navigate,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { PublicFooter } from "../components/layout/PublicFooter";
import { PublicHeader } from "../components/layout/PublicHeader";
import { TopNav } from "../components/layout/TopNav";
import { getFactory, useStore } from "../store/store";

export const Route = createRootRoute({ component: Shell });

const PUBLIC_PATHS = ["/", "/signin", "/impact"];

function Shell() {
  const factory = getFactory(useStore((s) => s.currentFactoryId));
  const raw = useRouterState({ select: (s) => s.location.pathname });
  const path = raw.replace(/\/+$/, "") || "/";
  const isPublic = PUBLIC_PATHS.includes(path);

  if (!factory && !isPublic) return <Navigate to="/signin" replace />;

  return (
    <div className="min-h-screen">
      {isPublic ? <PublicHeader signedIn={!!factory} /> : <TopNav />}
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
      {isPublic && <PublicFooter />}
    </div>
  );
}
