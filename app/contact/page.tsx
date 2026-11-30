export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
        <h1 className="text-2xl font-bold">Contact & Support</h1>
        <p className="mt-2 text-sm text-slate-400">
          Have a question about MQL5 or Pine Script v6 compilation, your
          subscription, or a refund request? Reach out directly below.
        </p>

        <div className="mt-8 space-y-5 text-sm">
          <div>
            <h2 className="font-semibold text-slate-200">Support Email</h2>
            <a
              href="mailto:tradeaiworkspace@gmail.com"
              className="mt-1 inline-block text-emerald-400 underline"
            >
              tradeaiworkspace@gmail.com
            </a>
            <p className="mt-1 text-xs text-slate-400">
              We respond to all billing, technical, and data inquiries within 1
              business day.
            </p>
          </div>

          <div className="border-t border-slate-800 pt-5">
            <h2 className="font-semibold text-slate-200">Operator Details</h2>
            <p className="mt-1 text-slate-300">Thanaphon Rumpaikune</p>
            <p className="text-slate-400">
              315/262 Satupradit road, Naradhiwas Rajanakarindra 24 Alley, Chong
              Nonsi, Yan Nawa, Bangkok 10120 Thailand.
            </p>
          </div>

          <div className="border-t border-slate-800 pt-5">
            <h2 className="font-semibold text-slate-200">
              Billing & Merchant of Record
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              All subscription and top-up orders are processed by Paddle.com.
              You can also manage subscriptions or download invoices directly
              from the link in your Paddle receipt email.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}