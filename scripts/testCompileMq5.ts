import fs from "node:fs";
import path from "node:path";
import { RISK_TIER_PRESETS } from "../lib/seeds/riskTierPresets";
import { generateMql5ExpertAdvisor } from "../lib/compilers/mql5Generator";

const mq5Code = generateMql5ExpertAdvisor(RISK_TIER_PRESETS.tier_2_core_session, {
  strategyName: "TradeaiWorkSpace_Tier2_Test",
  magicNumber: 202611,
  userIdWatermark: "test_usr",
});

const outDir = path.join(process.cwd(), "tmp_exports");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "TradeaiWorkSpace_Tier2_Test.mq5");
fs.writeFileSync(outFile, mq5Code, "utf8");

console.log(`Generated ${mq5Code.length} bytes -> ${outFile}`);
