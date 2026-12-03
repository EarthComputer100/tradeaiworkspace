export default function AboutPage() {
  return (
    <main className="min-h-screen px-6 py-16 text-slate-100">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-800 bg-slate-900/95 p-8 text-sm leading-relaxed text-slate-300 shadow-lg">
        <header className="border-b border-slate-800 pb-6">
          <h1 className="text-2xl font-bold text-white">
            About TradeaiWorkSpace
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            Non-Custodial Algorithmic Strategy Engineering &amp; Risk-Sizing Workspace
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">What We Build</h2>
          <p>
            TradeaiWorkSpace is a non-custodial software engineering platform founded by Thanaphon Rumpaikune. It helps independent traders and quantitative builders translate structured trading rules into deterministic MQL5 Expert Advisors and TradingView Pine Script v6 source files—while keeping 100% of brokerage custody, API keys, and execution control in the user&apos;s hands.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">Core Platform Capabilities</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Visual strategy workflow canvas and structured JSON rule validation.</li>
            <li>Deterministic MQL5 and Pine Script v6 code generation with pre-export risk checks.</li>
            <li>Universal position-sizing and informational drawdown alerting (1%–15%) across global FX, metals, indices (NAS100, EU50, JP225, DE40), crypto, and US micro-futures (MES, MNQ, MGC, MCL).</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">Contact &amp; Support</h2>
          <p>
            For product, compliance, or billing inquiries, contact{" "}
            <a href="mailto:tradeaiworkspace@gmail.com" className="text-emerald-400 underline">
              tradeaiworkspace@gmail.com
            </a>.
          </p>
        </section>
      </article>
    </main>
  );
}