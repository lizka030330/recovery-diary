interface Props {
  done: number;
  total: number;
  size?: number;
}

/** Кільце «N з M» як у прототипі v2. */
export function ProgressRing({ done, total, size = 54 }: Props) {
  const r = 14;
  const len = 2 * Math.PI * r;
  const part = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <svg
      className="ring"
      width={size}
      height={size}
      viewBox="0 0 36 36"
      role="img"
      aria-label={`Виконано ${done} з ${total}`}
    >
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--track)" strokeWidth="4" />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke="var(--mint)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${part * len} ${len}`}
        transform="rotate(-90 18 18)"
      />
      <text x="18" y="21.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="currentColor">
        {done}/{total}
      </text>
    </svg>
  );
}
