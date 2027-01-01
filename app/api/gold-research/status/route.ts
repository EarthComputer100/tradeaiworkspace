import { NextResponse } from "next/server";

export type RegimeColor = "green" | "yellow" | "red";

const LABELS: Record<RegimeColor, string> = {
  green: "Aligned regime",
  yellow: "Mixed / consolidating",
  red: "Elevated volatility",
};

export async function GET() {
  // Replace with your live server-side calculation feed later.
  // Only the final tricolor state is exposed to the browser.
  const regime: RegimeColor = "yellow";

  return NextResponse.json(
    {
      regime,
      tier: "medium_term",
      label: LABELS[regime],
      updatedAt: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}