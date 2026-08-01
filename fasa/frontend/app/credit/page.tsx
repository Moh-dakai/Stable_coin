import { getCreditProfile } from "@/lib/api";
import { formatCurrency } from "@/lib/types";

function ScoreGauge({ score }: { score: number }) {
  const max = 850;
  const pct = Math.min(score / max, 1);
  const radius = 70;
  const circumference = Math.PI * radius; // half circle
  const offset = circumference * (1 - pct);

  return (
    <svg viewBox="0 0 180 100" className="w-full max-w-[220px]">
      <path
        d="M 15 95 A 70 70 0 0 1 165 95"
        fill="none"
        stroke="var(--border)"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M 15 95 A 70 70 0 0 1 165 95"
        fill="none"
        stroke="var(--ochre)"
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
      />
      <text x="90" y="80" textAnchor="middle" className="fill-ink font-mono text-3xl font-medium">
        {score}
      </text>
    </svg>
  );
}

export default async function CreditPage() {
  const c = await getCreditProfile();

  return (
    <div className="mx-auto max-w-5xl px-8 py-10">
      <h1 className="font-display text-3xl font-semibold text-ink">Trader profile</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Built automatically from your settled trade history.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col items-center rounded-xl border border-border bg-paper-raised p-6">
          <ScoreGauge score={c.score} />
          <p className="mt-2 text-sm font-medium text-ink">{c.score_label}</p>
          <span className="mt-2 rounded-full bg-ochre-pale px-3 py-1 text-xs font-medium text-ochre">
            {c.tier}
          </span>

          <div className="mt-6 w-full">
            <div className="flex justify-between text-xs text-ink-muted">
              <span>{c.tier}</span>
              <span>{c.next_tier}</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-indigo"
                style={{ width: `${c.next_tier_progress * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-paper-raised p-5">
            <p className="text-xs text-ink-muted">Months active</p>
            <p className="mt-1 font-mono text-2xl font-medium text-ink">{c.months_active}</p>
          </div>
          <div className="rounded-xl border border-border bg-paper-raised p-5">
            <p className="text-xs text-ink-muted">On-time settlement rate</p>
            <p className="mt-1 font-mono text-2xl font-medium text-ink">
              {Math.round(c.on_time_rate * 100)}%
            </p>
          </div>
          <div className="rounded-xl border border-border bg-paper-raised p-5">
            <p className="text-xs text-ink-muted">Transactions settled</p>
            <p className="mt-1 font-mono text-2xl font-medium text-ink">{c.total_settled}</p>
          </div>
          <div className="rounded-xl border border-border bg-paper-raised p-5">
            <p className="text-xs text-ink-muted">Volume, last 90 days</p>
            <p className="mt-1 font-mono text-2xl font-medium text-ink">
              {formatCurrency(c.volume_last_90_days)}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-indigo p-5 text-white sm:col-span-2">
            <p className="text-sm font-medium">Eligible for working-capital advance</p>
            <p className="mt-1 text-sm text-white/70">
              Your settlement history qualifies you for a short-term advance of up to{" "}
              {formatCurrency(500000)}, repaid automatically from future settlements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
