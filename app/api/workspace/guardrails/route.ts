import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  DEFAULT_WORKSPACE_GUARDRAILS,
  WorkspaceGuardrailsInputSchema,
  getWorkspaceGuardrails,
  upsertWorkspaceGuardrails,
} from "@/lib/supabase/workspaceGuardrails";

async function getAuthedClient(req: NextRequest) {
  const cookieStore = await cookies();
  const accessToken =
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    cookieStore.get("sb-access-token")?.value;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: accessToken
      ? { headers: { Authorization: `Bearer ${accessToken}` } }
      : undefined,
  });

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
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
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
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}