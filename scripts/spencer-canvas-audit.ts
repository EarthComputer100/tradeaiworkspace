import assert from 'node:assert/strict';
import { compileStrategyGraph } from '../lib/compiler/generate-code';
import {
  generatePassportId,
  parseMt5StrategyTesterHtml,
} from '../lib/passport/mt5-report-parser';
import { evaluateFundingReadiness } from '../lib/funding/prop-rules';
import { hasTierAccess } from '../lib/billing/tier-gating';

console.log('=== SERGEANT SPENCER · STRATEGY CANVAS & ENGINE AUDIT ===\n');

// TEST 1: Multi-Timeframe Compilation & Non-Custodial Guardrail (1%-15% Alert-Only)
const sampleNodes: any[] = [
  {
    id: 'm1',
    type: 'marketNode',
    position: { x: 0, y: 0 },
    data: { symbol: 'XAUUSD', timeframe: 'H1', magicNumber: 20261129 },
  },
  {
    id: 'i1',
    type: 'indicatorNode',
    position: { x: 200, y: 0 },
    data: {
      indicatorCode: 'BBANDS',
      timeframeOverride: 'H4',
      params: { period: 20, deviation: 2.0 },
      shift: 1,
    },
  },
  {
    id: 'c1',
    type: 'conditionNode',
    position: { x: 400, y: 0 },
    data: { operator: 'AND_GATE', signalDirection: 'LONG' },
  },
  {
    id: 'p1',
    type: 'positionManagementNode',
    position: { x: 600, y: 0 },
    data: { stopLossPips: 45, takeProfitPips: 90, breakEven: { enabled: true } },
  },
  {
    id: 'r1',
    type: 'riskPortfolioNode',
    position: { x: 800, y: 0 },
    data: { riskPerTradePct: 1.0, drawdownAlertPct: 5.0, userOptInAutoClose: false },
  },
];

const sampleEdges: any[] = [
  { id: 'e1', source: 'm1', target: 'i1' },
  { id: 'e2', source: 'i1', target: 'c1' },
  { id: 'e3', source: 'c1', target: 'p1' },
  { id: 'e4', source: 'p1', target: 'r1' },
];

const mql5Result = compileStrategyGraph('Spencer_Audit_XAUUSD', sampleNodes, sampleEdges, 'mql5');
const pineResult = compileStrategyGraph('Spencer_Audit_XAUUSD', sampleNodes, sampleEdges, 'pine');

assert.equal(mql5Result.validation.logicPassed, true, 'Logic validation must pass');
assert.equal(mql5Result.validation.codeCompiled, true, 'MQL5 code must compile');
assert.match(mql5Result.code, /PERIOD_H4/, 'MQL5 must emit PERIOD_H4 override');
assert.match(mql5Result.code, /InpRiskAlertPct/, 'MQL5 must emit InpRiskAlertPct');
assert.match(pineResult.code, /request\.security\(syminfo\.tickerid,\s*"240"/, 'Pine v6 must emit 240m security call');
console.log('[PASS] Test 1: MQL5 (PERIOD_H4) & Pine Script v6 ("240") multi-timeframe compilation verified.');

// TEST 2: Drawdown Clamping (1% - 15%) & 4-Pillar Intelligence Separation
const extremeRiskNodes = sampleNodes.map((n) =>
  n.id === 'r1' ? { ...n, data: { ...n.data, drawdownAlertPct: 40 } } : n
);
const clampedResult = compileStrategyGraph('Spencer_Clamp_Test', extremeRiskNodes, sampleEdges, 'mql5');
assert.equal(clampedResult.intelligence.riskConfig.drawdownAlertPct, 15, 'Drawdown alert must clamp at 15% max');
assert.equal(clampedResult.intelligence.robustness.status, 'Not Tested', 'Robustness must remain Not Tested without historical run');
assert.equal(clampedResult.intelligence.propRuleAlignment.evaluationStatus, 'Pending Simulation', 'Prop evaluation must remain Pending Simulation');
console.log('[PASS] Test 2: Drawdown guardrail clamped to 15% and 4-Pillar Intelligence honesty verified.');

// TEST 3: Strategy Passport ID & MT5 Strategy Tester HTML Parser
const passportId = generatePassportId('Spencer_Audit_XAUUSD');
assert.match(passportId, /^TAW-\d{6}$/, 'Passport ID must match TAW-XXXXXX');

const mockMt5Html = `
  <table>
    <tr><td>Symbol:</td><td>XAUUSD</td></tr>
    <tr><td>Total Net Profit:</td><td>12 450.50</td></tr>
    <tr><td>Profit Factor:</td><td>1.84</td></tr>
    <tr><td>Sharpe Ratio:</td><td>1.42</td></tr>
    <tr><td>Total Trades:</td><td>148</td></tr>
    <tr><td>Equity Drawdown Maximal:</td><td>4120.00 (4.12%)</td></tr>
    <tr><td>Profit Trades (% of total):</td><td>92 (62.16%)</td></tr>
  </table>
`;
const parsedMt5 = parseMt5StrategyTesterHtml(mockMt5Html, 'Keystone_Audit.htm');
assert.equal(parsedMt5.netProfit, 12450.5);
assert.equal(parsedMt5.profitFactor, 1.84);
assert.equal(parsedMt5.maxDrawdownPct, 4.12);
assert.equal(parsedMt5.totalTrades, 148);
assert.equal(parsedMt5.winRatePct, 62.16);
console.log(`[PASS] Test 3: Strategy Passport (${passportId}) & MT5 Report Parser verified.`);

// TEST 4: Funding Readiness Lab (FTMO 1-Step 3% Daily Loss & 50% Consistency Breach Detection)
const breachEval = evaluateFundingReadiness({
  programId: 'ftmo-1step',
  accountSizeUsd: 100000,
  riskPerTradePct: 1.5,
  stopLossPips: 45,
  drawdownAlertPct: 5.0,
  autoCloseOptIn: false,
  worstDayLossStreak: 3, // 4.5% > 3.0% FTMO 1-Step daily limit
  observedMaxDrawdownPct: parsedMt5.maxDrawdownPct,
  bestDayProfitSharePct: 58, // > 50% consistency cap
  tradingDaysCount: 10,
  hasMt5Evidence: true,
});
assert.equal(breachEval.overallStatus, 'Breach Risk Detected', 'FTMO 1-Step must flag 4.5% daily loss & 58% consistency breach');
console.log('[PASS] Test 4: Funding Readiness Lab FTMO 1-Step breach detection verified.');


// TEST 5: Stripe 4-Tier Feature Gating Matrix
assert.equal(hasTierAccess('free', 'code_export', 0).allowed, true, 'Free tier allows 1 trial export');
assert.equal(hasTierAccess('free', 'code_export', 1).allowed, false, 'Free tier blocks 2nd export');
assert.equal(hasTierAccess('assisted_9', 'ai_wizard').allowed, true, '$9 tier unlocks Guided Wizard');
assert.equal(hasTierAccess('assisted_9', 'mt5_passport_verification').allowed, false, '$9 tier gates MT5 Passport Verification');
assert.equal(hasTierAccess('pro_29', 'mt5_passport_verification').allowed, true, '$29 tier unlocks MT5 Passport Verification');
assert.equal(hasTierAccess('pro_29', 'funding_readiness_lab').allowed, false, '$29 tier gates Funding Readiness Lab');
assert.equal(hasTierAccess('advanced_99', 'funding_readiness_lab').allowed, true, '$99 tier unlocks Funding Readiness Lab');
console.log('[PASS] Test 5: Stripe 4-Tier Feature Gating Matrix (Free / $9 / $29 / $99) verified.');

console.log('\n=== ALL 5 DETERMINISTIC ENGINE & BILLING AUDITS PASSED (0 ERRORS) ===');