export default function SecurityPage() {
  return (
    <main className="min-h-screen px-6 py-16 text-slate-100">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-800 bg-slate-900/95 p-8 text-sm leading-relaxed text-slate-300 shadow-lg">
        <header className="border-b border-slate-800 pb-6">
          <h1 className="text-2xl font-bold text-white">
            Security &amp; Non-Custodial Architecture
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            <strong>Effective Date:</strong> December 1, 2026
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">1. Strict Non-Custodial Boundary</h2>
          <p>
            TradeaiWorkSpace is strictly a standalone software code-generation and position-sizing workspace. We never hold, pool, transmit, or custody user funds, nor do we connect to or execute live orders on any brokerage, prop-firm, or exchange account.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">2. Informational Drawdown Alerts (1%–15%)</h2>
          <p>
            Configurable drawdown thresholds (1%–15%) inside TradeaiWorkSpace operate strictly as informational notifications (Telegram or email). Alerts never trigger automated order execution, position flattening, or account intervention.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">3. Zero Brokerage Credential Storage</h2>
          <p>
            TradeaiWorkSpace never asks for MetaTrader 5 investor/master passwords, broker API secrets, or exchange withdrawal keys. Generated MQL5 and Pine Script v6 files are exported directly to your local machine so you can inspect, compile, and backtest them in your own environment.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">4. Workspace &amp; Transport Security</h2>
          <p>
            All web traffic is encrypted via TLS/HTTPS. Regional edition preferences and risk-sizing parameters are stored locally in your browser storage, while authenticated workspace configurations and billing entitlements are isolated using row-level access controls.
          </p>
        </section>
      </article>
    </main>
  );
}