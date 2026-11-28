import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { SUBSCRIPTION_MONTHLY_CREDITS, TOPUP_PACKS } from "@/lib/billing/creditCatalog";

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
  return new Stripe(key);
}
function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 400 });
  }

  // 1. Handle One-Time Credit Top-Ups (Global Card USD or Thai PromptPay THB)
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.mode === "payment" && session.payment_status === "paid") {
      const userId = session.metadata?.user_id;
      const packKey = session.metadata?.pack_key as keyof typeof TOPUP_PACKS | undefined;

      if (userId && packKey && TOPUP_PACKS[packKey]) {
        const pack = TOPUP_PACKS[packKey];
        const currency = (session.currency ?? "usd").toUpperCase();
        const amountPaid = (session.amount_total ?? 0) / 100;

        // Idempotent ledger insert
        const { error: ledgerErr } = await getSupabaseAdmin().from("credit_ledger").insert({
          user_id: userId,
          event_type: "topup_purchase",
          credit_bucket: "topup",
          delta_credits: pack.credits,
          amount_paid: amountPaid,
          currency,
          external_ref: event.id,
          metadata: { pack_key: packKey, payment_method: session.payment_method_types },
        });

        if (!ledgerErr) {
          const { data: wallet } = await getSupabaseAdmin()
            .from("credit_wallets")
            .select("topup_credits, total_paid_usd, total_paid_thb")
            .eq("user_id", userId)
            .single();

          await getSupabaseAdmin()
            .from("credit_wallets")
            .update({
              topup_credits: (wallet?.topup_credits ?? 0) + pack.credits,
              total_paid_usd:
                currency === "USD"
                  ? Number(wallet?.total_paid_usd ?? 0) + amountPaid
                  : wallet?.total_paid_usd ?? 0,
              total_paid_thb:
                currency === "THB"
                  ? Number(wallet?.total_paid_thb ?? 0) + amountPaid
                  : wallet?.total_paid_thb ?? 0,
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", userId);
        }
      }
    }
  }

  // 2. Handle Monthly Subscription Renewals ($9 / $29 / $99)
  if (event.type === "invoice.paid") {
    const invoice = event.data.object as Stripe.Invoice;
    const customerId = String(invoice.customer);
    const tier = (invoice.lines.data[0]?.metadata?.subscription_tier ??
      "starter_9") as keyof typeof SUBSCRIPTION_MONTHLY_CREDITS;

    const { data: wallet } = await getSupabaseAdmin()
      .from("credit_wallets")
      .select("user_id, total_paid_usd")
      .eq("stripe_customer_id", customerId)
      .single();

    if (wallet) {
      const monthlyGrant = SUBSCRIPTION_MONTHLY_CREDITS[tier] ?? 40;
      const amountPaid = (invoice.amount_paid ?? 0) / 100;

      const { error: ledgerErr } = await getSupabaseAdmin().from("credit_ledger").insert({
        user_id: wallet.user_id,
        event_type: "monthly_grant",
        credit_bucket: "monthly",
        delta_credits: monthlyGrant,
        amount_paid: amountPaid,
        currency: (invoice.currency ?? "usd").toUpperCase(),
        external_ref: event.id,
        metadata: { tier },
      });

      if (!ledgerErr) {
        await getSupabaseAdmin()
          .from("credit_wallets")
          .update({
            subscription_tier: tier,
            monthly_credits: monthlyGrant,
            total_paid_usd: Number(wallet.total_paid_usd ?? 0) + amountPaid,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", wallet.user_id);
      }
    }
  }

  return NextResponse.json({ received: true });
}




