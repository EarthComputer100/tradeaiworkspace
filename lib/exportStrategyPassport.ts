import { StrategyPassport } from '@/data/referenceShowcases';

export function downloadStrategyPassport(passport: StrategyPassport): void {
  const payload = JSON.stringify(passport, null, 2);
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${passport.passportId}_${passport.instrument.symbol}_Passport.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}