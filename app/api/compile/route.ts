import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const CompilePayloadSchema = z.object({
 symbol: z.string().min(1).optional(),
 browsingEdition: z.enum(["US", "GLOBAL"]).optional(),
 targetLanguage: z.enum(["MQL5", "PINE"]).optional(),
 riskPercent: z.number().min(0.05).max(10).optional(),
 stopLossDistance: z.number().positive().optional(),
 drawdownAlertPercent: z.number().min(1).max(15).optional(),
});

export async function POST(req: NextRequest) {
 try {
 const rawBody = await req.json().catch(() => ({}));
 const parsed = CompilePayloadSchema.safeParse(rawBody);
 if (!parsed.success) {
 return NextResponse.json(
 { error: "Invalid compilation payload", details: parsed.error.flatten() },
 { status: 400 }
 );
 }

 // Default to restricted export when residency is not server-verified
 const verifiedCountryCode: string | null = null;
 if (!verifiedCountryCode) {
 return NextResponse.json(
 {
 status: "restricted_preview",
 allowedForExport: false,
 reason:
 "Preview mode only: verified country of residence is required before commercial code export.",
 },
 { status: 403 }
 );
 }

 return NextResponse.json({ status: "ok" });
 } catch {
 return NextResponse.json({ error: "Compiler endpoint error" }, { status: 500 });
 }
}