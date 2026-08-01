import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { getMerchant } from "@/lib/api";

export const metadata: Metadata = {
  title: "StabCoin — Trade payments",
  description: "Send and receive cross-border trade payments, settled in minutes.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const merchant = await getMerchant().catch(() => null);

  return (
    <html lang="en">
      <body className="antialiased">
        <div className="flex min-h-screen">
          <Sidebar merchant={merchant} />
          <main className="flex-1 overflow-y-auto">
            {!merchant && (
              <div className="border-b border-ochre/40 bg-ochre-pale px-8 py-2.5 text-sm text-ink">
                Can&apos;t reach the API at {process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"} —
                start it with <code className="font-mono">uvicorn app.main:app --port 8000</code> in the backend folder.
              </div>
            )}
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
