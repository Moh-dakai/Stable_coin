import type { Merchant, Transaction, CreditProfile, Destination, PaymentReceipt } from "./types";

// Server-side calls (SSR, inside Docker) may need to reach the backend by its
// container/service name; the browser always needs a URL it can resolve
// itself. API_URL_INTERNAL lets docker-compose point these two places
// differently; everywhere else (plain `npm run dev`) they're the same value.
const API_URL =
  typeof window === "undefined"
    ? process.env.API_URL_INTERNAL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
    : process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `Request to ${path} failed with ${res.status}`);
  }
  return res.json();
}

export const getMerchant = () => apiFetch<Merchant>("/api/merchant");
export const getTransactions = () => apiFetch<Transaction[]>("/api/transactions");
export const getCreditProfile = () => apiFetch<CreditProfile>("/api/credit");
export const getDestinations = () => apiFetch<Destination[]>("/api/destinations");

export const sendPayment = (destination_id: string, amount: number) =>
  apiFetch<PaymentReceipt>("/api/payments", {
    method: "POST",
    body: JSON.stringify({ destination_id, amount }),
  });
