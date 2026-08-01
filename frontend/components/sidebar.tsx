"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, ArrowLeftRight, Receipt, Gauge, Store } from "lucide-react";
import type { Merchant } from "@/lib/types";

const links = [
  { href: "/", label: "Overview", icon: LayoutGrid },
  { href: "/send", label: "Send payment", icon: ArrowLeftRight },
  { href: "/transactions", label: "Transactions", icon: Receipt },
  { href: "/credit", label: "Trader profile", icon: Gauge },
];

export function Sidebar({ merchant }: { merchant: Merchant | null }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-indigo text-white">
      <div className="flex items-center gap-2 px-6 pt-8 pb-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ochre text-indigo">
          <Store size={18} strokeWidth={2.5} />
        </div>
        <span className="font-display text-xl font-semibold tracking-tight">Stabcoin</span>
      </div>

      <nav className="flex-1 px-3">
        <ul className="space-y-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    active
                      ? "bg-white/10 font-medium text-white"
                      : "text-white/65 hover:bg-white/5 hover:text-white/90"
                  }`}
                >
                  <Icon size={18} strokeWidth={2} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/10 px-6 py-5">
        <p className="text-sm font-medium">{merchant?.name ?? "Loading…"}</p>
        <p className="text-xs text-white/55">{merchant?.business ?? ""}</p>
      </div>
    </aside>
  );
}
