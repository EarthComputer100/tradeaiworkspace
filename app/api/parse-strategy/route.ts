import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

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

    const {
      url,
      promptText,
      imageBase64,
      imageMimeType,
      robotName,
      drawdownAlertPct,
      spreadGuard,
      sessionGuard,
    } = await req.json();

    const safeBotName =
      (robotName || "MyFirstBot_v1").replace(/[^a-zA-Z0-9_]/g, "_") ||
      "MyFirstBot_v1";
    const alertPct = Math.min(15, Math.max(1, Number(drawdownAlertPct) || 5));

    const contents: any[] = [
      {
        text: `You are an expert algorithmic trading engineer for TradeaiWorkspace LLC.
Extract a non-custodial trading strategy configuration from the user input AND generate clean, runnable starter source code for both TradingView Pine Script v6 and MetaTrader 5 (MQL5).

STRICT NON-CUSTODIAL & SAFETY RULES:
1. Never auto-close open positions on account drawdown. Always map drawdown protection to a notification/email alert threshold between 1% and 15% (default ${alertPct}%).
2. In pineCode: Start with //@version=6, use strategy("${safeBotName}", overlay=true, initial_capital=10000, default_qty_type=strategy.percent_of_equity, default_qty_value=1.0), implement the exact indicators and entry/exit conditions described by the user, and use strategy.entry() and strategy.exit() with stop/limit levels (never mix relative loss/profit and absolute stop/limit on the same exit side). Include inputs for drawdownAlertPct (${alertPct.toFixed(1)}), useSpreadGuard (${Boolean(spreadGuard)}), and useSessionGuard (${Boolean(sessionGuard)}).
3. In mql5Code: Include #property strict and #include <Trade/Trade.mqh>, create indicator handles in OnInit() and release them in OnDeinit(), check new bar execution, implement the exact entry/exit rules using CTrade (trade.Buy / trade.Sell with SL/TP), and include the alert-only drawdown SendNotification() check at ${alertPct.toFixed(1)}% without calling PositionClose().

Source URL: ${url || "None"}
Description: ${promptText || "None"}`,
      },
    ];

    if (imageBase64 && imageMimeType) {
      contents.push({
        inlineData: { data: imageBase64, mimeType: imageMimeType },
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
            targetSymbol: { type: Type.STRING },
            timeframe: { type: Type.STRING },
            entrySignal: { type: Type.STRING },
            exitRule: { type: Type.STRING },
            indicators: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            alertThresholdPct: { type: Type.NUMBER },
            pineCode: { type: Type.STRING },
            mql5Code: { type: Type.STRING },
          },
          required: [
            "targetSymbol",
            "timeframe",
            "entrySignal",
            "exitRule",
            "indicators",
            "alertThresholdPct",
            "pineCode",
            "mql5Code",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    parsed.alertThresholdPct = Math.min(
      15,
      Math.max(1, Number(parsed.alertThresholdPct) || alertPct)
    );

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    console.error("Parse strategy error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to parse strategy";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}