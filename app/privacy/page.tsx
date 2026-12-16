import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | TradeaiWorkSpace",
  description:
    "How TradeaiWorkSpace collects, stores, and protects user account data, strategy blueprints, and billing records.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#faf8f5] text-[#1c1b18] antialiased">
      <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
        <header className="border-b border-[#e6e2d8] pb-8">
          <p className="text-xs font-medium uppercase tracking-widest text-[#6b675e]">
            Data Protection • Effective December 1, 2026
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#141311] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4a4740]">
            TradeaiWorkSpace respects your privacy and practices strict data minimization. We collect only the information required to operate your strategy workspace and process software subscriptions.
          </p>
        </header>

        <section className="mt-10 space-y-8 text-[15px] leading-relaxed text-[#2d2b26]">
          <div>
            <h2 className="text-lg font-semibold text-[#141311]">1. Information We Collect</h2>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-[#3b3832]">
              <li>
                <strong className="font-medium text-[#141311]">Account Identifiers:</strong> Email address, authentication tokens, and self-declared regional edition preference (<code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">US</code> or <code className="rounded bg-[#f0ece1] px-1.5 py-0.5 text-xs">GLOBAL</code>).
              </li>
              <li>
                <strong className="font-medium text-[#141311]">Workspace Content:</strong> Strategy rule descriptions, visual node configurations, risk parameters, and generated code artifacts saved in your workspace.
              </li>
              <li>
                <strong className="font-medium text-[#141311]">Referral attribution:</strong> Signing up through an invitation links your account to the inviter for referral counts. The inviter sees aggregate confirmed sign-ups and paying subscribers. Your email is not shared. </li><li><strong className="font-medium text-[#141311]">Subscription Metadata:</strong> Plan tier, workspace credit balance, and Paddle transaction/subscription IDs. We <strong className="font-medium text-[#141311]">never</strong> receive or store full credit card numbers, bank details, or brokerage account credentials.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#141311]">2. Sub-Processors &amp; Infrastructure</h2>
            <p className="mt-2">
              We partner with vetted infrastructure providers strictly to deliver core platform functionality:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[#3b3832]">
              <li><strong className="font-medium text-[#141311]">Supabase:</strong> Authentication and PostgreSQL database persistence (hosted in Northeast Asia).</li>
              <li><strong className="font-medium text-[#141311]">Vercel:</strong> Application hosting, edge routing, and content delivery.</li>
              <li><strong className="font-medium text-[#141311]">Paddle.com:</strong> Merchant of Record for global checkout, invoicing, and sales tax/VAT compliance.</li>
              <li><strong className="font-medium text-[#141311]">AI Model Providers (OpenAI &amp; Google Gemini APIs):</strong> Used transiently to parse plain-English strategy rules into structured JSON blueprints; prompts are not used to train public foundation models.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#141311]">3. Data Retention &amp; Your Rights</h2>
            <p className="mt-2">
              We do not sell, rent, or trade personal data or user trading strategies to third parties. You may export your strategy files or request complete deletion of your account and associated workspace records at any time by contacting <span className="font-mono text-xs text-[#141311]">privacy@tradeaiworkspace.com</span>.
            </p>
          </div>
        </section>

        <footer className="mt-16 border-t border-[#e6e2d8] pt-8">
          <nav aria-label="Trust and Legal Documentation" className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#6b675e]">
            <Link href="/about" className="hover:text-[#141311] hover:underline underline-offset-4">About</Link>
            <Link href="/security" className="hover:text-[#141311] hover:underline underline-offset-4">Security &amp; Non-Custodial Architecture</Link>
            <Link href="/terms" className="hover:text-[#141311] hover:underline underline-offset-4">Terms of Service</Link>
            <Link href="/privacy" className="font-semibold text-[#141311] underline underline-offset-4">Privacy Policy</Link>
            <Link href="/refund-policy" className="hover:text-[#141311] hover:underline underline-offset-4">Refund Policy</Link>
          </nav>
          <p className="mt-4 text-xs text-[#8a857a]">
            © {new Date().getFullYear()} TradeaiWorkSpace. All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
