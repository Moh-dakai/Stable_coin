import { Download } from "lucide-react";
import { getTransactions } from "@/lib/api";
import { LedgerRow } from "@/components/ledger-row";

export default async function TransactionsPage() {
  const transactions = await getTransactions();

  return (
    <div className="mx-auto max-w-5xl px-8 py-10">
      <header className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Transactions</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Every payment settled, with an invoice generated automatically.
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-border bg-paper-raised px-4 py-2.5 text-sm font-medium text-ink hover:bg-paper">
          <Download size={16} />
          Export
        </button>
      </header>

      <div className="overflow-hidden rounded-xl border border-border bg-paper-raised">
        <div className="ledger-edge h-3 bg-paper" />
        {transactions.map((tx) => (
          <LedgerRow key={tx.id} tx={tx} />
        ))}
      </div>
    </div>
  );
}
