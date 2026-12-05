import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const DispatchAlertSchema = z.object({
  workspaceId: z.string().min(1),
  strategyName: z.string().min(1),
  symbol: z.string().min(1),
  currentDrawdownPct: z.number().min(0).max(100),
  thresholdPct: z.number().min(1).max(15),
  telegramChatId: z.string().optional(),
  email: z.string().email().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = DispatchAlertSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid alert payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      workspaceId,
      strategyName,
      symbol,
      currentDrawdownPct,
      thresholdPct,
      telegramChatId,
      email,
    } = parsed.data;

    if (currentDrawdownPct < thresholdPct) {
      return NextResponse.json({
        dispatched: false,
        reason: `Drawdown (${currentDrawdownPct}%) is below configured ${thresholdPct}% alert threshold.`,
      });
    }

    const alertText = [
      `[TradeaiWorkSpace Risk Monitor]`,
      `Strategy: ${strategyName} (${symbol})`,
      `Telemetry Drawdown: ${currentDrawdownPct.toFixed(2)}% (Alert Threshold: ${thresholdPct}%)`,
      `Workspace: ${workspaceId}`,
      `Note: Informational telemetry alert only. TradeaiWorkSpace does not execute, modify, or close broker orders.`,
    ].join('\n');

    const deliveries: { channel: string; status: 'sent' | 'skipped' | 'failed'; detail?: string }[] = [];

    // 1. Telegram Bot Dispatch
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (telegramChatId && botToken) {
      const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: alertText,
        }),
      });
      deliveries.push({
        channel: 'telegram',
        status: tgRes.ok ? 'sent' : 'failed',
        detail: tgRes.ok ? undefined : `HTTP ${tgRes.status}`,
      });
    } else if (telegramChatId) {
      deliveries.push({
        channel: 'telegram',
        status: 'skipped',
        detail: 'TELEGRAM_BOT_TOKEN not configured in environment',
      });
    }

    // 2. Email Dispatch (Resend API)
    const resendKey = process.env.RESEND_API_KEY;
    if (email && resendKey) {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.ALERT_FROM_EMAIL || 'alerts@tradeaiworkspace.com',
          to: [email],
          subject: `[Risk Alert] ${strategyName} reached ${currentDrawdownPct.toFixed(1)}% drawdown`,
          text: alertText,
        }),
      });
      deliveries.push({
        channel: 'email',
        status: emailRes.ok ? 'sent' : 'failed',
        detail: emailRes.ok ? undefined : `HTTP ${emailRes.status}`,
      });
    } else if (email) {
      deliveries.push({
        channel: 'email',
        status: 'skipped',
        detail: 'RESEND_API_KEY not configured in environment',
      });
    }

    return NextResponse.json({
      dispatched: true,
      timestamp: new Date().toISOString(),
      deliveries,
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to process alert dispatch', message: err instanceof Error ? err.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
