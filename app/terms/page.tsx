export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-sm leading-relaxed text-slate-300">
        <header className="border-b border-slate-800 pb-6">
          <h1 className="text-2xl font-bold text-slate-100">
            Terms of Service — TradeaiWorkSpace
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            <strong>Effective Date:</strong> November 30, 2026
          </p>
          <p className="mt-1 text-xs text-slate-400">
            <strong>Operator:</strong> Thanaphon Rumpaikune, 315/262 Satupradit
            road, Naradhiwas Rajanakarindra 24 Alley, Chong Nonsi, Yan Nawa,
            Bangkok 10120 Thailand.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            <strong>Contact:</strong> tradeaiworkspace@gmail.com
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-100">
            1. Nature of Service (Non-Custodial Technology Facilitator)
          </h2>
          <p>
            TradeaiWorkSpace (tradeaiworkspace.com) is a cloud-based software
            engineering and workflow platform that assists users in structuring
            trading logic, visualizing rule flows, and compiling user-defined
            parameters into MQL5 and Pine Script v6 source code.
            TradeaiWorkSpace operates strictly as a technology facilitator and
            software tool provider. We are not a registered investment advisor,
            broker-dealer, commodity trading advisor, or financial institution.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-100">
            2. No Financial Advice &amp; No Trade Execution
          </h2>
          <p>
            All outputs, plain-English summaries, visual node graphs, and
            generated MQL5 or Pine Script v6 files are provided strictly for
            informational and software development purposes. TradeaiWorkSpace
            never holds user funds, never connects directly to brokerage custody
            accounts to execute live orders, and never provides personalized
            investment recommendations or trading signals. You are solely
            responsible for testing, auditing, and deploying any compiled code
            in your own third-party environment (such as MetaTrader 5 or
            TradingView).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-100">
            3. Alert-Only Risk Notification Feature
          </h2>
          <p>
            Any stop-loss or drawdown threshold settings configured inside
            TradeaiWorkSpace (such as user-selected warning thresholds between
            1% and 15%) operate solely as informational alert notifications (via
            on-screen alert or email) based on user-supplied parameters.
            TradeaiWorkSpace does not automatically close, modify, or manage
            open positions on any brokerage account.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-100">
            4. Subscriptions, Top-Ups, and Merchant of Record
          </h2>
          <p>
            Paid subscriptions (Starter at $9/month, Pro at $29/month, and
            Enterprise at $99/month) and one-time usage top-up packs are
            processed by Paddle.com as our Merchant of Record. Subscriptions
            automatically renew monthly unless canceled prior to the renewal
            date through your account billing portal or via Paddle’s customer
            support link in your receipt email. Upon cancellation, your paid
            features remain active until the end of the current billing period,
            after which your account reverts to the Free tier.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-100">
            5. Acceptable Use &amp; Intellectual Property
          </h2>
          <p>
            You retain ownership of the strategy rules and compiled source code
            you create using the platform. You agree not to reverse-engineer the
            platform, abuse API rate limits, or use the service for unlawful
            financial activities.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-100">
            6. Limitation of Liability
          </h2>
          <p>
            Trading financial instruments involves substantial risk of loss. To
            the maximum extent permitted by applicable law, Thanaphon Rumpaikune
            shall not be liable for any trading losses, execution slippage,
            software bugs in third-party terminals, or indirect damages arising
            from your use of compiled code.
          </p>
        </section>
      </article>
    </main>
  );
}
