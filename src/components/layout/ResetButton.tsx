import { useState } from "react";
import { useStore } from "../../store/store";

export function ResetButton() {
  const reset = useStore((s) => s.reset);
  const [confirming, setConfirming] = useState(false);
  return confirming ? (
    <span className="flex items-center gap-2">
      <span>Reset all saved data?</span>
      <button
        className="rounded-md bg-alert px-2 py-1 font-medium text-paper"
        onClick={() => {
          reset();
          setConfirming(false);
        }}
      >
        Reset
      </button>

      <button
        className="px-2 py-1 underline"
        onClick={() => setConfirming(false)}
      >
        Cancel
      </button>
    </span>
  ) : (
    <button
      className="underline hover:text-ink"
      onClick={() => setConfirming(true)}
    >
      Reset saved data
    </button>
  );
}
