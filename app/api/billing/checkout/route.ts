import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@/lib/supabase/server';

function getStripe() { return new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder", {
  apiVersion: '2026-10-28.endive',
}); }

interface CreditPackSpec {
  credits: number;
  amountUsd: number;
  amountThbSatang: number; // Stripe THB amounts are in satang (THB * 100)
  label: string;
}

const CREDIT_PACKS: Record<string, CreditPackSpec> = {
  pack_200: {
    credits: 200,
    amountUsd: 10,
    amountThbSatang: 35000, // 350.00 THB
    label: '200 Workspace Credits Top-Up',
  },
  pack_600: {
    credits: 600,
    amountUsd: 25,
    amountThbSatang: 87500, // 875.00 THB
    label: '600 Workspace Credits Top-Up',
  },
  pack_1500: {
    credits: 1500,
    amountUsd: 55,
    amountThbSatang: 192500, // 1,925.00 THB
    label: '1,500 Workspace Credits Top-Up',
  },
};

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const origin = request.headers.get('origin') ?? process.env.NEXT_PUBLIC_SITE_URL!;

    // Flow A: One-Time Credit Top-Up via Thai PromptPay QR or Card
    if (body.checkoutType === 'credit_pack') {
      const pack = CREDIT_PACKS[body.packId as string];
      if (!pack) {
        return NextResponse.json({ error: 'Invalid credit pack ID' }, { status: 400 });
      }

      const usePromptPay = body.paymentMethod === 'promptpay';

      const session = await getStripe().checkout.sessions.create({
        mode: 'payment',
        customer_email: user.email,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: usePromptPay ? 'thb' : 'usd',
              unit_amount: usePromptPay ? pack.amountThbSatang : pack.amountUsd * 100,
              product_data: {
                name: pack.label,
                description: `Adds ${pack.credits} AI & Backtest Workspace Credits`,
              },
            },
          },
        ],
        metadata: {
          user_id: user.id,
          credit_pack_amount: String(pack.credits),
          amount_usd: String(pack.amountUsd),
        },
        success_url: `${origin}/builder?billing=credits_added`,
        cancel_url: `${origin}/builder?billing=cancelled`,
      });

      return NextResponse.json({ url: session.url });
    }

    // Flow B: Recurring Subscription ($9 / $29 / $49 / $99)
    if (body.checkoutType === 'subscription') {
      const priceId = body.priceId as string;
      if (!priceId) {
        return NextResponse.json({ error: 'Missing Stripe priceId' }, { status: 400 });
      }

      const session = await getStripe().checkout.sessions.create({
        mode: 'subscription',
        customer_email: user.email,
                line_items: [{ price: priceId, quantity: 1 }],
        metadata: { user_id: user.id },
        subscription_data: {
          metadata: { user_id: user.id },
        },
        success_url: `${origin}/builder?billing=subscribed`,
        cancel_url: `${origin}/builder?billing=cancelled`,
      });

      return NextResponse.json({ url: session.url });
    }

    return NextResponse.json({ error: 'Invalid checkoutType' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Checkout creation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
