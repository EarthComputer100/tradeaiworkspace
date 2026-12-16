import { describe, expect, it, vi } from "vitest";
import { exportStrategy } from "@/lib/compilers/exportStrategy";
import { presetWithAlerts } from "@/lib/guards/presetRisk";
import { generatePineScriptV6 } from "@/lib/compilers/pineScriptGenerator";
import { generateMql5ExpertAdvisor } from "@/lib/compilers/mql5Generator";
import { RISK_TIER_PRESETS } from "@/lib/seeds/riskTierPresets";
import { POST as compile } from "@/app/api/export-strategy/route";
import { POST as download } from "@/app/api/strategies/export/route";

vi.mock("@/utils/supabase/server", () => ({
  createClient: () => ({ auth: { getUser: () => ({ data: { user: { id: "test" } } }) } }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({ auth: { getUser: () => ({ data: { user: null } }) } }),
}));

const risk = { stopLossPips: 41, takeProfitPips: 99, riskAlertPct: 6.5,
  notifyPopup: false, notifyPush: true, notifyEmail: false };
const strategy = { name: "Canvas", risk, entryLong: [
  { id: "a", indicator: "EMA", params: { period: 20 }, operator: "CROSSES_ABOVE",
    compareTo: { source: "EMA", params: { period: 50 } } },
] };
const request = (body: unknown) => new Request("https://example.test", {
  method: "POST", body: JSON.stringify(body),
});

describe("Canvas exports", () => {
  it.each([{stopLossPips:0}, {stopLossPips:501}, {stopLossPips:undefined},
    {takeProfitPips:4}, {takeProfitPips:1001}, {takeProfitPips:5.1},
    {riskAlertPct:0}, {riskAlertPct:16}, {notifyPush:false}])("rejects %o at the API", async patch => {
    const result = await compile(request({strategy:{...strategy,risk:{...risk,...patch}}}));
    expect(result.status).toBe(422);
  });
  it("rejects absent risk and empty entries", () => {
    expect(() => exportStrategy({...strategy,risk:undefined})).toThrow();
    expect(() => exportStrategy({...strategy,entryLong:[]})).toThrow();
  });
  it.each([true,false])("carries live risk settings and ADX switch (%s) into both outputs", async enabled => {
    const result = await compile(request({strategy,riskAversionEnabled:enabled}));
    expect(result.status).toBe(200);
    const {mql5Code: m, pineCode: p} = await result.json();
    for (const fragment of ["InpStopLossPips = 41;", "InpTakeProfitPips = 99;", "InpRiskAlertPct = 6.5;",
      "InpNotifyPopup = false;", "if(InpNotifyPopup) Alert(msg);", "InpNotifyPush = true;",
      "InpRiskAversionGuidance = "+enabled+";", "if(!PassesRiskGuard()) return;"]) expect(m).toContain(fragment);
    expect(m.indexOf("ClosePositionsByType(POSITION_TYPE_SELL)")).toBeLessThan(m.indexOf("if(!PassesRiskGuard())"));
    expect(m).not.toContain("!mtfEnabled");
    for (const fragment of ["slPips = input.float(41,", "tpPips = input.float(99,",
      "riskAlertPct = input.float(6.5,", "riskAversionGuidance = input.bool("+enabled+",",
      "if guardOk and entryLongCond", "if guardOk and entryShortCond"]) expect(p).toContain(fragment);
    expect(p).not.toContain("strategy.close_all");
  });
});

describe("Preset exports", () => {
  it("honors the shared threshold and forces alert-only defaults for every preset", () => {
    for (const preset of Object.values(RISK_TIER_PRESETS)) {
      expect(presetWithAlerts(preset).drawdownAlertPct).toBe(preset.drawdownGuardrail.alertPctDefault);
      const config = presetWithAlerts({...preset,drawdownAlertPct:4.5,executionGuards:{drawdownAction:"auto_close"}});
      const m = generateMql5ExpertAdvisor(config,{strategyName:"Check",magicNumber:123});
      const p = generatePineScriptV6(config,{strategyName:"Check"});
      expect(m).toContain("InpDrawdownAlertPct = 4.50;");
      expect(m).toContain("InpAutoCloseOnDrawdown = false;");
      expect(p).toContain("inpDrawdownAlert = input.float(4.50,");
      expect(p).toContain("inpAutoCloseOnDd = input.bool(false,");
    }
  });
  it("rejects invalid thresholds and keeps source access gated", async () => {
    expect(() => presetWithAlerts({drawdownAlertPct:16})).toThrow();
    expect((await download(request({config:{},format:"mq5_source"}))).status).toBe(403);
    expect((await download(request({config:{},format:"ex5_compiled"}))).status).toBe(501);
  });
});
