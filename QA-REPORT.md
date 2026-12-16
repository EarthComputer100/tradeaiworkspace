# TradeAI Workspace · December 15 QA

**Local production build passed. Hold public launch pending staging verification.** This review used test accounts, a local Supabase fixture and isolated PostgreSQL. No deployments, real funds, live orders or outbound alerts were involved.

## Evidence

| Check | Result |
|---|---|
| Next.js production build and TypeScript | Passed, 48 static pages generated |
| Vitest | 65 tests passed across 8 files |
| ESLint | 153 files checked, no errors or warnings |
| Chromium page checks | 19 public routes and 4 signed-in views at 320, 390, 768 and 1440 pixels. All 92 loaded at the expected URL without uncaught page errors or detected horizontal overflow |
| Touch emulation | 320 × 568 and 390 × 844. Wizard, sign-in, mobile navigation, billing, saved draft, templates, review, dialogs and MQ5 and Pine downloads passed |
| Calculators and SEO | 10 page checks covering calculator inputs, canonical links, structured data, sitemap and robots rules |
| Giveaway library | Six previews and downloads matched the source files byte for byte. Search, filtering and dialog checks passed |
| Billing | Local migration, referral tracking, duplicate processing, renewals, credit spending, cancellations, reversals and permissions passed. Unauthenticated checkout and portal requests and unsigned Paddle events were rejected |
| Dependencies | npm audit --omit=dev reported zero known advisories at review time |

The page checks cover the initial viewport. Interactive tests cover selected workflows. Screenshots show synthetic account data. Browser emulation cannot confirm performance on physical devices.

## Changes and operational impact

- Small screens now have Blocks, Canvas and Review controls, five visible wizard steps, scrollable overlays and accessible close buttons. Saved drafts open directly. Loading a template starts a separate draft.
- The export control now triggers validation. Source generation cannot establish native compilation or a completed backtest. Illustrative metrics are labeled and cannot complete a backtest. The home wizard explains local MetaEditor compilation. No EX5 binary is generated.
- Admin screens require a signed-in account with a server-assigned admin role. Library reads and updates include the owner. Saved preset source export checks ownership, consent, format and wallet entitlement. Authentication callbacks use approved destinations.
- Alerts require a confirmed account email or server-linked Telegram destination. Skipped deliveries no longer count as successful. Telemetry requires a pre-provisioned owned record and secret. The old shared default is rejected. Browser responses include framing, content-type, referrer, permissions and baseline content security policies.

## Before enabling production

1. Verify Supabase row-level security and permissions using separate staging accounts. Confirm admin role provisioning, sign-in callbacks, session renewal, cloud saving, account isolation and deletion. Recheck historical saved validation flags against evidence before relying on them. Uploaded reports are user-provided evidence.
2. Confirm server-side enforcement of quotas before selling plans that depend on them. The visual builder tracks export counts in browser state. Test Paddle sandbox checkout, signed event delivery, plan changes, refunds and referral attribution end to end. Keep unused payment integrations disabled.
3. Provision separate telemetry secrets and verified alert destinations. Rotate legacy defaults. Test sandbox delivery, rate limits and failure handling. Review the content security policy against staging integrations.
4. Run Safari on iPhone, Android Chrome, Firefox and keyboard and screen-reader checks. Validate generated MQ5 in MetaEditor and Pine in TradingView before claiming compatibility. No historical performance or financial suitability was assessed.

This is a defensive application review and functional QA pass. It does not certify security or regulatory compliance. No live data migrations were applied.
