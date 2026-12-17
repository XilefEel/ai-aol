/** Waste goes one way, value comes back: the loop that Ouro closes. */
export function LoopVisual() {
  const Factory = ({
    x,
    label,
    sub,
  }: {
    x: number;
    label: string;
    sub: string;
  }) => (
    <g transform={`translate(${x} 40)`}>
      <path
        d="M0 80 V30 L22 18 V30 L44 18 V30 L66 18 V80 Z"
        fill="var(--color-ink)"
      />
      <rect x="52" y="0" width="8" height="26" fill="var(--color-ink)" />
      <rect x="12" y="50" width="10" height="10" fill="var(--color-concrete)" />
      <rect x="30" y="50" width="10" height="10" fill="var(--color-concrete)" />
      <rect x="48" y="50" width="10" height="10" fill="var(--color-concrete)" />
      <text
        x="33"
        y="104"
        textAnchor="middle"
        fontSize="13"
        fontWeight="600"
        fill="var(--color-ink)"
      >
        {label}
      </text>
      <text
        x="33"
        y="120"
        textAnchor="middle"
        fontSize="12"
        fill="var(--color-muted)"
      >
        {sub}
      </text>
    </g>
  );
  return (
    <svg
      viewBox="0 0 440 170"
      className="w-full max-w-md"
      role="img"
      aria-label="Waste from one factory flows to another, and payment and savings flow back, closing a loop"
    >
      <Factory x={20} label="Has waste" sub="pays to dispose" />
      <Factory x={354} label="Needs input" sub="pays full price" />
      <path
        d="M100 70 C170 20 270 20 340 70"
        fill="none"
        stroke="var(--color-loop)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M333 62 L342 72 L330 76"
        fill="none"
        stroke="var(--color-loop)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="220"
        y="30"
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill="var(--color-loop-dark)"
      >
        waste becomes material
      </text>
      <path
        d="M340 100 C270 150 170 150 100 100"
        fill="none"
        stroke="var(--color-signal)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M107 108 L98 98 L110 94"
        fill="none"
        stroke="var(--color-signal)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="220"
        y="156"
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill="var(--color-ink)"
      >
        revenue + lower costs
      </text>
    </svg>
  );
}
