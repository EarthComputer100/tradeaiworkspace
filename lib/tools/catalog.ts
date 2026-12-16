import type { Tool } from "./calculations";
export const catalog = {
  position: {
    slug:"xauusd-calculator", title:"XAUUSD position size calculator", name:"Position size",
    description:"Estimate gold lots, forex lots, shares or futures contracts from a USD balance, risk budget and stop distance.",
    method:"Divide the dollar risk budget by the stop distance times the contract multiplier. Round down to the nearest available size step.",
    example:"With $10,000 and 1% risk, the budget is $100. A $5 gold stop on a 100-ounce lot risks $500 per lot, giving 0.20 lots.",
    note:"Use a price difference for the stop. For EUR/USD, 25 pips is 0.0025. Verify contract size, minimum order and margin with your broker. This tool does not send alerts.",
  },
  reward: {
    slug:"risk-reward-calculator", title:"Risk/reward calculator", name:"Risk / reward",
    description:"Compare entry, stop and target prices for a long or short trade and estimate the break-even win rate.",
    method:"Divide the absolute distance to the target by the absolute distance to the stop. The break-even win rate is 100% divided by one plus this ratio.",
    example:"A long entry at 100 with a stop at 95 and a target at 110 risks 5 to gain 10. That gives 2R and a break-even win rate of 33.33% before costs.",
    note:"This assumes every outcome hits either the full target or the full stop. Partial exits, gaps and trading fees change the result.",
  },
  drawdown: {
    slug:"drawdown-calculator", title:"Drawdown recovery calculator", name:"Drawdown recovery",
    description:"Measure the decline from peak equity and the percentage gain needed to return to that peak.",
    method:"Subtract current equity from peak equity. Divide this loss by peak equity for drawdown and by current equity for the required recovery gain.",
    example:"A fall from $10,000 to $8,000 is a 20% drawdown. Regaining $2,000 on the smaller balance requires a 25% gain.",
    note:"Use comparable equity figures without deposits or withdrawals. This measures the current decline from a chosen peak. Maximum historical drawdown requires a full equity history.",
  },
  pip: {
    slug:"pip-value-calculator", title:"Forex pip value calculator", name:"Pip value",
    description:"Convert a forex move into US dollars using position units, pip size and a manual currency conversion rate.",
    method:"Multiply base currency units by pip size for the value of one pip in quote currency. Multiply by USD per unit of quote currency for the dollar value.",
    example:"For 100,000 EUR/USD units, a 0.0001 pip is $10. A 25-pip move is worth $250. For USD/JPY at 150, use 0.01 and approximately 0.00666667 USD per yen.",
    note:"The quote currency is the second currency in a pair. Use 1 when it is USD. Rates are manual examples and can change while a position is open.",
  },
} satisfies Record<Tool, Record<string,string>>;
export const tools = Object.keys(catalog) as Tool[];
export const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://tradeaiworkspace.com").replace(/\/+$/, "");
