# Staging readiness | Local evidence

**Ready for a private walkthrough. Hosted staging and public release remain pending.**

| Check | Result |
| --- | --- |
| Next.js optimized build | Passed, 48 static pages generated and session proxy recognized |
| Vitest | 71 passed in 10 files, including the engine audit |
| TypeScript and ESLint | Passed with no lint errors or warnings |
| Chromium | 76 public and 16 signed-in route and viewport combinations passed at 320, 390, 768 and 1440 pixels |
| Touch emulation | 320 × 568 and 390 × 844 passed. Covered wizard, navigation, template, preview, dialogs and both source downloads |
| Private preview | Demo sign-in, disabled checkout, guardrail retrieval, reader draft, save and reopen passed |
| PostgreSQL | Four migrations applied to disposable PGlite. Two-account separation, support updates, referrals, simulated payments, retries, plan limits and reset passed |
| Downloads | All six library previews and downloads matched source bytes |
| Hosted staging | Blocked by absent host configuration and separate Supabase credentials. No remote migrations or real transactions performed |

The walkthrough uses a synthetic account and scripted balances. Authenticated browser tests use a local fixture. Database tests exercise SQL separately. Device testing, live integration reliability, complete access-control assurance and trading compatibility remain unverified. The staging guide records the release gates.
