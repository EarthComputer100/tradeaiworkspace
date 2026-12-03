import { describe, it, expect } from 'vitest';
import { calculateUniversalPositionSize } from '../universalCalculator';

describe('Universal Position Sizing & Regional Compliance Engine', () => {
 it('calculates exact micro-lots for XAUUSD (Global) at 1% risk', () => {
 const result = calculateUniversalPositionSize({
 symbol: 'XAUUSD',
 browsingEdition: 'GLOBAL',
 verifiedCountryCode: 'TH',
 accountBalance: 10000,
 riskPercent: 1.0, // $100 risk
 stopLossDistance: 5.00, // 500 ticks ($0.01) * $1.00 = $500 risk per 1.00 lot
 drawdownAlertPercent: 5, // $500 informational alert
 });

 expect(result.allowedForExport).toBe(true);
 expect(result.dollarRiskAmount).toBe(100);
 expect(result.calculatedSize).toBe(0.2); // 0.20 lots
 expect(result.unitLabel).toBe('lots');
 expect(result.drawdownAlertDollarDrop).toBe(500);
 });

 it('rounds down to whole contracts for MGC (US Micro Gold Futures)', () => {
 const result = calculateUniversalPositionSize({
 symbol: 'MGC',
 browsingEdition: 'US',
 verifiedCountryCode: 'US',
 accountBalance: 10000,
 riskPercent: 1.0, // $100 risk
 stopLossDistance: 4.00, // 40 ticks ($0.10) * $1.00 = $40 risk per contract -> 2.5 raw -> 2 contracts
 drawdownAlertPercent: 5,
 });

 expect(result.allowedForExport).toBe(true);
 expect(result.calculatedSize).toBe(2);
 expect(result.unitLabel).toBe('contracts');
 expect(result.requiresCmeDataLicenseWarning).toBe(true);
 });

 it('defaults to restricted export when country of residence is unverified', () => {
 const result = calculateUniversalPositionSize({
 symbol: 'EURUSD',
 browsingEdition: 'US',
 verifiedCountryCode: null,
 accountBalance: 25000,
 riskPercent: 0.5,
 stopLossDistance: 0.0025,
 drawdownAlertPercent: 10,
 });

 expect(result.allowedForExport).toBe(false);
 expect(result.restrictionReason).toContain('verify country of residence');
 expect(result.calculatedSize).toBe(0.5); // Calculator preview still works
 });

 it('blocks US-verified residents from exporting XAUUSD CFD even when browsing /global', () => {
 const result = calculateUniversalPositionSize({
 symbol: 'XAUUSD',
 browsingEdition: 'GLOBAL',
 verifiedCountryCode: 'US',
 accountBalance: 10000,
 riskPercent: 1.0,
 stopLossDistance: 5.00,
 drawdownAlertPercent: 5,
 });

 expect(result.allowedForExport).toBe(false);
 expect(result.restrictionReason).toContain('restricted in your verified jurisdiction');
 });
});