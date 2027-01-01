export type AssetCategory = "Metals" | "Forex" | "Indices" | "Crypto";

export interface FavoriteAssetItem {
  symbol: string;
  name: string;
  category: AssetCategory;
  note: string;
  sampleVotes: number;
}

export const TOP_10_FAVORITE_ASSETS: FavoriteAssetItem[] = [
  { symbol: "XAUUSD", name: "Gold / US Dollar", category: "Metals", note: "Core Arena asset • Daily, 1-3 days, 1-7 days", sampleVotes: 84 },
  { symbol: "EURUSD", name: "Euro / US Dollar", category: "Forex", note: "Highest global FX liquidity • London/NY", sampleVotes: 62 },
  { symbol: "GBPUSD", name: "British Pound / US Dollar", category: "Forex", note: "Active London/NY volatility", sampleVotes: 51 },
  { symbol: "USDJPY", name: "US Dollar / Japanese Yen", category: "Forex", note: "Key Asia/Tokyo session anchor", sampleVotes: 47 },
  { symbol: "NAS100", name: "US Tech 100 Index", category: "Indices", note: "Momentum index swings", sampleVotes: 44 },
  { symbol: "DE40", name: "Germany 40 Index", category: "Indices", note: "European session breakout flow", sampleVotes: 38 },
  { symbol: "US30", name: "US Wall Street 30", category: "Indices", note: "NY open trend structure", sampleVotes: 35 },
  { symbol: "BTCUSD", name: "Bitcoin / US Dollar", category: "Crypto", note: "24/7 digital asset research", sampleVotes: 33 },
  { symbol: "AUDUSD", name: "Australian Dollar / USD", category: "Forex", note: "Asia-Pacific & risk sentiment", sampleVotes: 27 },
  { symbol: "GBPJPY", name: "British Pound / Yen", category: "Forex", note: "High-range cross pair", sampleVotes: 24 },
];
