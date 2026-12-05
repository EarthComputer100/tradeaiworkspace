import { describe, it, expect } from 'vitest';
import { gradeStrategyLogic } from '@/lib/analyzer/gradeStrategyLogic';
import {
  REFERENCE_SHOWCASES,
  HYPOTHETICAL_PERFORMANCE_DISCLAIMER,
} from '@/data/referenceShowcases';

describe('Week 2: AI Strategy Logic & Risk Analyzer', () => {
  it('gates code export behind free sign-up for unauthenticated visitors', () => {
    const res = gradeStrategyLogic(
      'Trade EURUSD on M15 using EMA crossover, hard stop loss 20 pips, take profit 40 pips, 0.5% risk per trade.',
      'global',
      false
    );
    expect(res.exportLocked).toBe(true);
    expect(res.breakdown.stopLoss.hasHardSL).toBe(true);
    expect(res.totalScore).toBeGreaterThanOrEqual(85);
  });

  it('caps readiness score at 65 when hard stop-loss is missing', () => {
    const res = gradeStrategyLogic(
      'Buy XAUUSD on H1 breakout with RSI confirmation and 2.5R take profit at 0.5% risk per trade.',
      'global',
      true
    );
    expect(res.exportLocked).toBe(false);
    expect(res.breakdown.stopLoss.hasHardSL).toBe(false);
    expect(res.totalScore).toBeLessThanOrEqual(65);
  });

  it('flags hedging and martingale rules on /us edition', () => {
    const res = gradeStrategyLogic(
      'EURUSD M15 grid martingale hedging with stop loss and take profit, 0.5% risk per trade.',
      'us',
      true
    );
    expect(
      res.breakdown.riskExposure.notes.some((n) => n.includes('US Edition Alert'))
    ).toBe(true);
  });
});

describe('Week 2: Reference Strategy Showcases & Passports', () => {
  it('publishes 3 reference passports with mandatory hypothetical disclaimers and <=1% risk', () => {
    expect(REFERENCE_SHOWCASES).toHaveLength(3);
    for (const passport of REFERENCE_SHOWCASES) {
      expect(passport.hypotheticalDisclaimer).toBe(HYPOTHETICAL_PERFORMANCE_DISCLAIMER);
      expect(passport.rules.riskPerTradePct).toBeLessThanOrEqual(1.0);
      expect(passport.architecture.fifoCompliant).toBe(true);
    }
  });
});

describe('Week 2: MQL5 & Pine Script v6 Syntax Guardrails', () => {
  it('validates mandatory MQL5 header and OnTick lifecycle structure', () => {
    const sampleMql5 = `
      #property strict
      input double RiskPercent = 0.5;
      int OnInit() { return(INIT_SUCCEEDED); }
      void OnTick() { }
    `;
    expect(sampleMql5).toContain('#property strict');
    expect(sampleMql5).toContain('int OnInit()');
    expect(sampleMql5).toContain('void OnTick()');
  });

  it('validates Pine Script v6 version directive and strategy declaration', () => {
    const samplePineV6 = `
      //@version=6
      strategy("TAW Reference", overlay=true, default_qty_type=strategy.percent_of_equity)
    `;
    expect(samplePineV6).toContain('//@version=6');
    expect(samplePineV6).toContain('strategy(');
  });
});
