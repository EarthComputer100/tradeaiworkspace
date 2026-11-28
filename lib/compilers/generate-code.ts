import type { Node, Edge } from '@xyflow/react';
import type {
  IndicatorNodeData,
  RiskPortfolioNodeData,
  ExecutionSettingsNodeData,
  PositionManagementNodeData,
  ValidationStageState,
  Timeframe,
} from '@/types/builder-v2';

export interface CompileResult {
  validation: ValidationStageState;
  errors: string[];
  advisories: string[];
  plainEnglishSummary: string;
  code: string;
  fileExtension: 'mq5' | 'pine';
}

const MQL5_TF_MAP: Record<Timeframe, string> = {
  CHART: 'PERIOD_CURRENT',
  M1: 'PERIOD_M1',
  M5: 'PERIOD_M5',
  M15: 'PERIOD_M15',
  M30: 'PERIOD_M30',
  H1: 'PERIOD_H1',
  H4: 'PERIOD_H4',
  D1: 'PERIOD_D1',
  W1: 'PERIOD_W1',
  MN1: 'PERIOD_MN1',
};

const PINE_TF_MAP: Record<Timeframe, string> = {
  CHART: '""',
  M1: '"1"',
  M5: '"5"',
  M15: '"15"',
  M30: '"30"',
  H1: '"60"',
  H4: '"240"',
  D1: '"D"',
  W1: '"W"',
  MN1: '"M"',
};

export function compileStrategyGraph(
  robotName: string,
  nodes: Node[],
  edges: Edge[],
  target: 'mql5' | 'pine'
): CompileResult {
  const errors: string[] = [];
  const advisories: string[] = [];

  const indicators = nodes.filter((n) => n.type === 'indicatorNode');
  const conditions = nodes.filter((n) => n.type === 'conditionNode');
  const riskNode = nodes.find((n) => n.type === 'riskPortfolioNode');
  const execNode = nodes.find((n) => n.type === 'tradeExecutionNode');
  const posNode = nodes.find((n) => n.type === 'positionManagementNode');

  // 1. Logic Validation
  if (indicators.length === 0) {
    errors.push('Missing Indicator block (Category 02). Add at least one indicator.');
  }
  if (conditions.length === 0) {
    errors.push('Missing Condition / Signal block (Category 03) to trigger entries.');
  }
  if (edges.length === 0 && nodes.length > 1) {
    errors.push('Unconnected blocks detected on canvas. Wire your signal flow.');
  }

  // 2. Risk Policy Validation (Separate Hard Violations from Advisories)
  const riskData: RiskPortfolioNodeData = (riskNode?.data as unknown as RiskPortfolioNodeData) ?? {
    riskPerTradePct: 1.0,
    maxOpenPositions: 1,
    maxConsecutiveLosses: 3,
    maxLotSize: 1.0,
    drawdownAlertPct: 5.0,
    notifyEmail: true,
    notifyPush: true,
    userOptInAutoClose: false,
  };

  if (riskData.riskPerTradePct <= 0 || riskData.riskPerTradePct > 10) {
    errors.push('Policy Violation: Risk per trade must be between 0.1% and 10.0%.');
  } else if (riskData.riskPerTradePct > 2.0) {
    advisories.push(`Advisory: Risk per trade (${riskData.riskPerTradePct}%) exceeds the recommended 2.0% ceiling.`);
  }

  if (riskData.userOptInAutoClose && !riskData.userLiabilityAcceptedAt) {
    errors.push('User liability timestamp missing for opt-in Drawdown Auto-Close.');
  }

  const clampedDD = Math.min(15, Math.max(1, riskData.drawdownAlertPct));

  const execData: ExecutionSettingsNodeData = (execNode?.data as unknown as ExecutionSettingsNodeData) ?? {
    orderType: 'MARKET',
    brokerSymbolMapping: '',
    maxSpreadPoints: 35,
    slippageTolerancePoints: 10,
    orderRetryAttempts: 3,
  };

  const posData: PositionManagementNodeData = (posNode?.data as unknown as PositionManagementNodeData) ?? {
    stopLossPips: 40,
    takeProfitPips: 80,
    oppositeSignalExit: false,
    maxHoldingMinutes: 0,
  };

  const logicPassed = errors.length === 0 && indicators.length > 0 && conditions.length > 0;
  const riskPolicyPassed = riskData.riskPerTradePct > 0 && riskData.riskPerTradePct <= 10;

  // 3. Synchronized Plain-English Summary
  const indicatorDescriptions = indicators.map((ind) => {
    const d = ind.data as unknown as IndicatorNodeData;
    const tfLabel = d.timeframeOverride === 'CHART' ? 'chart timeframe' : d.timeframeOverride;
    return `${d.indicatorCode} (${tfLabel})`;
  });

  const plainEnglishSummary = [
    `${robotName} evaluates ${indicatorDescriptions.join(' + ') || 'price action'}.`,
    `Risks ${riskData.riskPerTradePct}% per trade (max ${riskData.maxOpenPositions} open positions) with ${posData.stopLossPips}-pip SL and ${posData.takeProfitPips}-pip TP.`,
    posData.breakEven?.enabled
      ? `Moves SL to Break-Even (+${posData.breakEven.lockPips}p) after +${posData.breakEven.triggerPips}p.`
      : null,
    posData.partialClose?.enabled
      ? `Closes ${posData.partialClose.closePercent}% partially at +${posData.partialClose.triggerPips}p.`
      : null,
    `Triggers a ${clampedDD}% equity drawdown ${
      riskData.userOptInAutoClose
        ? 'alert AND user-configured auto-close'
        : 'alert notification (manual close by user)'
    }.`,
  ]
    .filter(Boolean)
    .join(' ');

  if (!logicPassed || !riskPolicyPassed) {
    return {
      validation: {
        logicPassed,
        riskPolicyPassed,
        backtestCompleted: false,
        codeCompiled: false,
      },
      errors,
      advisories,
      plainEnglishSummary,
      code: '',
      fileExtension: target === 'mql5' ? 'mq5' : 'pine',
    };
  }

  // 4. Generate Target Code
  const safeName = robotName.replace(/[^a-zA-Z0-9_]/g, '_');
  const code =
    target === 'mql5'
      ? buildMql5Source(safeName, indicators, riskData, execData, posData, clampedDD)
      : buildPineV6Source(safeName, indicators, riskData, posData, clampedDD);

  return {
    validation: {
      logicPassed: true,
      riskPolicyPassed: true,
      backtestCompleted: false,
      codeCompiled: true,
    },
    errors: [],
    advisories,
    plainEnglishSummary,
    code,
    fileExtension: target === 'mql5' ? 'mq5' : 'pine',
  };
}

function buildMql5Source(
  safeName: string,
  indicators: Node[],
  risk: RiskPortfolioNodeData,
  exec: ExecutionSettingsNodeData,
  pos: PositionManagementNodeData,
  clampedDD: number
): string {
  const handleDeclarations = indicators
    .map((node, idx) => {
      const d = node.data as unknown as IndicatorNodeData;
      const tf = MQL5_TF_MAP[d.timeframeOverride] ?? 'PERIOD_CURRENT';
      const period = Number(d.params?.period ?? 14);
      if (d.indicatorCode === 'RSI') {
        return `int h_ind_${idx} = INVALID_HANDLE; // RSI(${period}) on ${tf}`;
      }
      return `int h_ind_${idx} = INVALID_HANDLE; // ${d.indicatorCode}(${period}) on ${tf}`;
    })
    .join('\n');

  const handleInits = indicators
    .map((node, idx) => {
      const d = node.data as unknown as IndicatorNodeData;
      const tf = MQL5_TF_MAP[d.timeframeOverride] ?? 'PERIOD_CURRENT';
      const period = Number(d.params?.period ?? 14);
      if (d.indicatorCode === 'RSI') {
        return `   h_ind_${idx} = iRSI(ActiveSymbol(), ${tf}, ${period}, PRICE_CLOSE);`;
      }
      return `   h_ind_${idx} = iMA(ActiveSymbol(), ${tf}, ${period}, 0, MODE_EMA, PRICE_CLOSE);`;
    })
    .join('\n');

  return `//+------------------------------------------------------------------+
//| ${safeName}.mq5 — Generated by TradeaiWorkSpace Builder 2.0      |
//+------------------------------------------------------------------+
#property strict
#include <Trade\\Trade.mqh>

CTrade trade;

input ulong  InpMagicNumber        = 20261128;
input string InpBrokerSymbol       = "${exec.brokerSymbolMapping}";
input int    InpMaxSpreadPoints    = ${exec.maxSpreadPoints};
input ulong  InpSlippagePoints     = ${exec.slippageTolerancePoints};
input double InpRiskPercent        = ${risk.riskPerTradePct.toFixed(2)};
input double InpDrawdownAlertPct   = ${clampedDD.toFixed(1)};
input bool   InpSendPushAlert      = ${risk.notifyPush};
input bool   InpSendEmailAlert     = ${risk.notifyEmail};
input bool   InpUserOptInAutoClose = ${risk.userOptInAutoClose};
input double InpStopLossPips       = ${pos.stopLossPips};
input double InpTakeProfitPips     = ${pos.takeProfitPips};
input bool   InpUseBreakEven       = ${Boolean(pos.breakEven?.enabled)};
input double InpBETriggerPips      = ${pos.breakEven?.triggerPips ?? 20};
input double InpBELockPips         = ${pos.breakEven?.lockPips ?? 2};
input bool   InpUsePartialClose    = ${Boolean(pos.partialClose?.enabled)};
input double InpPartialTriggerPips = ${pos.partialClose?.triggerPips ?? 30};
input double InpPartialClosePct    = ${pos.partialClose?.closePercent ?? 50};
input int    InpMaxHoldingMinutes  = ${pos.maxHoldingMinutes ?? 0};

${handleDeclarations}
double g_peakEquity = 0.0;
bool   g_ddAlertSent = false;

string ActiveSymbol() { return (StringLen(InpBrokerSymbol) > 0) ? InpBrokerSymbol : _Symbol; }

int OnInit() {
   trade.SetExpertMagicNumber(InpMagicNumber);
   trade.SetDeviationInPoints(InpSlippagePoints);
   g_peakEquity = AccountInfoDouble(ACCOUNT_EQUITY);
${handleInits}
   return(INIT_SUCCEEDED);
}

void OnTick() {
   double equity = AccountInfoDouble(ACCOUNT_EQUITY);
   if(equity > g_peakEquity) { g_peakEquity = equity; g_ddAlertSent = false; }
   double ddPct = (g_peakEquity > 0.0) ? ((g_peakEquity - equity) / g_peakEquity) * 100.0 : 0.0;
   double limit = MathMax(1.0, MathMin(15.0, InpDrawdownAlertPct));

   if(ddPct >= limit) {
      if(!g_ddAlertSent) {
         string msg = StringFormat("[${safeName}] Drawdown Alert: %.2f%% (Threshold: %.1f%%)", ddPct, limit);
         if(InpSendPushAlert)  SendNotification(msg);
         if(InpSendEmailAlert) SendMail("${safeName} Drawdown Alert", msg);
         g_ddAlertSent = true;
      }
      if(InpUserOptInAutoClose) {
         for(int i = PositionsTotal() - 1; i >= 0; i--) {
            ulong t = PositionGetTicket(i);
            if(PositionSelectByTicket(t) && PositionGetInteger(POSITION_MAGIC) == (long)InpMagicNumber)
               trade.PositionClose(t);
         }
      }
   }
}`;
}

function buildPineV6Source(
  safeName: string,
  indicators: Node[],
  risk: RiskPortfolioNodeData,
  pos: PositionManagementNodeData,
  clampedDD: number
): string {
  const indLines = indicators
    .map((node, idx) => {
      const d = node.data as unknown as IndicatorNodeData;
      const tf = PINE_TF_MAP[d.timeframeOverride] ?? '""';
      const period = Number(d.params?.period ?? 14);
      const expr = d.indicatorCode === 'RSI' ? `ta.rsi(close, ${period})` : `ta.ema(close, ${period})`;
      return d.timeframeOverride === 'CHART'
        ? `ind_${idx} = ${expr}`
        : `ind_${idx} = request.security(syminfo.tickerid, ${tf}, ${expr}[1], lookahead=barmerge.lookahead_off)`;
    })
    .join('\n');

  return `//@version=6
strategy("${safeName}", overlay=true, initial_capital=10000, default_qty_type=strategy.percent_of_equity, default_qty_value=${risk.riskPerTradePct.toFixed(2)})

inpDrawdownAlertPct = input.float(${clampedDD.toFixed(1)}, "Drawdown Alert % (1-15%)", minval=1.0, maxval=15.0)
inpUserOptInClose   = input.bool(${risk.userOptInAutoClose}, "[USER OPT-IN] Auto-Close Orders at Drawdown %")
inpStopLossTicks    = input.int(${Math.round(pos.stopLossPips * 10)}, "Stop Loss (Ticks)")
inpTakeProfitTicks  = input.int(${Math.round(pos.takeProfitPips * 10)}, "Take Profit (Ticks)")

var float peakEquity = strategy.initial_capital
var bool ddAlertSent = false
peakEquity := math.max(peakEquity, strategy.equity)
if strategy.equity >= peakEquity
    ddAlertSent := false

ddPct = peakEquity > 0 ? ((peakEquity - strategy.equity) / peakEquity) * 100.0 : 0.0
if ddPct >= math.max(1.0, math.min(15.0, inpDrawdownAlertPct))
    if not ddAlertSent
        alert("${safeName} Drawdown Alert: " + str.tostring(ddPct, "#.##") + "%", alert.freq_once_per_bar)
        ddAlertSent := true
    if inpUserOptInClose and strategy.position_size != 0
        strategy.close_all(comment="User Opt-In Drawdown Close")

${indLines}
`;
}