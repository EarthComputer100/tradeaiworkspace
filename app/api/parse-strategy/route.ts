import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { ParsedStrategySchema, type ParsedStrategy } from "@/types/strategy";
import type { Node, Edge } from "@xyflow/react";

function buildReactFlowGraph(strategy: ParsedStrategy): {
  nodes: Node[];
  edges: Edge[];
} {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // 1. Source / Context Node
  nodes.push({
    id: "node-context",
    type: "default",
    position: { x: 40, y: 160 },
    data: {
      label: `${strategy.symbol} (${strategy.timeframe}) | Combinator: ${strategy.logicCombinator}`,
      category: "CONTEXT",
    },
  });

  // 2. Entry Condition Nodes (Long & Short)
  const entryRules = [
    ...strategy.entryLong.map((r) => ({ ...r, side: "BUY" as const })),
    ...strategy.entryShort.map((r) => ({ ...r, side: "SELL" as const })),
  ];

  entryRules.forEach((rule, idx) => {
    const nodeId = `node-entry-${rule.id || idx + 1}`;
    const targetText =
      typeof rule.compareTo === "number"
        ? String(rule.compareTo)
        : rule.compareTo.source;

    nodes.push({
      id: nodeId,
      type: "default",
      position: rule.position ?? { x: 340, y: 60 + idx * 120 },
      data: {
        label: `[${rule.side}] ${rule.indicator}(${rule.params.period}) ${rule.operator} ${targetText}`,
        category: "ENTRY",
        rule,
      },
    });

    edges.push({
      id: `edge-ctx-${nodeId}`,
      source: "node-context",
      target: nodeId,
      animated: true,
    });

    edges.push({
      id: `edge-${nodeId}-signal`,
      source: nodeId,
      target: "node-signal",
      animated: true,
    });
  });

  // 3. Signal Execution Node
  nodes.push({
    id: "node-signal",
    type: "default",
    position: { x: 680, y: 160 },
    data: {
      label: `Execute Signal (${strategy.logicCombinator}) | Lot: ${strategy.risk.lotSize}`,
      category: "SIGNAL",
    },
  });

  // 4. Exit & SL/TP Node
  nodes.push({
    id: "node-exit",
    type: "default",
    position: { x: 1000, y: 80 },
    data: {
      label: `SL: ${strategy.risk.stopLossPips} pips | TP: ${strategy.risk.takeProfitPips} pips`,
      category: "EXIT",
    },
  });
  edges.push({
    id: "edge-signal-exit",
    source: "node-signal",
    target: "node-exit",
  });

  // 5. Non-Custodial 1%–15% Drawdown Guard Node (Alert-Only, Never Auto-Close)
  nodes.push({
    id: "node-risk-guard",
    type: "default",
    position: { x: 1000, y: 240 },
    data: {
      label: `Non-Custodial Drawdown Guard: ${strategy.risk.riskAlertPct}% (Alert & Pause New Entries Only)`,
      category: "RISK_GUARD",
      forceCloseOpenPositions: false,
    },
  });
  edges.push({
    id: "edge-signal-guard",
    source: "node-signal",
    target: "node-risk-guard",
  });

  return { nodes, edges };
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing in .env.local" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: "v1beta" },
    });

    const body = await req.json();
    const userPrompt = body.prompt || body.promptText || "";
    const url = body.url || "";
    const alertPct = Math.min(
      15,
      Math.max(1, Number(body.drawdownAlertPct) || 5)
    );

    const ruleSchema = {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        label: { type: Type.STRING },
        indicator: {
          type: Type.STRING,
          enum: [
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
          ],
        },
        params: {
          type: Type.OBJECT,
          properties: {
            period: { type: Type.INTEGER },
            appliedPrice: {
              type: Type.STRING,
              enum: ["CLOSE", "OPEN", "HIGH", "LOW", "MEDIAN", "TYPICAL"],
            },
            shift: { type: Type.INTEGER },
          },
          required: ["period"],
        },
        operator: {
          type: Type.STRING,
          enum: [
            "CROSSES_ABOVE",
            "CROSSES_BELOW",
            "GREATER_THAN",
            "LESS_THAN",
            "EQUALS",
          ],
        },
        compareToNumber: { type: Type.NUMBER },
        compareToSource: {
          type: Type.STRING,
          enum: [
            "NONE",
            "PRICE_CLOSE",
            "PRICE_OPEN",
            "PRICE_HIGH",
            "PRICE_LOW",
            "EMA",
            "SMA",
            "BBANDS_UPPER",
            "BBANDS_MIDDLE",
            "BBANDS_LOWER",
            "MACD_MAIN",
            "MACD_SIGNAL",
            "ICHIMOKU_TENKAN",
            "ICHIMOKU_KIJUN",
          ],
        },
        compareToPeriod: { type: Type.INTEGER },
      },
      required: ["id", "indicator", "params", "operator", "compareToSource"],
    };

    const contents: Array<Record<string, unknown>> = [
      {
        text: `Extract a structured trading strategy matching ParsedStrategySchema.
Rules:
- Use shift: 1 on closed bars to prevent repainting.
- Clamp riskAlertPct strictly between 1 and 15 (default ${alertPct}). Never auto-close open positions on drawdown.
- If the user's description is vague and lacks clear mechanical indicator conditions, leave entryLong and entryShort empty so it is flagged as a draft.
- When comparing an indicator to another indicator or price (e.g., EMA 20 crosses EMA 50), set compareToSource to "EMA" and compareToPeriod to 50. When comparing to a fixed number (e.g., RSI < 70), set compareToSource to "NONE" and compareToNumber to 70.

Source URL: ${url || "None"}
Strategy Description: ${userPrompt}`,
      },
    ];

    if (body.imageBase64 && body.imageMimeType) {
      contents.push({
        inlineData: { data: body.imageBase64, mimeType: body.imageMimeType },
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            symbol: { type: Type.STRING },
            timeframe: {
              type: Type.STRING,
              enum: ["M1", "M5", "M15", "M30", "H1", "H4", "D1", "W1"],
            },
            logicCombinator: { type: Type.STRING, enum: ["AND", "OR"] },
            entryLong: { type: Type.ARRAY, items: ruleSchema },
            entryShort: { type: Type.ARRAY, items: ruleSchema },
            exitLong: { type: Type.ARRAY, items: ruleSchema },
            exitShort: { type: Type.ARRAY, items: ruleSchema },
            risk: {
              type: Type.OBJECT,
              properties: {
                lotSize: { type: Type.NUMBER },
                takeProfitPips: { type: Type.NUMBER },
                stopLossPips: { type: Type.NUMBER },
                trailingStopPips: { type: Type.NUMBER },
                maxSpreadPips: { type: Type.NUMBER },
                riskAlertPct: { type: Type.NUMBER },
                notifyEmail: { type: Type.BOOLEAN },
                notifyPush: { type: Type.BOOLEAN },
              },
              required: ["takeProfitPips", "stopLossPips", "riskAlertPct"],
            },
          },
          required: [
            "name",
            "symbol",
            "timeframe",
            "logicCombinator",
            "entryLong",
            "entryShort",
            "risk",
          ],
        },
      },
    });

    const raw = JSON.parse(response.text || "{}");

    const normalizeRules = (rules: Array<Record<string, unknown>> = []) =>
      rules.map((r, i) => ({
        id: String(r.id || `rule-${i + 1}`),
        label: r.label ? String(r.label) : undefined,
        indicator: r.indicator,
        params: r.params,
        operator: r.operator,
        compareTo:
          r.compareToSource && r.compareToSource !== "NONE"
            ? {
                source: r.compareToSource,
                params: r.compareToPeriod
                  ? { period: Number(r.compareToPeriod) }
                  : undefined,
              }
            : Number(r.compareToNumber ?? 50),
      }));

    const candidate = {
      ...raw,
      entryLong: normalizeRules(raw.entryLong),
      entryShort: normalizeRules(raw.entryShort),
      exitLong: normalizeRules(raw.exitLong),
      exitShort: normalizeRules(raw.exitShort),
      risk: {
        ...raw.risk,
        riskAlertPct: Math.min(
          15,
          Math.max(1, Number(raw.risk?.riskAlertPct) || alertPct)
        ),
      },
    };

    const validated = ParsedStrategySchema.safeParse(candidate);
    if (!validated.success) {
      return NextResponse.json(
        {
          error: "Strategy failed schema validation",
          details: validated.error.issues,
        },
        { status: 422 }
      );
    }

    const strategy = validated.data;
    const hasEntryRules =
      strategy.entryLong.length > 0 || strategy.entryShort.length > 0;
    const { nodes, edges } = buildReactFlowGraph(strategy);

    return NextResponse.json({
      strategy,
      nodes,
      edges,
      readinessStatus: hasEntryRules ? "VERIFIED_COMPLETE" : "CONCEPT_DRAFT",
      canCompileCode: hasEntryRules,
    });
  } catch (err: unknown) {
    console.error("Parse strategy error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to parse strategy";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}