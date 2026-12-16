import { createClient } from "@/lib/supabase/server";
import { admin, paddle, product } from "@/lib/billing/paddle";

const fail=(error:string,status:number)=>Response.json({error},{status});
export async function POST(request:Request) {
  try {
    const db=await createClient();
    const {data:{user}}=await db.auth.getUser();
    if (!user) return fail("Sign in before checkout.",401);
    if (!user.email_confirmed_at || !user.email) return fail("Confirm your email before checkout.",403);
    if (process.env.NEXT_PUBLIC_CHECKOUT_ENABLED !== "true" || process.env.NEXT_PUBLIC_STAGE === "demo")
      return fail("Checkout is disabled.",503);
    const input=await request.json().catch(()=>null);
    const item=product(input?.priceId);
    if (!item) return fail("Unknown or unconfigured price.",400);
    if (!process.env.PADDLE_WEBHOOK_SECRET || !process.env.PADDLE_API_KEY) return fail("Billing is not configured.",503);
    const service=admin();
    const {data:wallet,error}=await service.from("credit_wallets")
      .select("subscription_tier,paddle_customer_id,paddle_subscription_id,billing_status").eq("user_id",user.id).maybeSingle();
    if (error) return fail("Cannot confirm billing status.",503);
    if(item.tier && wallet && (wallet.subscription_tier!=="free" ||
      (wallet.paddle_subscription_id && wallet.billing_status!=="canceled"))) {
      return fail("Manage your existing subscription in Plans & billing.",409);
    }
    // Reserve one checkout per account, then bind the provider ID before returning it.
    const kind=item.tier?"subscription":"topup";
    const {data:lease,error:reserve}=await service.rpc("reserve_checkout",{
      owner_id:user.id, purchase_kind:kind, price:item.id,
    });
    if(reserve) return fail("Could not prepare checkout.",503);
    if(!lease) return fail("Another checkout is pending. Finish it or try again later.",409);
    if(lease.transaction_id) return Response.json({transactionId:lease.transaction_id});
    const tx=await paddle<{id:string}>("/transactions",{
      items:[{price_id:item.id,quantity:1}],collection_mode:"automatic",
      ...(wallet?.paddle_customer_id?{customer_id:wallet.paddle_customer_id}:{}),
    });
    if(!/^txn_[a-z0-9]+$/.test(tx.id)) throw new Error();
    const saved=await service.from("billing_checkouts").update({transaction_id:tx.id})
      .eq("id",lease.id).is("transaction_id",null).select("id").single();
    if(saved.error) throw new Error();
    return Response.json({transactionId:tx.id});
  } catch {return fail("Checkout unavailable. No plan change was applied.",503);}
}
