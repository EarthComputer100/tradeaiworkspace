export default function TermsPage() {
  return (
    <main className="min-h-screen px-6 py-16 text-slate-100">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-800 bg-slate-900/95 p-8 text-sm leading-relaxed text-slate-300 shadow-lg">
        <header className="border-b border-slate-800 pb-6">
          <h1 className="text-2xl font-bold text-white">
            Terms of Service — TradeaiWorkSpace
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            <strong>Effective Date:</strong> December 1, 2026
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">1. Scope of Software Services</h2>
          <p>
            TradeaiWorkSpace provides non-custodial strategy modeling, position-sizing calculators, informational drawdown alerts (1%–15%), and MQL5 / Pine Script v6 source-code export tools. TradeaiWorkSpace is not a broker-dealer, investment advisor, commodity trading advisor, or signal provider.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">2. No Financial Advice or Performance Guarantees</h2>
          <p>
            All code outputs, risk calculations, and regional instrument presets are provided strictly for software engineering and educational purposes. You are solely responsible for reviewing generated code, running demo/backtest validation, verifying broker contract specifications, and managing capital risk on your own accounts.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">3. Subscriptions, Workspace Credits &amp; Billing</h2>
          <p>
            Paid plans and workspace credit top-ups are processed through Paddle.com as our authorized Merchant of Record once live billing is enabled. Workspace credits are consumed for AI strategy parsing and code-generation exports according to your active plan tier.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">4. Regional Availability &amp; Compliance</h2>
          <p>
            Users are responsible for ensuring their use of exported trading scripts and third-party brokerage platforms complies with local laws and regulations in their jurisdiction.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">5. Limitation of Liability</h2>
          <p>
            To the maximum extent permitted by law, TradeaiWorkSpace and Thanaphon Rumpaikune shall not be liable for any trading losses, slippage, broker execution errors, liquidity shortfalls, or indirect damages arising from the use of exported scripts or risk-sizing tools.
          </p>
        </section>
      </article>
    </main>
  );
}