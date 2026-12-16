import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const demo = process.env.NEXT_PUBLIC_STAGE === "demo" && typeof window !== "undefined";
  return createBrowserClient(
    demo ? window.location.origin + "/sample" : url,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    demo ? {cookieOptions:{name:"sb-127-auth-token"}} : {}
  );
}
