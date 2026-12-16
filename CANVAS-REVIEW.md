# Dec 15 · Strategy Canvas and risk guardrails

Use the Canvas Compile button for a custom strategy. The preset panel exports a separate template and shares only the drawdown threshold. Its MT5 template manages positions and does not implement the Canvas entry rules. Advanced basket and variable annotations are informational. Apply code on the intended chart and timeframe.

## Behavior to verify

- Change the stop and target after displaying or parsing a strategy. The node and planned reward per unit risk should update. Previously generated source should disappear. A stop must be 5–500 whole pips and a target 5–1,000 whole pips. Check pip size against the symbol and broker before use.
- At least one MT5 alert channel is required. Configure push and mail in the terminal. TradingView requires separate alert setup. A drawdown threshold of 1–15% issues a warning in custom code. It does not cap losses or close positions. The Canvas measures floating loss relative to balance. Presets use peak-based measures.
- With Risk Guard on, both custom outputs require closed-bar ADX(7) above 35 on H4 and 50 on H1 by default. These are the existing template thresholds. ADX measures trend strength. Missing readings block entry. Exits remain active. Turning the guard off prompts for confirmation at compilation.
- Changing entry settings requires rebuilding or parsing. After parsing, verify the returned exits, drawdown threshold and notification choices before compiling.
- The preset download API returns HTTP 501 for EX5 because this project lacks a binary compiler. Eligible users can download MQ5 and compile it in MetaEditor. The preset MT5 status ping defaults to off. Old test artifacts from tmp_exports are omitted.
  
## Reproduce the checks

Use Node 24 and run these commands from the extracted folder.

```sh
npm ci --ignore-scripts
npx next typegen
npx tsc --noEmit --incremental false
npx vitest run
```

The test suite checks route validation and generated text. A separate Chromium smoke test exercised the Canvas with simulated authentication and parser responses and the actual source generators. Native compilation, broker execution, delivery of alerts and live services were not tested. Before using the code, compile and inspect it in MetaEditor and TradingView, then verify behavior with simulated trades.
