import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-950 px-6 py-10 text-xs text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-xl space-y-2">
          <p className="font-semibold text-slate-200">TradeaiWorkSpace</p>
          <p>
            TradeaiWorkSpace is a non-custodial software engineering and workflow
            tool (technology facilitator). We do not provide financial advice,
            trading signals, or brokerage custody/execution. Stop-loss thresholds
            (1%-15%) send alert notifications only and never auto-close live
            positions.
          </p>
        </div>

        <nav className="flex flex-wrap gap-5 text-slate-300">
          <Link href="/pricing" className="hover:text-emerald-400">
            Pricing
          </Link>
          <Link href="/terms" className="hover:text-emerald-400">
            Terms of Service
          </Link>
          <Link href="/privacy" className="hover:text-emerald-400">
            Privacy Policy
          </Link>
          <Link href="/refund" className="hover:text-emerald-400">
            Refund Policy
          </Link>
          <Link href="/contact" className="hover:text-emerald-400">
            Contact
          </Link>
        </nav>
      </div>
    </footer>
  );
}
