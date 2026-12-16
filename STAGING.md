# Private staging runbook

## 1. Isolate the environment

Create a separate project on a Next.js host with Node.js 24, and a new Supabase staging project. Require platform login or a restricted team allowlist on every staging domain, including branch and direct deployment URLs. Verify that a signed-out browser cannot see the homepage or API before adding data. Disable public signup or limit test invitations as appropriate. Use test identities only. Search exclusion headers do not provide access control.

Use a fresh database or a disposable clone with synthetic records. Keep live projects, credentials and customer data separate. Snapshot existing staging state before making changes. For a pre-existing schema, compare columns, triggers, grants and row policies before applying anything. Existing broad policies and custom extensions need separate review.

## 2. Initialize Supabase

Apply these migrations once, in sequence, using a trusted Supabase SQL editor or migration runner. The SQL assumes Supabase auth.users, auth.uid(), anon, authenticated and service_role. Stop on an error and review the migration history before retrying.

1. supabase/migrations/20261211_demo_trial_gate.sql
2. supabase/migrations/20261215_billing.sql
3. supabase/migrations/20261216_workspace_launch.sql
4. supabase/migrations/20261217_optional_integrations.sql

Verify separate account access to saved drafts, guardrails, support and billing. Keep service keys on the server. Configure the Supabase Site URL to the exact staging origin and permit its /auth/callback endpoint. Use a test inbox for confirmations. Admin operations require both the server-assigned app_metadata.role value admin and a matching ADMIN_EMAIL. Standard testers should be ordinary members. No admin identity or analytics view is seeded.

## 3. Configure and build

Use .env.example as a key list for the hosting provider. Do not commit populated environment files. Set NEXT_PUBLIC_STAGE to staging, NEXT_PUBLIC_SITE_URL to the private HTTPS origin and NEXT_PUBLIC_SUPABASE_URL to the staging project URL. Supply NEXT_PUBLIC_SUPABASE_ANON_KEY and the separate SUPABASE_SERVICE_ROLE_KEY. Keep NEXT_PUBLIC_CHECKOUT_ENABLED=false and NEXT_PUBLIC_PADDLE_ENV=sandbox. Leave provider credentials empty for the first walkthrough. Once the restrictions and migrations are verified, set STAGING_ACCESS_PROTECTED=true and STAGING_DATABASE_CONFIRMED=true. Those flags are operator confirmations.

Use npm ci for installation, npm run build:staging for the build, and npm start on a self-hosted Node server. On a managed host use its Next.js runtime. The staging command reads exported host variables and fails on missing required settings. It cannot verify remote permissions or key validity. Rebuild when changing public variables. Never deploy npm run demo.

## 4. Acceptance checks

- Sign up two test accounts. Verify confirmation, session renewal, sign-out, password recovery arrangements and account deletion procedures. Save and update separate drafts. Verify each account sees only its own library and billing details.
- Check the Free and Starter visual builder monthly download limits across refreshes and tabs. Confirm UTC rollover. These controls meter the download action. Preview text remains visible. Other export surfaces have separate rules.
- Use isolated, budget-limited AI keys only after reviewing data handling. Verify parsing, receipt amounts, failed requests and retry behavior. Avoid real strategy information. Confirm support escalation creates one real ticket. The staging database stores tickets. A support inbox and delivery process still need operational setup.
- For a second pass only, configure Paddle sandbox with BILLING.md, six different sandbox prices, a test client token, sandbox API key and webhook signing secret. Set NEXT_PUBLIC_CHECKOUT_ENABLED=true and rebuild. Allow the provider to reach only the signed webhook endpoint through hosting protection. Verify signature checks, duplicate delivery, referral counts, subscription changes, cancellation and refund reconciliation. Keep Stripe and live alerts off.
- Verify any telemetry separately with test data and per-strategy secrets. No alerts should be promised from the heartbeat response alone. Confirm delivery and cooldown controls before enabling notifications.
- Test iOS Safari, Android Chrome, Firefox, keyboard access, and a screen reader. Compile exported source in MetaEditor and TradingView using simulation only. Verify that generated rules match expectations. No automated test establishes trading performance.

## 5. Hold or roll back

If any cross-account data, unexpected charge, misleading validation state or lost strategy appears, stop the test. Disable new checkout and redeploy the previous private build. Keep the signed webhook event history for reconciliation. Restore the staging snapshot or recreate the disposable staging database only after preserving evidence. Never reverse a production ledger from these scripts.

Public launch requires explicit approval after hosted verification, service monitoring, rate limits, recovery rehearsal, native platform checks and review of legal, tax, support and pricing copy. No private fund, overdraft facility or referral payout is included.
