import { Link, useNavigate } from "@tanstack/react-router";
import { getFactory, useStore } from "../../store/store";

export function FactoryMenu() {
  const factory = getFactory(useStore((s) => s.currentFactoryId));
  const signOut = useStore((s) => s.signOut);
  const navigate = useNavigate();
  if (!factory) return null;

  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="hidden text-right sm:block">
        <div className="leading-tight font-medium">{factory.name}</div>
        <div className="leading-tight text-muted">{factory.city}</div>
      </div>

      <Link
        to="/signin"
        className="rounded-md bg-ink px-3 py-1.5 font-medium text-paper hover:bg-loop-dark"
      >
        Switch account
      </Link>

      <button
        className="text-muted underline hover:text-ink"
        onClick={() => {
          signOut();
          navigate({ to: "/signin" });
        }}
      >
        Sign out
      </button>
    </div>
  );
}
