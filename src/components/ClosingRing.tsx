import { useEffect, useState } from "react";

/** An open ring that closes into a full loop, then shows a check mark. */
export function ClosingRing({ size = 96 }: { size?: number }) {
  const r = 40;
  const c = 2 * Math.PI * r;
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setClosed(true)),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="var(--color-line)"
        strokeWidth="9"
      />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="var(--color-loop)"
        strokeWidth="9"
        strokeDasharray={c}
        strokeDashoffset={closed ? 0 : c * 0.3}
        transform="rotate(-90 50 50)"
        style={{
          transition: "stroke-dashoffset 1.1s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />
      <path
        d="M31 51 L45 65 L70 35"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="60"
        strokeDashoffset={closed ? 0 : 60}
        style={{ transition: "stroke-dashoffset 0.4s ease-out 1s" }}
      />
    </svg>
  );
}
