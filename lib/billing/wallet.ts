import { createClient } from "@/lib/supabase/server";
import { ACTION_COST_CATALOG,hasTierAccess,type MeteredActionType } from "@/lib/credits-config";
import { admin } from "./paddle";

export async function walletFor(action:MeteredActionType) {
  const db=await createClient();
  const {data:{user}}=await db.auth.getUser();
  const fail=(error:string,status:number)=>Response.json({error},{status});
  if(!user) return fail("Sign in to use credits.",401);
  const {data,error}=await db.rpc("billing_summary");
  if(error||!data) return fail("Cannot verify your credit balance.",503);
  const spec=ACTION_COST_CATALOG[action];
  const tiers=["free","starter_9","pro_29","advanced_99"].filter(t=>hasTierAccess(t,spec.minTier));
  if(!tiers.includes(data.tier)) return fail("Plan upgrade required.",403);
  const cost=spec.creditCost;
  if(data.monthly+data.topup<cost) return fail("Insufficient workspace credits.",402);
  return async ()=>{
    const {data:remaining,error}=await admin().rpc("spend_wallet",{
      owner_id:user.id,cost,allowed_tiers:tiers,usage_action:action,
    });
    if(error) return fail("Unable to confirm credit deduction.",503);
    if(remaining===null) return fail("Your plan or balance has changed. Please refresh.",402);
    return {ok:true,creditsDeducted:cost,remainingCredits:remaining};
  };
}
