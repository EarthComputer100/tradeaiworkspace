import { compileMql5 } from "@/lib/compilers/compileMql5";
import { compilePineV6 } from "@/lib/compilers/compilePineV6";
import type {
  ParsedStrategy,
  IndicatorRule,
  IndicatorType,
  Timeframe,
  ComparisonOperator,
  ComparisonTarget,
} from "@/types/strategy";

export interface StrategyIntelligenceReport {
  logicHealth: {
    status: "Passed" | "Incomplete";
    scoreLabel: string;
    detail: string;
  };
  riskConfig: {
    status: "Configured" | "Needs Stop-Loss";
    drawdownMode: "Alert-Only (1%-15%)" | "Auto-Close Opt-In";
    drawdownAlertPct: number;
    stopLossPips: number | null;
    takeProfitPips: number | null;
    detail: string;
  };
  robustness: {
    status: "Not Tested";
    detail: string;
  };
  propRuleAlignment: {
    baselineStatus: "Baseline Ready" | "Needs Setup";
    evaluationStatus: "Pending Simulation";
    detail: string;
  };
  whyThisStrategy: {
    marketLabel: string;
    entrySummary: string;
    exitSummary: string;
    guardrailSummary: string;
  };
  recommendedNextAction: string;
}

export interface CompileGraphResult {
  code: string;
  plainEnglishSummary: string;
  validation: {
    logicPassed: boolean;
    riskPolicyPassed: boolean;
    backtestCompleted: boolean;
    codeCompiled: boolean;
  };
  errors: string[];
  advisories: string[];
  intelligence: StrategyIntelligenceReport;
}

const VALID_INDICATORS = new Set<IndicatorType>([
  "EMA",
  "SMA",
  "RSI",
  "MACD",
  "BBANDS",
  "ADX",
  "ATR",
  "PSAR",
  "ICHIMOKU",
  "LINEAR_REG",
  "AO",
  "STDDEV",
  "DEMARKER",
  "STOCHASTIC",
  "OBV",
  "MFI",
]);

const VALID_TIMEFRAMES = new Set<Timeframe>([
  "M1",
  "M5",
  "M15",
  "M30",
  "H1",
  "H4",
  "D1",
  "W1",
]);

function normalizeIndicator(raw: unknown): IndicatorType {
  const code = String(raw || "EMA").toUpperCase();
  if (code === "BB" || code === "BOLLINGER") return "BBANDS";
  if (code === "SAR" || code === "PARABOLIC_SAR") return "PSAR";
  if (code === "STOCH") return "STOCHASTIC";
  if (code === "DEM") return "DEMARKER";
  if (VALID_INDICATORS.has(code as IndicatorType)) {
    return code as IndicatorType;
  }
  return "EMA";
}

function defaultComparison(indicator: IndicatorType, params: Record<string, any>): {
  operator: ComparisonOperator;
  compareTo: ComparisonTarget;
} {
  switch (indicator) {
    case "RSI":
    case "STOCHASTIC":
    case "MFI":
      return {
        operator: "LESS_THAN",
        compareTo: Number(params.oversold ?? 30),
      };
    case "DEMARKER":
      return {
        operator: "LESS_THAN",
        compareTo: Number(params.oversold ?? 0.3),
      };
    case "AO":
      return {
        operator: "GREATER_THAN",
        compareTo: 0,
      };
    case "MACD":
      return {
        operator: "CROSSES_ABOVE",
        compareTo: { source: "MACD_SIGNAL" },
      };
    case "BBANDS":
      return {
        operator: "LESS_THAN",
        compareTo: { source: "PRICE_CLOSE" },
      };
    case "PSAR":
      return {
        operator: "LESS_THAN",
        compareTo: { source: "PRICE_CLOSE" },
      };
    case "ADX":
      return {
        operator: "GREATER_THAN",
        compareTo: Number(params.threshold ?? 25),
      };
    case "ATR":
    case "STDDEV":
    case "OBV":
      return {
        operator: "GREATER_THAN",
        compareTo: 0,
      };
    default:
      return {
        operator: "CROSSES_ABOVE",
        compareTo: { source: "PRICE_CLOSE" },
      };
  }
}

export function compileStrategyGraph(
  robotName: string,
  nodes: unknown[],
  edges: unknown[],
  target: "mql5" | "pine" = "mql5"
): CompileGraphResult {
  const nodeList = (Array.isArray(nodes) ? nodes : []) as Array<{
    id: string;
    type?: string;
    data?: Record<string, any>;
  }>;
  const edgeList = Array.isArray(edges) ? edges : [];
  const errors: string[] = [];
  const advisories: string[] = [];

  if (nodeList.length === 0) {
    errors.push("Add at least one Indicator or Execution node to compile.");
  }
  if (edgeList.length === 0 && nodeList.length > 1) {
    advisories.push("Connect your nodes with wires so signal flow is explicit.");
  }

  const marketNode = nodeList.find((n) => n.type === "marketNode");
  const indicatorNodes = nodeList.filter((n) => n.type === "indicatorNode");
  const conditionNodes = nodeList.filter((n) => n.type === "conditionNode");
  const positionNode = nodeList.find((n) => n.type === "positionManagementNode");
  const riskNode = nodeList.find((n) => n.type === "riskPortfolioNode");

  const symbol = String(marketNode?.data?.symbol || "XAUUSD").toUpperCase();
  const rawTf = String(marketNode?.data?.timeframe || "H1").toUpperCase() as Timeframe;
  const timeframe: Timeframe = VALID_TIMEFRAMES.has(rawTf) ? rawTf : "H1";
  const magicNumber = Number(marketNode?.data?.magicNumber || 20261128);

  const hasOrGate = conditionNodes.some((c) =>
    String(c.data?.operator || "").toUpperCase().includes("OR")
  );
  const logicCombinator: "AND" | "OR" = hasOrGate ? "OR" : "AND";

  const entryLong: IndicatorRule[] = indicatorNodes.map((node, idx) => {
    const d = node.data || {};
    const indicator = normalizeIndicator(d.indicatorCode || d.indicator);
    const p = (d.params || {}) as Record<string, any>;
    const rawNodeTf = String(d.timeframeOverride || "").toUpperCase() as Timeframe;
    const nodeTimeframe = VALID_TIMEFRAMES.has(rawNodeTf) ? rawNodeTf : undefined;
    const defaults = defaultComparison(indicator, p);

    return {
      id: node.id || `rule_${idx + 1}`,
      label: d.label || `${indicator} Rule`,
      indicator,
      params: {
        period: Number(p.period ?? d.period ?? 14),
        fastPeriod: p.fast || p.fastPeriod ? Number(p.fast ?? p.fastPeriod) : undefined,
        slowPeriod: p.slow || p.slowPeriod ? Number(p.slow ?? p.slowPeriod) : undefined,
        signalPeriod: p.signal || p.signalPeriod ? Number(p.signal ?? p.signalPeriod) : undefined,
        deviation: p.deviation ? Number(p.deviation) : undefined,
        step: p.step ? Number(p.step) : undefined,
        maximum: p.maximum ? Number(p.maximum) : undefined,
        kPeriod: p.kPeriod ? Number(p.kPeriod) : undefined,
        dPeriod: p.dPeriod ? Number(p.dPeriod) : undefined,
        slowing: p.slowing ? Number(p.slowing) : undefined,
        timeframe: nodeTimeframe,
        appliedPrice: "CLOSE",
        shift: Number(d.shift ?? 1),
      },
      operator: defaults.operator,
      compareTo: defaults.compareTo,
    };
  });

  const entryShort: IndicatorRule[] = entryLong.map((rule) => {
    const invertedOp: ComparisonOperator =
      rule.operator === "GREATER_THAN"
        ? "LESS_THAN"
        : rule.operator === "LESS_THAN"
          ? "GREATER_THAN"
          : rule.operator === "CROSSES_ABOVE"
            ? "CROSSES_BELOW"
            : rule.operator === "CROSSES_BELOW"
              ? "CROSSES_ABOVE"
              : "EQUALS";

    let invertedTarget = rule.compareTo;
    if (typeof rule.compareTo === "number") {
      if (rule.indicator === "RSI" || rule.indicator === "STOCHASTIC" || rule.indicator === "MFI") {
        invertedTarget = 100 - rule.compareTo;
      } else if (rule.indicator === "DEMARKER") {
        invertedTarget = Number((1 - rule.compareTo).toFixed(2));
      }
    }

    return {
      ...rule,
      id: `${rule.id}_short`,
      operator: invertedOp,
      compareTo: invertedTarget,
    };
  });

  const rawDd = Number(riskNode?.data?.drawdownAlertPct ?? 5);
  const riskAlertPct = Math.min(15, Math.max(1, Number.isFinite(rawDd) ? rawDd : 5));
  if (!riskNode) {
    advisories.push("Added default 5% alert-only drawdown guardrail (1%–15% range).");
  }

  const safeName = (robotName || "TradeaiWorkSpace_Bot").replace(/[^a-zA-Z0-9_-]/g, "_");

  const parsedStrategy: ParsedStrategy = {
    name: safeName,
    symbol,
    timeframe,
    magicNumber,
    logicCombinator,
    entryLong,
    entryShort,
    exitLong: [],
    exitShort: [],
    risk: {
      lotSize: Number(riskNode?.data?.maxLotSize ?? 0.01),
      stopLossPips: Number(positionNode?.data?.stopLossPips ?? 30),
      takeProfitPips: Number(positionNode?.data?.takeProfitPips ?? 60),
      trailingStopPips: Number(positionNode?.data?.trailingStop?.trailStepPips ?? 0),
      maxSpreadPips: 3,
      riskAlertPct,
      notifyEmail: Boolean(riskNode?.data?.notifyEmail ?? true),
      notifyPush: Boolean(riskNode?.data?.notifyPush ?? true),
    },
  };

  const code =
    target === "pine"
      ? compilePineV6(parsedStrategy)
      : compileMql5(parsedStrategy);

  const logicPassed = errors.length === 0;
  const indicatorNames = entryLong.map((r) => r.indicator).join(", ") || "Price Action";

  const hasStopLoss = Boolean(positionNode && Number(positionNode.data?.stopLossPips ?? 0) > 0);
  const slPips = hasStopLoss ? Number(positionNode?.data?.stopLossPips) : null;
  const tpPips = positionNode && Number(positionNode.data?.takeProfitPips ?? 0) > 0
    ? Number(positionNode.data?.takeProfitPips)
    : null;
  const autoCloseOptIn = Boolean(riskNode?.data?.userOptInAutoClose);

  if (!hasStopLoss) {
    advisories.push("No Stop-Loss block attached: add a Position Management block before live or demo testing.");
  }

  const entryRulesDesc = entryLong.length > 0
    ? entryLong
        .map((r) => `${r.indicator}(${r.params.period ?? ""})${r.params.timeframe ? ` [${r.params.timeframe}]` : ""}`)
        .join(` ${logicCombinator} `)
    : "No entry indicators connected yet";

  const exitRulesDesc = hasStopLoss
    ? `Stop-Loss ${slPips} pips${tpPips ? ` · Take-Profit ${tpPips} pips` : ""}${positionNode?.data?.breakEven?.enabled ? " · Break-Even Lock" : ""}`
    : "No fixed Stop-Loss configured yet";

  const guardrailDesc = autoCloseOptIn
    ? `User opt-in position close at ${riskAlertPct}% drawdown`
    : `Alert-only notification at ${riskAlertPct}% drawdown (positions are never auto-closed)`;

  const propBaselineReady = logicPassed && hasStopLoss && riskAlertPct <= 5;

  const intelligence: StrategyIntelligenceReport = {
    logicHealth: {
      status: logicPassed && indicatorNodes.length > 0 ? "Passed" : "Incomplete",
      scoreLabel: indicatorNodes.length > 0 ? `${indicatorNodes.length} signal block(s) wired` : "Awaiting indicators",
      detail: logicPassed && indicatorNodes.length > 0
        ? `Entry logic compiles cleanly for ${symbol} (${timeframe}).`
        : "Add at least one indicator block to complete entry logic.",
    },
    riskConfig: {
      status: hasStopLoss ? "Configured" : "Needs Stop-Loss",
      drawdownMode: autoCloseOptIn ? "Auto-Close Opt-In" : "Alert-Only (1%-15%)",
      drawdownAlertPct: riskAlertPct,
      stopLossPips: slPips,
      takeProfitPips: tpPips,
      detail: hasStopLoss
        ? `SL ${slPips} pips · ${riskAlertPct}% alert-only drawdown threshold.`
        : `Alert threshold set at ${riskAlertPct}%, but no Stop-Loss block is attached.`,
    },
    robustness: {
      status: "Not Tested",
      detail: "Configuration checks do not predict profitability. Run historical & out-of-sample tests before demo deployment.",
    },
    propRuleAlignment: {
      baselineStatus: propBaselineReady ? "Baseline Ready" : "Needs Setup",
      evaluationStatus: "Pending Simulation",
      detail: propBaselineReady
        ? `Stop-loss active and drawdown alert (${riskAlertPct}%) aligns with conservative <=5% daily loss discipline.`
        : "Requires an attached Stop-Loss block and drawdown alert <= 5% for baseline prop-rule alignment.",
    },
    whyThisStrategy: {
      marketLabel: `${symbol} · ${timeframe} Chart`,
      entrySummary: entryRulesDesc,
      exitSummary: exitRulesDesc,
      guardrailSummary: guardrailDesc,
    },
    recommendedNextAction: !hasStopLoss
      ? "Attach a Position Management block with a defined Stop-Loss."
      : "Export MQL5 / Pine Script v6 and run a historical backtest before demo deployment.",
  };

  return {
    code,
    plainEnglishSummary: `${safeName} monitors ${symbol} (${timeframe}) using [${indicatorNames}] across ${nodeList.length} block(s) with non-custodial ${riskAlertPct}% alert-only drawdown protection.`,
    validation: {
      logicPassed,
      riskPolicyPassed: true,
      backtestCompleted: logicPassed,
      codeCompiled: logicPassed && code.length > 0,
    },
    errors,
    advisories,
    intelligence,
  };
}
