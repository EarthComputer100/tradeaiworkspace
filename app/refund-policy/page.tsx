export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen px-6 py-16 text-slate-100">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-800 bg-slate-900/95 p-8 text-sm leading-relaxed text-slate-300 shadow-lg">
        <header className="border-b border-slate-800 pb-6">
          <h1 className="text-2xl font-bold text-white">
            Refund Policy — TradeaiWorkSpace
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            <strong>Effective Date:</strong> December 1, 2026
          </p>
        </header>

        <p>
          Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all TradeaiWorkSpace orders and handles customer billing inquiries and refunds.
        </p>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">
            14-Day Money-Back Guarantee
          </h2>
          <p>
            If you are not satisfied with TradeaiWorkSpace for any reason, you may request a full refund within 14 calendar days of your initial subscription purchase or workspace credit top-up transaction.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">
            How to Request a Refund
          </h2>
          <p>
            To request a refund within the 14-day window, email{" "}
            <a
              href="mailto:tradeaiworkspace@gmail.com"
              className="text-emerald-400 underline"
            >
              tradeaiworkspace@gmail.com
            </a>{" "}
            with your Paddle order number or the email address used at checkout, or use the support link in your Paddle invoice receipt. Approved refunds are issued back to your original payment method.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">
            Subscription Cancellations
          </h2>
          <p>
            You can cancel your recurring monthly subscription at any time to stop future billing cycles. Canceling a subscription stops subsequent monthly charges while keeping your current period active until its expiration date.
          </p>
        </section>
      </article>
    </main>
  );
}