import { useEffect, useState } from "react";

const reducedMotion = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Counts from one number to another. With reduced motion on, it shows the final number straight away. */
export function CountUp({
  from,
  to,
  format,
  duration = 1300,
}: {
  from: number;
  to: number;
  format: (n: number) => string;
  duration?: number;
}) {
  const [v, setV] = useState(() => (reducedMotion() ? to : from));

  useEffect(() => {
    if (reducedMotion()) {
      setV(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      setV(from + (to - from) * (1 - Math.pow(1 - p, 3))); // ease out
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from, to, duration]);

  return <span aria-label={format(to)}>{format(v)}</span>;
}
