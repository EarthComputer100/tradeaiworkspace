export default function PrivacyPage() {
  return (
    <main className="min-h-screen px-6 py-16 text-slate-100">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-800 bg-slate-900/95 p-8 text-sm leading-relaxed text-slate-300 shadow-lg">
        <header className="border-b border-slate-800 pb-6">
          <h1 className="text-2xl font-bold text-white">
            Privacy Policy — TradeaiWorkSpace
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            <strong>Effective Date:</strong> December 1, 2026
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">1. Information We Collect</h2>
          <p>
            We collect only the minimum information required to operate TradeaiWorkSpace: your account email address, saved strategy definitions, workspace credit balances, optional alert destinations (Telegram Chat ID or alert email), and subscription status metadata provided by Paddle.com.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">2. Information We Never Collect</h2>
          <p>
            We do not collect, store, or request brokerage account passwords, MetaTrader login credentials, exchange API trading secrets, or raw payment card numbers (payment processing is handled directly by Paddle.com).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">3. Local Browser Storage</h2>
          <p>
            TradeaiWorkSpace stores regional browsing preferences (/us or /global) and calculator risk parameters (account equity preset, risk percentage, stop-loss distance, and 1%–15% drawdown alert threshold) in your browser&apos;s local storage so your workspace persists across reloads.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">4. Data Sharing &amp; User Rights</h2>
          <p>
            We never sell or rent personal data. You may request access to, export of, or deletion of your workspace account data at any time by emailing{" "}
            <a href="mailto:tradeaiworkspace@gmail.com" className="text-emerald-400 underline">
              tradeaiworkspace@gmail.com
            </a>.
          </p>
        </section>
      </article>
    </main>
  );
}