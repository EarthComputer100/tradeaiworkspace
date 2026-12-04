import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Security & Non-Custodial Architecture | TradeaiWorkSpace",
  description:
    "Technical architecture overview: zero broker credentials, zero fund custody, local client-side execution, and alert-first drawdown guardrails.",
};

export default function SecurityPage() {
  return (
    <main className="min-h-screen bg-[#faf8f5] text-[#1c1b18] antialiased">
      <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
        <header className="border-b border-[#e6e2d8] pb-8">
          <p className="text-xs font-medium uppercase tracking-widest text-[#6b675e]">
            Architecture &amp; Safety • Last Updated December 2026
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#141311] sm:text-4xl">
            Security &amp; Non-Custodial Architecture
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4a4740]">
            TradeaiWorkSpace is engineered on a strict zero-custody, zero-credential model. Our servers never connect to your brokerage account, never store exchange or broker API keys, and never execute trades on your behalf.
          </p>
        </header>

        <section className="mt-10 space-y-8 text-[15px] leading-relaxed text-[#2d2b26]">
          <div className="rounded-xl border border-[#e6e2d8] bg-[#f4f1ea] p-6">
            <h2 className="text-base font-semibold text-[#141311]">Core Non-Custodial Guarantees</h2>
            <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[#6b675e]">Brokerage Credentials</dt>
                <dd className="mt-1 text-sm text-[#1c1b18]">Never requested, transmitted, or stored.</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[#6b675e]">Order Routing</dt>
                <dd className="mt-1 text-sm text-[#1c1b18]">Zero server-to-broker execution bridges.</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[#6b675e]">Deployment Runtime</dt>
                <dd className="mt-1 text-sm text-[#1c1b18]">100% user-controlled local MT5 or TradingView.</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[#6b675e]">Default Drawdown Guardrail</dt>
                <dd className="mt-1 text-sm text-[#1c1b18]">Notification-only (1%–15% user-configured threshold).</dd>
              </div>
            </dl>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#141311]">1. Code Compilation vs. Trade Execution</h2>
            <p className="mt-2">
              TradeaiWorkSpace functions strictly as an offline code compiler. When you build a strategy on our visual canvas, our compiler outputs human-readable source files (<code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">.mq5</code> or <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">.pine</code>) directly to your device. You retain full ownership and manual control over whether, where, and on what account (demo or live) you choose to compile and run that code inside your own MetaTrader 5 terminal or TradingView chart.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#141311]">2. Alert-First Drawdown Protection (1%–15%)</h2>
            <p className="mt-2">
              Every generated Expert Advisor and Pine Script template embeds a configurable equity drawdown monitor (<code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">1%</code> to <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">15%</code>). By default, this guardrail operates in <strong className="font-medium text-[#141311]">informational alert-only mode</strong>—dispatching a MetaTrader push/email notification or TradingView <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">alert()</code> when your chosen threshold is reached without forcibly liquidating open positions unless you explicitly modify the source parameters yourself.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#141311]">3. Data Isolation &amp; Infrastructure Security</h2>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-[#3b3832]">
              <li>
                <strong className="font-medium text-[#141311]">Authentication &amp; Database:</strong> User accounts and saved strategy blueprints are isolated using Row-Level Security (RLS) policies on PostgreSQL infrastructure hosted in Northeast Asia, encrypted in transit via TLS 1.3 and at rest via AES-256.
              </li>
              <li>
                <strong className="font-medium text-[#141311]">Payment Security:</strong> TradeaiWorkSpace never processes or stores credit card numbers. All billing, tax calculation, and PCI-DSS compliance are handled exclusively by our Merchant of Record, Paddle.com.
              </li>
              <li>
                <strong className="font-medium text-[#141311]">Vulnerability Disclosure:</strong> Security researchers can report potential issues directly to <span className="font-mono text-xs text-[#141311]">security@tradeaiworkspace.com</span>.
              </li>
            </ul>
          </div>
        </section>

        <footer className="mt-16 border-t border-[#e6e2d8] pt-8">
          <nav aria-label="Trust and Legal Documentation" className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#6b675e]">
            <Link href="/about" className="hover:text-[#141311] hover:underline underline-offset-4">About</Link>
            <Link href="/security" className="font-semibold text-[#141311] underline underline-offset-4">Security &amp; Non-Custodial Architecture</Link>
            <Link href="/terms" className="hover:text-[#141311] hover:underline underline-offset-4">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-[#141311] hover:underline underline-offset-4">Privacy Policy</Link>
            <Link href="/refund-policy" className="hover:text-[#141311] hover:underline underline-offset-4">Refund Policy</Link>
          </nav>
          <p className="mt-4 text-xs text-[#8a857a]">
            © {new Date().getFullYear()} TradeaiWorkSpace. Zero-custody strategy compilation software.
          </p>
        </footer>
      </div>
    </main>
  );
}
