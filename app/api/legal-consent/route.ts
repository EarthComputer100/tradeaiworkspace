import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
 const supabase = await createClient();
 const {
 data: { user },
 } = await supabase.auth.getUser();

 if (!user) {
 return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
 }

 const body = await req.json().catch(() => null) ?? {};
 const { acceptedTerms, acceptedNoAdvice, acceptedHypotheticalRisk } = body;

 if (acceptedTerms !== true || acceptedNoAdvice !== true || acceptedHypotheticalRisk !== true) {
 return NextResponse.json({ error: "ALL_CONSENTS_REQUIRED" }, { status: 400 });
 }

 const forwardedFor = req.headers.get("x-forwarded-for");
 const ipAddress = forwardedFor ? forwardedFor.split(",")[0].trim() : null;

 const { error } = await supabase.from("legal_consents").insert({
 user_id: user.id,
 policy_version: "v1.0-non-custodial",
 accepted_terms: true,
 accepted_no_advice: true,
 accepted_hypothetical_risk: true,
 ip_address: ipAddress,
 });

 if (error) {
 return NextResponse.json({ error: "CONSENT_SAVE_FAILED" }, { status: 500 });
 }

 return NextResponse.json({ accepted: true });
}
