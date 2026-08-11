import Link from "next/link";
import { ArrowUpRight, ArrowDownLeft, TrendingUp } from "lucide-react";
import { getMerchant, getTransactions } from "@/lib/api";
import { formatCurrency } from "@/lib/types";
import { LedgerRow } from "@/components/ledger-row";

export default async function OverviewPage() {
  const [merchant, transactions] = await Promise.all([
    getMerchant(),
    getTransactions(),
  ]);
  const recent = transactions.slice(0, 4);

  return (
    <div className="mx-auto max-w-5xl px-8 py-10">
      <header className="mb-8 flex items-start justify-between">
        <div>
          <p className="text-sm text-ink-muted">{merchant.location}</p>
          <h1 className="font-display text-3xl font-semibold text-ink">
            Good morning, {merchant.name.split(" ")[0]}
          </h1>
        </div>
      </header>

      <div className="mb-8 overflow-hidden rounded-2xl bg-indigo text-white shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-6 px-7 pb-7 pt-7">
          <div>
            <p className="text-sm text-white/60">Available balance</p>
            <p className="mt-1 font-mono text-4xl font-medium tracking-tight">
              {formatCurrency(merchant.balance)}
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/send"
              className="flex items-center gap-2 rounded-lg bg-ochre px-4 py-2.5 text-sm font-medium text-indigo transition-opacity hover:opacity-90"
            >
              <ArrowUpRight size={16} strokeWidth={2.5} />
              Send payment
            </Link>
            <Link
              href="/transactions"
              className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
            >
              <ArrowDownLeft size={16} strokeWidth={2.5} />
              View transactions
            </Link>
          </div>
        </div>
        <div className="ledger-edge h-3 bg-white/95" />
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-paper-raised p-5">
          <p className="text-xs text-ink-muted">Settled this month</p>
          <p className="mt-1 font-mono text-xl font-medium text-ink">
            {formatCurrency(866700)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-paper-raised p-5">
          <p className="text-xs text-ink-muted">Avg. settlement time</p>
          <p className="mt-1 font-mono text-xl font-medium text-ink">48 sec</p>
        </div>
        <div className="rounded-xl border border-border bg-paper-raised p-5">
          <div className="flex items-center gap-1.5 text-xs text-ink-muted">
            <TrendingUp size={13} />
            Trader score
          </div>
          <p className="mt-1 font-mono text-xl font-medium text-ink">712 · Good standing</p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-paper-raised">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-display text-lg font-semibold text-ink">Recent activity</h2>
          <Link href="/transactions" className="text-sm font-medium text-indigo hover:underline">
            View all
          </Link>
        </div>
        <div>
          {recent.map((tx) => (
            <LedgerRow key={tx.id} tx={tx} />
          ))}
        </div>
      </div>
    </div>
  );
}
