export type TxStatus = "settled" | "pending";

export type Transaction = {
  id: string;
  counterparty: string;
  place: string;
  direction: "in" | "out";
  amount: number;
  currency: string;
  date: string;
  status: TxStatus;
  invoice_no: string;
  stellar_tx_hash: string | null;
};

export type Merchant = {
  name: string;
  business: string;
  location: string;
  currency: string;
  balance: number;
};

export type Destination = {
  id: string;
  name: string;
  place: string;
  country: string;
  currency: string;
};

export type CreditProfile = {
  score: number;
  score_label: string;
  tier: string;
  months_active: number;
  on_time_rate: number;
  total_settled: number;
  volume_last_90_days: number;
  next_tier: string;
  next_tier_progress: number;
};

export type SettlementStep = { label: string; detail: string };

export type PaymentReceipt = {
  transaction: Transaction;
  fee: number;
  risk_score: number;
  settlement_seconds: number;
  steps: SettlementStep[];
  rail: "stellar-testnet" | "simulated";
  usdc_amount: string | null;
  stellar_tx_hash: string | null;
  explorer_url: string | null;
};

export function formatCurrency(amount: number, currency: string = "NGN") {
  const symbols: Record<string, string> = { NGN: "\u20A6", GHS: "GH\u20B5", XOF: "CFA" };
  const symbol = symbols[currency] ?? currency;
  return `${symbol}${amount.toLocaleString("en-NG")}`;
}
