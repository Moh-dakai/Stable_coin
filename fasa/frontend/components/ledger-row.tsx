import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { formatCurrency, type Transaction } from "@/lib/types";

export function LedgerRow({ tx }: { tx: Transaction }) {
  const isIn = tx.direction === "in";

  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/70 px-5 py-4 last:border-b-0">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
            isIn ? "bg-success-pale text-success" : "bg-ochre-pale text-ochre"
          }`}
        >
          {isIn ? (
            <ArrowDownLeft size={16} strokeWidth={2.5} />
          ) : (
            <ArrowUpRight size={16} strokeWidth={2.5} />
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-ink">{tx.counterparty}</p>
          <p className="text-xs text-ink-muted">{tx.place}</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden text-right sm:block">
          <p className="text-xs text-ink-muted">{tx.invoice_no}</p>
          <p className="text-xs text-ink-muted">
            {new Date(tx.date).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}
          </p>
        </div>

        <span
          className={`hidden rounded-full px-2.5 py-1 text-xs font-medium sm:inline-block ${
            tx.status === "settled"
              ? "bg-success-pale text-success"
              : "bg-ochre-pale text-ochre"
          }`}
        >
          {tx.status === "settled" ? "Settled" : "Pending"}
        </span>

        <p
          className={`w-28 text-right font-mono text-sm font-medium ${
            isIn ? "text-success" : "text-ink"
          }`}
        >
          {isIn ? "+" : "\u2212"}
          {formatCurrency(tx.amount, tx.currency)}
        </p>
      </div>
    </div>
  );
}
