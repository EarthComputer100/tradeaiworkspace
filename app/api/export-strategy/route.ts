import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { exportStrategy } from "@/lib/compilers/exportStrategy";
import { ZodError } from "zod";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { strategy } = body;
    const riskAversionEnabled =
      typeof body?.riskAversionEnabled === "boolean"
        ? body.riskAversionEnabled
        : true;
    const adxHistory =
      body?.adxHistory && typeof body.adxHistory === "object"
        ? body.adxHistory
        : undefined;
    const advancedConfig =
      body?.advancedConfig && typeof body.advancedConfig === "object"
        ? body.advancedConfig
        : undefined;

    if (!strategy) {
      return NextResponse.json(
        { error: "Missing strategy payload" },
        { status: 400 }
      );
    }

    const bundle = exportStrategy(strategy, {
      riskAversionEnabled,
      adxHistory,
      advancedConfig,
    });

    return NextResponse.json({
      strategyName: bundle.strategyName,
      mql5Filename: bundle.mql5Filename,
      mql5Code: bundle.mql5Code,
      pineFilename: bundle.pineFilename,
      pineCode: bundle.pineCode,
      validatedSpec: bundle.validatedSpec,
      riskAversionEnabled: bundle.riskAversionEnabled,
      calibratedAdx: bundle.calibratedAdx,
      advancedConfig: bundle.advancedConfig,
    });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid strategy configuration", details: error.issues },
        { status: 422 }
      );
    }

    console.error("Error exporting strategy:", error);
    const message =
      error instanceof Error ? error.message : "Failed to compile strategy";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}