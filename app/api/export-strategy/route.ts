import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createClient } from "@/utils/supabase/server";
import { exportPolicy } from "@/lib/exportPolicy";
import { logExport } from "@/lib/exportActivity";
import { ParsedStrategySchema } from "@/types/strategy";
import { compilePineV6 } from "@/lib/compilers/compilePineV6";
import { compileMql5 } from "@/lib/compilers/compileMql5";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || user.is_anonymous) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || !body.strategy) {
      return NextResponse.json(
        { error: "Missing strategy payload" },
        { status: 400 }
      );
    }

    const validatedSpec = ParsedStrategySchema.parse(body.strategy);
    const verifiedCountry = user.app_metadata?.taw_verified_country;
    const policy = exportPolicy(verifiedCountry, validatedSpec.symbol);

    if (!policy) {
      return NextResponse.json(
        { error: "Export unavailable for this account or instrument" },
        { status: 403 }
      );
    }

    if (
      body.browsingEdition !== undefined &&
      body.browsingEdition !== policy.edition
    ) {
      return NextResponse.json(
        {
          error: "Browsing edition does not match verified account eligibility",
          requiredEdition: policy.edition,
        },
        { status: 403 }
      );
    }

    const riskAversionEnabled =
      typeof body.riskAversionEnabled === "boolean"
        ? body.riskAversionEnabled
        : true;

    const drawdownAlertPercent =
      typeof body.drawdownAlertPercent === "number" &&
      Number.isFinite(body.drawdownAlertPercent)
        ? Math.min(15, Math.max(1, body.drawdownAlertPercent))
        : 5;

    const base =
      validatedSpec.name
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, "_")
        .replace(/^_+|_+$/g, "") || "TradeaiWorkSpace_EA";

    const options = {
      riskAversionEnabled,
      drawdownAlertPercent,
      alertOnlyDrawdown: policy.alertOnlyDrawdown,
    };

    // Server-side IP gate: verify subscription tier before compiling/returning source code
    const { data: wallet } = await supabase
      .from("credit_wallets")
      .select("subscription_tier")
      .eq("user_id", user.id)
      .maybeSingle();

    const userTier = wallet?.subscription_tier ?? "free";
    if (userTier === "free") {
      return NextResponse.json(
        {
          error: "Code export requires a paid plan. Upgrade in Billing to export Pine Script v6 or MQL5.",
          requiredTier: "pro_29",
        },
        { status: 403 }
      );
    }

    const canExportRawMql5 = userTier === "advanced_99";
    const pineCode = compilePineV6(validatedSpec, options);
    const mql5Payload = policy.pineOnly || !canExportRawMql5
      ? {}
      : {
          mql5Filename: `${base}.mq5`,
          mql5Code: compileMql5(validatedSpec, options),
        };

    // Non-blocking audit log so telemetry hiccups never fail a valid export
    try {
      await logExport(user.id);
    } catch {
      // Keep export succeeding; surface via server logs/monitoring
    }

    return NextResponse.json({
      strategyName: validatedSpec.name,
      validatedSpec,
      edition: policy.edition,
      pineOnly: policy.pineOnly,
      alertOnlyDrawdown: policy.alertOnlyDrawdown,
      drawdownAlertPercent,
      riskAversionEnabled,
      pineFilename: `${base}_v6.pine`,
      pineCode,
      ...mql5Payload,
    });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid strategy configuration", details: error.issues },
        { status: 422 }
      );
    }

    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
