interface Props {
  score: number;
  label: string;
  max?: number;
  tone?: "good" | "mid" | "low";
}

const tones = {
  good: { stroke: "#2F5D50", glow: "rgba(47,93,80,0.22)" },
  mid: { stroke: "#C24A1A", glow: "rgba(194,74,26,0.22)" },
  low: { stroke: "#B45309", glow: "rgba(180,83,9,0.22)" },
};

export default function ScoreRing({ score, label, max = 10, tone = "mid" }: Props) {
  const safe = Math.max(0, Math.min(max, score));
  const percent = max === 0 ? 0 : Math.round((safe / max) * 100);
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c - (c * percent) / 100;
  const colors = tones[tone];
  const display = Number.isInteger(safe) ? String(safe) : safe.toFixed(1);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-[132px] w-[132px]">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132" role="img" aria-label={`${label} ${display} من ${max}`}>
          <circle cx="66" cy="66" r={r} stroke="rgba(31,23,18,0.12)" strokeWidth="10" fill="none" />
          <circle
            cx="66"
            cy="66"
            r={r}
            stroke={colors.stroke}
            strokeWidth="10"
            fill="none"
            strokeDasharray={c}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 10px ${colors.glow})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold tracking-tight text-[var(--ink)]">{display}</span>
          <span className="text-[11px] font-semibold text-[var(--muted-text)]">/ {max}</span>
        </div>
      </div>
      <p className="text-sm font-semibold text-[var(--muted-text)]">{label}</p>
    </div>
  );
}
