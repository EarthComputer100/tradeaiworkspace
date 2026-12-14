import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

// Map your Paddle Price IDs to Tier & Workspace Credit allocations
const PRICE_CATALOG: Record<
  string,
  { kind: "subscription" | "topup"; tier?: string; credits: number }
> = {
  [process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER || "pri_starter"]: {
    kind: "subscription",
    tier: "starter",
    credits: 120,
  },
  [process.env.NEXT_PUBLIC_PADDLE_PRICE_PRO || "pri_pro"]: {
    kind: "subscription",
    tier: "pro",
    credits: 450,
  },
  [process.env.NEXT_PUBLIC_PADDLE_PRICE_ADVANCED || "pri_enterprise"]: {
    kind: "subscription",
    tier: "enterprise",
    credits: 1800,
  },
  [process.env.NEXT_PUBLIC_PADDLE_CREDITS_100 || "pri_pack_60"]: {
    kind: "topup",
    credits: 60,
  },
  [process.env.NEXT_PUBLIC_PADDLE_CREDITS_350 || "pri_pack_220"]: {
    kind: "topup",
    credits: 220,
  },
  [process.env.NEXT_PUBLIC_PADDLE_CREDITS_1000 || "pri_pack_650"]: {
    kind: "topup",
    credits: 650,
  },
};

function verifyPaddleSignature(rawBody: string, signatureHeader: string | null, secret: string): boolean {
  if (!signatureHeader || !secret) return false;

  const parts = signatureHeader.split(";").reduce<Record<string, string>>((acc, part) => {
    const [k, v] = part.split("=");
    if (k && v) acc[k.trim()] = v.trim();
    return acc;
  }, {});

  const ts = parts["ts"];
  const h1 = parts["h1"];
  if (!ts || !h1) return false;

  // Reject replay attacks older than 5 minutes
  const ageSeconds = Math.abs(Math.floor(Date.now() / 1000) - Number(ts));
  if (Number.isNaN(ageSeconds) || ageSeconds > 300) return false;

  const signedPayload = `${ts}:${rawBody}`;
  const expectedHmac = crypto
    .createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");

  const a = Buffer.from(expectedHmac, "hex");
  const b = Buffer.from(h1, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("paddle-signature");
  const secret = process.env.PADDLE_WEBHOOK_SECRET || "";

  if (!verifyPaddleSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid Paddle signature" }, { status: 401 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload" }, { status: 400 });
  }

  const eventId: string = event.event_id;
  const eventType: string = event.event_type;
  const data = event.data || {};
  const customData = data.custom_data || {};
  const userId: string | undefined = customData.userId;

  // Resolve userId either from custom_data or existing paddle_customer_id lookup
  let targetUserId = userId && userId !== "guest" ? userId : undefined;
  if (!targetUserId && data.customer_id) {
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("paddle_customer_id", data.customer_id)
      .maybeSingle();
    targetUserId = profile?.id;
  }

  if (!targetUserId) {
    // Acknowledge receipt so Paddle doesn't retry unlinked guest events endlessly
    return NextResponse.json({ received: true, warning: "No matching userId" }, { status: 200 });
  }

  // Extract price_id from transaction items or subscription items
  const firstItem = Array.isArray(data.items) ? data.items[0] : undefined;
  const priceId: string | undefined = firstItem?.price?.id || firstItem?.price_id;
  const catalogEntry = priceId ? PRICE_CATALOG[priceId] : undefined;

  if (eventType === "transaction.completed" && catalogEntry) {
    // Handles both initial 1-month trial ($0) checkout, recurring monthly renewals, and one-time credit packs
    await supabaseAdmin.rpc("provision_paddle_credits", {
      p_event_id: eventId,
      p_event_type: eventType,
      p_user_id: targetUserId,
      p_credits_delta: catalogEntry.credits,
      p_new_tier: catalogEntry.kind === "subscription" ? catalogEntry.tier : null,
      p_new_status: catalogEntry.kind === "subscription" ? "active" : null,
      p_paddle_customer_id: data.customer_id || null,
      p_paddle_subscription_id: data.subscription_id || null,
      p_reason:
        catalogEntry.kind === "topup"
          ? `topup_${catalogEntry.credits}_credits`
          : `subscription_${catalogEntry.tier}_cycle`,
      p_reference_id: data.id || null,
    });
  } else if (eventType === "subscription.updated") {
    const status: string = data.status || "active";
    await supabaseAdmin.rpc("provision_paddle_credits", {
      p_event_id: eventId,
      p_event_type: eventType,
      p_user_id: targetUserId,
      p_credits_delta: 0,
      p_new_tier: catalogEntry?.tier || null,
      p_new_status: status,
      p_paddle_customer_id: data.customer_id || null,
      p_paddle_subscription_id: data.id || null,
      p_reason: `subscription_status_${status}`,
      p_reference_id: data.id || null,
    });
  } else if (eventType === "subscription.canceled") {
    await supabaseAdmin.rpc("provision_paddle_credits", {
      p_event_id: eventId,
      p_event_type: eventType,
      p_user_id: targetUserId,
      p_credits_delta: 0,
      p_new_tier: "free",
      p_new_status: "canceled",
      p_paddle_customer_id: data.customer_id || null,
      p_paddle_subscription_id: data.id || null,
      p_reason: "subscription_canceled",
      p_reference_id: data.id || null,
    });
  }

  return NextResponse.json({ received: true }, { status: 200 });
}