# Paddle billing and referral attribution

The application uses Paddle for new purchases. The existing Stripe webhook remains for legacy events. Reconcile existing Stripe and Paddle customers before switching over. Do not let two providers manage the same wallet. New billing does not migrate historical Stripe subscriptions.

## Staging setup

1. Back up the database and compare the migration with the staging schema. The SQL expects a unique UUID user_id, text subscription_tier, integer monthly_credits and topup_credits on credit_wallets. Review existing account creation triggers, wallet grants, row policies and privileged credit functions. Existing rows are preserved. Accounts without a wallet get 15 starter credits at first wallet initialization. Do not double-grant starter credits with another trigger.
2. Apply supabase/migrations/20261215_billing.sql once in staging. It uses auth.users, auth.uid(), authenticated, anon and service_role. Check access to the billing tables. Previously paid subscribers must have their verified paddle_customer_id, paddle_subscription_id, active cycle payment and status reconciled before enabling subscription changes. Unlinked purchase notifications will retry. Never infer the owner from client-supplied custom data.
3. Configure NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and server-only SUPABASE_SERVICE_ROLE_KEY. Set NEXT_PUBLIC_PADDLE_ENV=sandbox and NEXT_PUBLIC_PADDLE_CLIENT_TOKEN to the sandbox token. Server-only PADDLE_API_KEY needs transaction creation, customer read and customer portal session creation. Keep PADDLE_WEBHOOK_SECRET server-only. Use separate credentials and data for production. Rebuild after changing public variables.
4. Set the six distinct Paddle price IDs below. Verify names, quantities, currencies, billing intervals and tax settings against the provider catalog. The website displays the existing USD list prices. Set up an approved checkout domain and valid Paddle default payment link. Enable the hosted customer portal, invoices and end-of-period cancellation. Test the configured return flow.
5. Send transaction.completed, subscription.created, subscription.updated, subscription.activated, subscription.paused, subscription.resumed, subscription.past_due, subscription.trialing, subscription.canceled, adjustment.created and adjustment.updated to /api/webhooks/paddle. Use the destination's signing secret and a synchronized server clock. Events require the original request body.

| Variable | Product | Credits |
| --- | --- | --- |
| NEXT_PUBLIC_PADDLE_PRICE_STARTER | Starter $9 monthly | 120 |
| NEXT_PUBLIC_PADDLE_PRICE_PRO | Pro $29 monthly | 450 |
| NEXT_PUBLIC_PADDLE_PRICE_ENTERPRISE | Enterprise $99 monthly | 1,800 |
| NEXT_PUBLIC_PADDLE_PRICE_TOPUP_SMALL | $5 once | 60 |
| NEXT_PUBLIC_PADDLE_PRICE_TOPUP_STANDARD | $15 once | 220 |
| NEXT_PUBLIC_PADDLE_PRICE_TOPUP_BULK | $39 once | 650 |

Enterprise uses advanced_99 internally. Starter uses starter_9 and the visual builder maps it to assisted_9. The Enterprise price also accepts NEXT_PUBLIC_PADDLE_PRICE_ADVANCED as fallback. Map old aliases before deployment.

## Operating checks

- Run npm ci, npx vitest run and npx next build --webpack with Node 24. To exercise the migration in a disposable local PostgreSQL-compatible database, run npm install --prefix review/dbcheck --no-save @electric-sql/pglite@0.6.3 then node review/dbcheck/check.mjs from the project root. This does not connect to hosted Supabase.
- Use two confirmed staging accounts. Copy an invite under /workspace/billing, open it in a clean browser and create a new account. Confirm email and check the inviter count. Existing accounts do not acquire attribution. Only the inviter sees aggregate counts. No payouts or recurring rewards are authorized.
- Test one sandbox payment per SKU, a closed overlay, retries, signed replays and out-of-order events. Portal URLs are short-lived. Check portal access with the matching verified billing email. If email differs use the Paddle receipt. Reopen the same pending checkout within 30 minutes. A reservation with no transaction ID expires after 30 seconds. Reconcile abandoned or competing checkouts in Paddle.
- Verify that a paid subscription resets monthly credits, top-ups add to carry-over and cancellation preserves top-ups. Confirm the refreshed balance after webhooks. Portal plan changes do not issue an extra monthly grant. Disable unsupported multi-item, quantity changes and free trials until separately tested. No checkout redirect grants credit.
- The Canvas uses five credits for a successful AI parse with entry rules. Drafts without entries are free. The generic consumption endpoint debits only the signed-in user. This release does not meter every other reader, export or backtest path. Review those product gates before advertising paid limits.
- Check billing_events and billing_payments against Paddle. Treat persistent 503 responses, conflicting subscriptions, old provider activity and unlinked customers as reconciliation cases. Partial refunds create review entries and require manual credit reconciliation. Full reversals subtract a pack down to zero or clear the matching current monthly grant. Review consumed credits, chargeback reversals and adjustments to older cycles manually.
- Confirmed invitees with at least one non-reversed paid subscription transaction count once. Cancellations retain historical conversion credit. Reversing all qualifying payments removes it. Initial recommendation is measurement only. Before enabling any incentive, review net revenue, actual cost per redeemed credit, refund timing, abuse controls and applicable disclosure obligations.
