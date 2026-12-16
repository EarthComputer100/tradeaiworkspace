import { SYMBOL_SPECS, type MarketSymbol } from "./instruments";

export type Tool = "position" | "reward" | "drawdown" | "pip";
export type Field = [key: string, label: string, example: string];
export const inputs: Record<Tool, Field[]> = {
  position: [
    ["balance", "Balance (USD)", "10000"], ["risk", "Risk per trade (%)", "1"],
    ["stop", "Stop distance (price units)", "5"], ["price", "Reference price (USD)", "2750"],
    ["alert", "Drawdown threshold (%)", "5"],
  ],
  reward: [["entry", "Entry price", "100"], ["stop", "Stop price", "95"], ["target", "Target price", "110"]],
  drawdown: [["peak", "Peak equity (USD)", "10000"], ["current", "Current equity (USD)", "8000"]],
  pip: [["units", "Base currency units", "100000"], ["pip", "Pip size", "0.0001"],
    ["rate", "USD per unit of quote currency", "1"], ["move", "Move in pips", "25"]],
};

export function example(tool: Tool): Record<string,string> {
  return Object.fromEntries(inputs[tool].map(([key,,value]) => [key,value]));
}

// Integer decimal arithmetic prevents a boundary such as 0.29 lots losing a step.
const scale = BigInt(100000000);
function fixed(value: string) {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole || "0") * scale + BigInt(fraction.padEnd(8, "0"));
}
type Result = { error: string } | {
  headline: [string, string]; details: [string, string][]; size?: number;
};
const fmt = (v: number, digits = 2) => v !== 0 && Math.abs(v) < 10 ** -digits
  ? v.toPrecision(3) : v.toLocaleString("en-US", { maximumFractionDigits: digits });
const usd = (v: number) => "$" + (v > 0 && v < 0.01 ? v.toPrecision(3) :
  v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

export function calculate(tool: Tool, raw: Record<string,string>, symbol: MarketSymbol = "XAUUSD"): Result {
  const n: Record<string,number> = {};
  for (const [key,label] of inputs[tool]) {
    const value = raw[key]?.trim() ?? "";
    if (!/^\d*\.?\d{0,8}$/.test(value) || !(Number(value) > 0) || Number(value) > 1e12)
      return {error: `Enter a positive number up to 1 trillion with at most eight decimal places for ${label.toLowerCase()}.`};
    n[key] = Number(value);
  }
  if (tool === "drawdown") {
    if (n.current > n.peak) return {error:"Peak equity must be at least as high as current equity."};
    const loss = n.peak - n.current;
    return {headline:["Drawdown",fmt(loss/n.peak*100)+"%"],details:[
      ["Equity lost",usd(loss)],["Gain to recover",fmt(loss/n.current*100)+"%"],
      ["Recovery target",usd(n.peak)]]};
  }
  if (tool === "reward") {
    const risk = n.entry - n.stop, gain = n.target - n.entry;
    if (risk * gain <= 0) return {error:"Place the stop and target on opposite sides of the entry price."};
    const ratio = gain/risk;
    return {headline:["Reward per unit of risk",fmt(ratio)+"R"],details:[
      ["Direction",risk > 0 ? "Long":"Short"],["Risk distance",fmt(Math.abs(risk),8)],
      ["Reward distance",fmt(Math.abs(gain),8)],["Break-even win rate",fmt(100/(1+ratio))+"%"]]};
  }
  if (tool === "pip") {
    const quote = n.units*n.pip;
    return {headline:["Value per pip",usd(quote*n.rate)],details:[
      ["Pip in quote currency",fmt(quote,8)],["Value of move",usd(quote*n.rate*n.move)]]};
  }
  if (n.risk > 5) return {error:"Risk per trade must be above 0% and at most 5%."};
  if (n.alert < 1 || n.alert > 15) return {error:"Choose a drawdown threshold from 1% to 15%."};
  const spec = SYMBOL_SPECS[symbol];
  const perUnit = 1/spec.stepSize;
  const steps = fixed(raw.balance.trim()) * fixed(raw.risk.trim()) * BigInt(perUnit)
    / (scale * BigInt(100 * spec.unitValuePerMove) * fixed(raw.stop.trim()));
  if (steps > BigInt(Number.MAX_SAFE_INTEGER)) return {error:"Position exceeds calculator precision. Check the stop distance."};
  const size = Number(steps)/perUnit;
  return {size,headline:["Estimated position",fmt(size)+" "+spec.unitLabel],details:[
    ["Risk budget",usd(n.balance*n.risk/100)],["Loss at stop",usd(size*spec.unitValuePerMove*n.stop)],
    ["Notional exposure",usd(size*spec.unitValuePerMove*n.price)],["Drawdown amount",usd(n.balance*n.alert/100)]]};
}
