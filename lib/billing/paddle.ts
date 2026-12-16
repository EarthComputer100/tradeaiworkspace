import { createClient } from "@supabase/supabase-js";

export function admin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession:false, autoRefreshToken:false } });
}

export function product(price: unknown) {
  const catalog = [
    [process.env.NEXT_PUBLIC_PADDLE_PRICE_STARTER,"starter_9",120],
    [process.env.NEXT_PUBLIC_PADDLE_PRICE_PRO,"pro_29",450],
    [process.env.NEXT_PUBLIC_PADDLE_PRICE_ENTERPRISE ?? process.env.NEXT_PUBLIC_PADDLE_PRICE_ADVANCED,"advanced_99",1800],
    [process.env.NEXT_PUBLIC_PADDLE_PRICE_TOPUP_SMALL,null,60],
    [process.env.NEXT_PUBLIC_PADDLE_PRICE_TOPUP_STANDARD,null,220],
    [process.env.NEXT_PUBLIC_PADDLE_PRICE_TOPUP_BULK,null,650],
  ] as const;
  const matches=catalog.filter(([id])=>id && id===price && /^pri_[a-z0-9]+$/.test(id));
  if (matches.length!==1) return null;
  const [id,tier,credits]=matches[0];
  return {id,tier,credits};
}

export async function paddle<T>(path:string, body?:object): Promise<T> {
  if (process.env.NEXT_PUBLIC_STAGE === "demo" ||
    (process.env.NEXT_PUBLIC_STAGE !== "production" && process.env.NEXT_PUBLIC_PADDLE_ENV === "production"))
    throw new Error("Live billing unavailable");
  const key=process.env.PADDLE_API_KEY;
  if (!key) throw new Error("Billing unavailable");
  const host=process.env.NEXT_PUBLIC_PADDLE_ENV==="production"?"api.paddle.com":"sandbox-api.paddle.com";
  const response=await fetch("https://"+host+path,{
    method:body?"POST":"GET", cache:"no-store", signal:AbortSignal.timeout(12000),
    headers:{Authorization:"Bearer "+key,"Content-Type":"application/json","Paddle-Version":"1"},
    body:body ? JSON.stringify(body):undefined,
  });
  if(!response.ok) throw new Error("Provider request failed");
  return (await response.json()).data;
}
