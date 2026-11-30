export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-sm leading-relaxed text-slate-300">
        <header className="border-b border-slate-800 pb-6">
          <h1 className="text-2xl font-bold text-slate-100">
            Privacy Policy — TradeaiWorkSpace
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            <strong>Effective Date:</strong> November 30, 2026
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-100">
            1. Data We Collect
          </h2>
          <p>
            When you create an account on TradeaiWorkSpace, we collect your
            email address, authentication identifiers, subscription status, and
            the strategy configurations or notes you choose to save in your
            workspace.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-100">
            2. How We Use Your Data
          </h2>
          <p>
            We use your data solely to authenticate your account, parse and
            compile your strategy workflows, enforce plan limits, and provide
            customer support. We do not sell your personal data or private
            trading strategies to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-100">
            3. Third-Party Infrastructure &amp; Payment Processing
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Paddle.com (Merchant of Record):</strong> Payment card
              details, billing addresses, and tax calculations are collected and
              processed directly by Paddle. TradeaiWorkSpace never stores your
              credit card number.
            </li>
            <li>
              <strong>Supabase &amp; Vercel:</strong> Account data and saved
              workflows are hosted on encrypted cloud infrastructure provided by
              Supabase and Vercel.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-100">
            4. Data Deletion &amp; Contact
          </h2>
          <p>
            You may request export or permanent deletion of your account and
            saved strategy data at any time by emailing{" "}
            <a
              href="mailto:tradeaiworkspace@gmail.com"
              className="text-emerald-400 underline"
            >
              tradeaiworkspace@gmail.com
            </a>
            .
          </p>
        </section>
      </article>
    </main>
  );
}
