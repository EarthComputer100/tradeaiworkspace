import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund Policy | TradeaiWorkSpace",
  description:
    "Cancellation and refund policy for TradeaiWorkSpace subscriptions and Workspace Credit top-ups processed via Paddle.",
};

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-[#faf8f5] text-[#1c1b18] antialiased">
      <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
        <header className="border-b border-[#e6e2d8] pb-8">
          <p className="text-xs font-medium uppercase tracking-widest text-[#6b675e]">
            Billing &amp; Merchant of Record Policy • Effective December 1, 2026
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#141311] sm:text-4xl">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4a4740]">
            All orders on TradeaiWorkSpace are processed by our Merchant of Record, Paddle.com, which provides customer billing support and handles refund requests in accordance with consumer protection laws and the terms below.
          </p>
        </header>

        <section className="mt-10 space-y-8 text-[15px] leading-relaxed text-[#2d2b26]">
          <div>
            <h2 className="text-lg font-semibold text-[#141311]">1. Free Tier Evaluation</h2>
            <p className="mt-2">
              TradeaiWorkSpace offers a permanent <strong className="font-medium text-[#141311]">Free ($0/month)</strong> tier that lets you test the Guided Wizard, Visual Node Studio, and baseline code exports before upgrading to a paid plan or purchasing Workspace Credits.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#141311]">2. Subscription Cancellations</h2>
            <p className="mt-2">
              You may cancel your monthly subscription (Starter, Pro, or Enterprise) at any time from your account billing dashboard or via your Paddle receipt link. Cancellation stops future recurring charges immediately, and your paid access remains active through the end of the current billing period.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#141311]">3. 14-Day Refund Eligibility</h2>
            <p className="mt-2">
              We offer a <strong className="font-medium text-[#141311]">14-day refund window</strong> from the initial purchase date for first-time subscription charges and unused Workspace Credit top-ups, subject to the following digital-delivery conditions:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[#3b3832]">
              <li>
                <strong className="font-medium text-[#141311]">Eligible:</strong> Requests submitted within 14 calendar days of purchase where Workspace Credits remain substantially unused (less than 10% consumed) and no raw <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">.mq5</code> source exports have been downloaded, or where a verified technical defect prevented code compilation.
              </li>
              <li>
                <strong className="font-medium text-[#141311]">Non-Refundable:</strong> Renewal charges after the initial billing cycle, consumed Workspace Credits, and accounts where full editable <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">.mq5</code> source code packages have already been generated and exported (as digital source deliverables cannot be returned once downloaded).
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#141311]">4. How to Request a Refund</h2>
            <p className="mt-2">
              To request a refund, email <span className="font-mono text-xs text-[#141311]">support@tradeaiworkspace.com</span> with your Paddle order number and account email, or initiate a request directly through <a href="https://paddle.net" target="_blank" rel="noopener noreferrer" className="font-medium text-[#141311] underline underline-offset-4">paddle.net</a>. Approved refunds are credited back to the original payment method within 5–10 business days.
            </p>
          </div>
        </section>

        <footer className="mt-16 border-t border-[#e6e2d8] pt-8">
          <nav aria-label="Trust and Legal Documentation" className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#6b675e]">
            <Link href="/about" className="hover:text-[#141311] hover:underline underline-offset-4">About</Link>
            <Link href="/security" className="hover:text-[#141311] hover:underline underline-offset-4">Security &amp; Non-Custodial Architecture</Link>
            <Link href="/terms" className="hover:text-[#141311] hover:underline underline-offset-4">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-[#141311] hover:underline underline-offset-4">Privacy Policy</Link>
            <Link href="/refund-policy" className="font-semibold text-[#141311] underline underline-offset-4">Refund Policy</Link>
          </nav>
          <p className="mt-4 text-xs text-[#8a857a]">
            © {new Date().getFullYear()} TradeaiWorkSpace. Billing handled by Paddle.com Market Limited.
          </p>
        </footer>
      </div>
    </main>
  );
}
