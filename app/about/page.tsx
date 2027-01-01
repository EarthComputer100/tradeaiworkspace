import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About | TradeaiWorkSpace",
  description:
    "Non-custodial visual algorithmic trading studio that compiles plain-English rules and node graphs into MetaTrader 5 and TradingView Pine Script v6 code.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#faf8f5] text-[#1c1b18] antialiased">
      <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
        <header className="border-b border-[#e6e2d8] pb-8">
          <p className="text-xs font-medium uppercase tracking-widest text-[#6b675e]">
            TradeaiWorkSpace • Trust &amp; Architecture
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#141311] sm:text-4xl">
            About TradeaiWorkSpace
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4a4740]">
            TradeaiWorkSpace is a non-custodial visual software development environment (IDE) and deterministic code compiler built for independent traders, quantitative researchers, and systems developers.
          </p>
        </header>

        <section className="mt-10 space-y-8 text-[15px] leading-relaxed text-[#2d2b26]">
          <div>
            <h2 className="text-lg font-semibold text-[#141311]">What We Build</h2>
            <p className="mt-2">
              Translating a structured trading hypothesis into clean, bug-free execution code requires deep familiarity with platform-specific syntax, order-ticket handling, and multi-timeframe data alignment. TradeaiWorkSpace bridges that gap with three core engineering tools:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-[#3b3832]">
              <li>
                <strong className="font-medium text-[#141311]">Visual Strategy Canvas &amp; Guided Wizard:</strong> Build structured strategy logic using node-based workflows and standard technical indicators (EMA, RSI, Bollinger Bands, Volatility Filter, Ichimoku, ATR).
              </li>
              <li>
                <strong className="font-medium text-[#141311]">Deterministic MQL5 &amp; Pine Script v6 Compilers:</strong> Export standalone source and compiled files (<code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">.mq5</code>, <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">.ex5</code>, and <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">.pine</code>) designed for local execution on MetaTrader 5 or TradingView.
              </li>
              <li>
                <strong className="font-medium text-[#141311]">Risk &amp; Position-Sizing Utilities:</strong> Calculate lot sizes, tick values, and configurable 1%–15% drawdown alert thresholds before deploying code to your own terminal.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#141311]">What We Are Not</h2>
            <p className="mt-2">
              To maintain clear regulatory and operational boundaries, TradeaiWorkSpace operates strictly as a <strong className="font-medium text-[#141311]">software development tool</strong>:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-[#3b3832]">
              <li>We are <strong className="font-medium text-[#141311]">not</strong> a broker-dealer, custodian, exchange, prop firm, or asset manager.</li>
              <li>We <strong className="font-medium text-[#141311]">never</strong> hold, touch, route, or manage user funds, trading accounts, or broker API keys.</li>
              <li>We do <strong className="font-medium text-[#141311]">not</strong> sell trading signals, copy-trading subscriptions, managed accounts, or investment advice.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#141311]">Regional Editions &amp; Compliance</h2>
            <p className="mt-2">
              TradeaiWorkSpace provides separated <strong className="font-medium text-[#141311]">US</strong> and <strong className="font-medium text-[#141311]">Global</strong> workspace editions. Instrument presets and position-sizing calculators automatically adapt to local market conventions—restricting US-facing workspaces to standard USD forex pairs and regulated US micro-futures specifications (<code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">MES</code>, <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">MNQ</code>, <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">MGC</code>, <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">MCL</code>).
            </p>
          </div>
        </section>

        <footer className="mt-16 border-t border-[#e6e2d8] pt-8">
          <nav aria-label="Trust and Legal Documentation" className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#6b675e]">
            <Link href="/about" className="font-semibold text-[#141311] underline underline-offset-4">About</Link>
            <Link href="/security" className="hover:text-[#141311] hover:underline underline-offset-4">Security &amp; Non-Custodial Architecture</Link>
            <Link href="/terms" className="hover:text-[#141311] hover:underline underline-offset-4">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-[#141311] hover:underline underline-offset-4">Privacy Policy</Link>
            <Link href="/refund-policy" className="hover:text-[#141311] hover:underline underline-offset-4">Refund Policy</Link>
          </nav>
          <p className="mt-4 text-xs text-[#8a857a]">
            © {new Date().getFullYear()} TradeaiWorkSpace. Software tooling for local strategy compilation only.
          </p>
        </footer>
      </div>
    </main>
  );
}
