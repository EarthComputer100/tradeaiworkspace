import { INSTRUMENT_REGISTRY } from "@/config/instruments";

export interface ExportPolicyResult {
  country: string;
  edition: "US" | "GLOBAL";
  pineOnly: boolean;
  alertOnlyDrawdown: true;
}

export function exportPolicy(
  country: unknown,
  symbol: unknown
): ExportPolicyResult | null {
  if (typeof country !== "string" || !/^[A-Z]{2}$/.test(country)) return null;
  if (typeof symbol !== "string") return null;

  const normalizedSymbol = symbol.trim().toUpperCase();
  if (!Object.hasOwn(INSTRUMENT_REGISTRY, normalizedSymbol)) return null;

  const approved = (process.env.TAW_EXPORT_COUNTRIES ?? "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

  if (approved.length === 0 || !approved.includes(country)) return null;

  const edition: "US" | "GLOBAL" = country === "US" ? "US" : "GLOBAL";
  const spec = INSTRUMENT_REGISTRY[normalizedSymbol];

  if (!Array.isArray(spec.regionsAllowed) || !spec.regionsAllowed.includes(edition)) {
    return null;
  }

  const isMicroFutures = spec.category === "US Micro-Futures";
  if (edition === "US" && !isMicroFutures && spec.category !== "Forex Majors") {
    return null;
  }

  return {
    country,
    edition,
    pineOnly: edition === "US" || isMicroFutures,
    alertOnlyDrawdown: true,
  };
}
