import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { getFactory, useStore } from "../../store/store";

export function FactoryMenu() {
  const factory = getFactory(useStore((s) => s.currentFactoryId));
  const reset = useStore((s) => s.reset);
  const [confirming, setConfirming] = useState(false);
  if (!factory) return null;

  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="hidden text-right sm:block">
        <div className="leading-tight font-medium">{factory.name}</div>
        <div className="text-muted leading-tight">{factory.city}</div>
      </div>

      <Link
        to="/signin"
        className="bg-ink text-paper hover:bg-loop-dark rounded-md px-3 py-1.5 font-medium"
      >
        Switch factory
      </Link>

      {confirming ? (
        <span className="flex items-center gap-2">
          <span className="text-muted">Reset demo data?</span>

          <button
            className="bg-alert text-paper rounded-md px-2 py-1 font-medium"
            onClick={() => {
              reset();
              setConfirming(false);
            }}
          >
            Reset
          </button>

          <button
            className="text-muted px-2 py-1 underline"
            onClick={() => setConfirming(false)}
          >
            Cancel
          </button>
        </span>
      ) : (
        <button
          className="text-muted hover:text-ink underline"
          onClick={() => setConfirming(true)}
        >
          Reset
        </button>
      )}
    </div>
  );
}
