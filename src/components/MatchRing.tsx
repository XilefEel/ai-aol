/** Score ring: the loop closes more the better the match (92 is almost a full circle). */
export function MatchRing({
  score,
  size = 64,
}: {
  score: number;
  size?: number;
}) {
  const r = 26;
  const c = 2 * Math.PI * r;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={`Match score ${score} out of 100`}
    >
      <circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke="var(--color-line)"
        strokeWidth="7"
      />
      <circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke="var(--color-loop)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={`${(c * score) / 100} ${c}`}
        transform="rotate(-90 32 32)"
      />
      <text
        x="32"
        y="39"
        textAnchor="middle"
        fontSize="20"
        fontWeight="700"
        fill="var(--color-ink)"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {score}
      </text>
    </svg>
  );
}
