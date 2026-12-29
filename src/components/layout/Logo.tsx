export function Logo() {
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
