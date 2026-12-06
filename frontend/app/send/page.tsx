"use client";

import { useEffect, useState } from "react";
import { Check, ChevronRight, Loader2, AlertCircle } from "lucide-react";
import { formatCurrency, type Destination, type PaymentReceipt } from "@/lib/types";
import { getDestinations, sendPayment } from "@/lib/api";

type Step = "loading" | "details" | "review" | "sending" | "done" | "error";

export default function SendPage() {
  const [step, setStep] = useState<Step>("loading");
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [destId, setDestId] = useState<string | null>(null);
  const [amount, setAmount] = useState("150000");
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDestinations()
      .then((list) => {
        setDestinations(list);
        setDestId(list[0]?.id ?? null);
        setStep("details");
      })
      .catch(() => setStep("error"));
  }, []);

  const destination = destinations.find((d) => d.id === destId);
  const amountNum = Number(amount) || 0;
  const feeEstimate = Math.round(amountNum * 0.012);

  function handleReview(e: React.FormEvent) {
    e.preventDefault();
    setStep("review");
  }

  async function handleConfirm() {
    if (!destination) return;
    setStep("sending");
    try {
      const r = await sendPayment(destination.id, amountNum);
      setReceipt(r);
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("error");
    }
  }

  if (step === "loading") {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 size={22} className="animate-spin text-indigo" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-8 py-10">
      <h1 className="font-display text-3xl font-semibold text-ink">Send payment</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Settles directly at the destination market — no bank routing, no waiting.
      </p>

      <div className="mt-8 rounded-xl border border-border bg-paper-raised p-6">
        {step === "error" && (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ochre-pale text-ochre">
              <AlertCircle size={22} strokeWidth={2.5} />
            </div>
            <p className="font-display text-lg font-semibold text-ink">Couldn&apos;t reach the API</p>
            <p className="text-sm text-ink-muted">
              {error ?? "Make sure the FastAPI backend is running on port 8000."}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 text-sm font-medium text-indigo hover:underline"
            >
              Retry
            </button>
          </div>
        )}

        {step === "details" && destination && (
          <form onSubmit={handleReview} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Pay to</label>
              <div className="space-y-2">
                {destinations.map((d) => (
                  <label
                    key={d.id}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-3 transition-colors ${
                      destId === d.id
                        ? "border-indigo bg-indigo-pale"
                        : "border-border hover:border-ink-muted/40"
                    }`}
                  >
                    <span>
                      <span className="block text-sm font-medium text-ink">{d.name}</span>
                      <span className="block text-xs text-ink-muted">{d.place}</span>
                    </span>
                    <input
                      type="radio"
                      name="destination"
                      className="h-4 w-4 accent-indigo"
                      checked={destId === d.id}
                      onChange={() => setDestId(d.id)}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Amount (NGN)</label>
              <div className="flex items-center rounded-lg border border-border px-4 py-3 focus-within:border-indigo">
                <span className="mr-2 font-mono text-ink-muted">₦</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-transparent font-mono text-lg text-ink outline-none"
                  min={0}
                />
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">
                Estimated fee: {formatCurrency(feeEstimate)} (1.2%)
              </p>
            </div>

            <button
              type="submit"
              disabled={amountNum <= 0}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo py-3 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              Review payment
              <ChevronRight size={16} />
            </button>
          </form>
        )}

        {step === "review" && destination && (
          <div className="space-y-5">
            <div className="rounded-lg bg-paper p-4">
              <div className="flex justify-between border-b border-border py-2 text-sm">
                <span className="text-ink-muted">To</span>
                <span className="font-medium text-ink">{destination.name}</span>
              </div>
              <div className="flex justify-between border-b border-border py-2 text-sm">
                <span className="text-ink-muted">Amount</span>
                <span className="font-mono font-medium text-ink">{formatCurrency(amountNum)}</span>
              </div>
              <div className="flex justify-between border-b border-border py-2 text-sm">
                <span className="text-ink-muted">Estimated fee</span>
                <span className="font-mono text-ink">{formatCurrency(feeEstimate)}</span>
              </div>
              <div className="flex justify-between py-2 text-sm">
                <span className="text-ink-muted">Arrives as</span>
                <span className="font-medium text-ink">{destination.currency}, in seconds</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setStep("details")}
                className="flex-1 rounded-lg border border-border py-3 text-sm font-medium text-ink hover:bg-paper"
              >
                Back
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 rounded-lg bg-ochre py-3 text-sm font-medium text-indigo hover:opacity-90"
              >
                Confirm & send
              </button>
            </div>
          </div>
        )}

        {step === "sending" && (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <Loader2 size={28} className="animate-spin text-indigo" />
            <p className="text-sm text-ink-muted">Settling payment…</p>
          </div>
        )}

        {step === "done" && receipt && destination && (
          <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success-pale text-success">
              <Check size={22} strokeWidth={2.5} />
            </div>
            <p className="font-display text-xl font-semibold text-ink">Payment sent</p>
            <p className="text-sm text-ink-muted">
              {formatCurrency(receipt.transaction.amount)} settled to {destination.name} in{" "}
              {receipt.settlement_seconds}s. Invoice {receipt.transaction.invoice_no} added to your
              transactions.
            </p>
            {receipt.explorer_url && (
              <a
                href={receipt.explorer_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-indigo hover:underline"
              >
                View settlement on Stellar testnet ↗
              </a>
            )}
            <button
              onClick={() => {
                setStep("details");
                setReceipt(null);
                setAmount("150000");
              }}
              className="mt-3 text-sm font-medium text-indigo hover:underline"
            >
              Send another payment
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
