# TradeAI Workspace | Staging candidate

This package supports a local demonstration and a separate private staging deployment. The public launch is on hold. No external services, trading accounts or payment keys are bundled.

## See the product locally

Use a clean folder, Node.js 24, npm 11 and Python 3. Run these commands from the folder containing package.json. The build needs access to npm and Google Fonts.

```sh
npm ci
npm run demo
```

When the server reports ready, visit http://127.0.0.1:4076/login and select **Sign In**. The sample account is prefilled. Use only fictional data. The isolated fixture runs on loopback port 4109, holds temporary drafts per session and expires them after an hour. Stop both processes with Ctrl+C. Do not expose the fixture or use it for hosting. For the demo, leave .env files absent. The included .env.example is a reference for hosting.

Try opening a draft, adding a template in Blocks, checking Review, downloading source and saving the draft in Cloud Library. Reopen it from the dashboard. Changes disappear on sign-out. The demo uses canned account and credit responses. It does not verify billing, send alerts or process live orders. For a text-based draft, use the visual builder’s Strategy Reader with pasted notes such as “EURUSD EMA 20 and SMA 50 on H1”. Inspect assumptions and add missing risk settings yourself. Gemini parsing in the separate text canvas requires a configured provider.

## Run the checks

```sh
npm test
npm run lint
npm run typecheck
npm ci --prefix review/dbcheck
npm run test:db
```

The database test uses PGlite in memory. The browser checks require the local demo running in a separate terminal. Install Playwright into a Python virtual environment. Set CHROMIUM_PATH to an existing Chromium executable or use the bundled browser.

```sh
python -m pip install playwright
python -m playwright install chromium
python review/browser/sweep.py 4076 site all
python review/browser/sweep.py 4076 member all auth
python review/browser/touch.py
python review/browser/journey.py 4076
python review/browser/tools.py
python review/browser/checkgive.py 4076
python review/browser/bill.py prod
```

The final argument “prod” selects the local optimized build test. It checks billing is unavailable. The scripts use synthetic data. Do not point them at production.

## Deploy privately

Follow STAGING.md. See STAGING-RESULTS.md for the latest checks and QA-REPORT.md for the earlier baseline. BILLING.md covers Paddle transactions and reconciliation. The project includes proprietary source. Keep it in private storage.
