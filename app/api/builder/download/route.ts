import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

export async function POST(request: Request) {
  const db = await createClient();
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user) return Response.json({ error: "Sign in to download source." }, { status: 401 });
  const input = z.object({requestId:z.string().uuid()}).safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({error:"Invalid download request."},{status:400});
  const {data, error: problem} = await db.rpc("reserve_builder_download", {request_key:input.data.requestId});
  if (!problem && data === false) return Response.json({error:"Monthly builder download limit reached. Review your plan in Billing."},{status:429});
  if (problem || data !== true) return Response.json({error:"Unable to check downloads. Retry in a moment."},{status:503});
  return Response.json({allowed:true});
}
