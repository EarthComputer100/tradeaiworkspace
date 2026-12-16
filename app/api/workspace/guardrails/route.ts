import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createClient as sessionClient } from "@/utils/supabase/server";
import {
  DEFAULT_WORKSPACE_GUARDRAILS,
  WorkspaceGuardrailsInputSchema,
  getWorkspaceGuardrails,
  upsertWorkspaceGuardrails,
} from "@/lib/supabase/workspaceGuardrails";

async function getAuthedClient(req: NextRequest) {
  const accessToken = req.headers.get("authorization")?.match(/^Bearer +(.+)$/i)?.[1];
  const supabase = accessToken ? createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${accessToken}` } } }
  ) : await sessionClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(accessToken);

  if (error || !user) {
    return { supabase: null, user: null };
  }

  return { supabase, user };
}

export async function GET(req: NextRequest) {
  try {
    const { supabase, user } = await getAuthedClient(req);
    if (!supabase || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const row = await getWorkspaceGuardrails(supabase, user.id);
    return NextResponse.json({
      guardrails: row ?? { user_id: user.id, ...DEFAULT_WORKSPACE_GUARDRAILS },
      isPersisted: Boolean(row),
    });
  } catch {
    const message = "Guardrail settings are temporarily unavailable.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { supabase, user } = await getAuthedClient(req);
    if (!supabase || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const parsed = WorkspaceGuardrailsInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid guardrails payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const saved = await upsertWorkspaceGuardrails(supabase, user.id, parsed.data);
    return NextResponse.json({ guardrails: saved }, { status: 200 });
  } catch {
    const message = "Guardrail settings are temporarily unavailable.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}