import { ACTION_COST_CATALOG, type MeteredActionType } from "@/lib/credits-config";
import { walletFor } from "@/lib/billing/wallet";

export async function POST(request:Request) {
  const body=await request.json().catch(()=>null);
  if(typeof body?.actionType!=="string" || !Object.hasOwn(ACTION_COST_CATALOG,body.actionType))
    return Response.json({error:"Invalid action."},{status:400});
  const spend=await walletFor(body.actionType as MeteredActionType);
  if(spend instanceof Response) return spend;
  const result=await spend();
  return result instanceof Response ? result : Response.json(result);
}
