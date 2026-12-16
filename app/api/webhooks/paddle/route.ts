import {createHmac,timingSafeEqual} from "node:crypto";
import {z} from "zod";
import {admin,product} from "@/lib/billing/paddle";

export const runtime="nodejs";
function verifiedBody(body:string,header:string,secret:string) {
  const fields=header.split(";").map(v=>v.trim());
  const ts=fields.find(v=>/^ts=\d+$/.test(v))?.slice(3);
  if(!secret || !ts || Math.abs(Date.now()/1000-Number(ts))>300) return false;
  const digest=createHmac("sha256",secret).update(ts+":"+body).digest();
  return fields.some(v=>/^h1=[a-f0-9]{64}$/i.test(v)&&timingSafeEqual(digest,Buffer.from(v.slice(3),"hex")));
}
const envelope=z.object({
  event_id:z.string().min(1),event_type:z.string(),occurred_at:z.iso.datetime({offset:true}),
  data:z.object({
    id:z.string().min(1),transaction_id:z.string().nullish(),customer_id:z.string().nullish(),
    subscription_id:z.string().nullish(),status:z.string().nullish(),origin:z.string().nullish(),
    action:z.string().nullish(),type:z.string().nullish(),
    items:z.array(z.object({price:z.object({id:z.string()}).nullish(),price_id:z.string().nullish(),quantity:z.number().optional()})).optional(),
    details:z.object({totals:z.object({grand_total:z.string()})}).nullish(),
  }),
});
const subscriptions=["subscription.created","subscription.updated","subscription.activated","subscription.canceled",
  "subscription.paused","subscription.resumed","subscription.past_due","subscription.trialing"];
export async function POST(req:Request) {
  const raw=await req.text();
  if(!verifiedBody(raw,req.headers.get("paddle-signature")??"",process.env.PADDLE_WEBHOOK_SECRET??""))
    return Response.json({error:"Invalid signature"},{status:401});
  if(process.env.NEXT_PUBLIC_STAGE==="demo" || (process.env.NEXT_PUBLIC_STAGE!=="production" && process.env.NEXT_PUBLIC_PADDLE_ENV!=="sandbox")) return Response.json({error:"Disabled"},{status:503});
  const ok=()=>Response.json({received:true});
  const retry=()=>Response.json({error:"Billing event needs reconciliation"},{status:503});
  let json;
  try {json=JSON.parse(raw);} catch {return Response.json({error:"Malformed event"},{status:400});}
  const type=json?.event_type;
  const sub=subscriptions.includes(type);
  const adjustment=type==="adjustment.created" || type==="adjustment.updated";
  if(!sub && !adjustment && type!=="transaction.completed") return ok();
  const parsed=envelope.safeParse(json);
  if(!parsed.success) return retry();
  const {data:d,event_id,occurred_at}=parsed.data;
  if(adjustment && (d.status!=="approved" || !["refund","chargeback"].includes(d.action??""))) return ok();
  if(type==="transaction.completed" && ["subscription_update","subscription_charge","subscription_payment_method_change"].includes(d.origin??"")) return ok();
  const item=d.items?.[0];
  const entry=product(item?.price?.id??item?.price_id);
  if(!adjustment && (!d.customer_id || !entry || d.items?.length!==1 || item?.quantity!==1)) return retry();
  if(sub && (!entry?.tier || !["active","paused","canceled","past_due","trialing"].includes(d.status??""))) return retry();
  if(type==="transaction.completed") {
    if(d.status!=="completed" || !d.details?.totals.grand_total.match(/^\d+$/)) return retry();
    if(Number(d.details.totals.grand_total)===0) return ok();
    if(!!entry?.tier!==!!d.subscription_id) return retry();
  }
  try {
    const {error}=await admin().rpc("apply_paddle_event",{event_data:{
      event_id,occurred_at,kind:sub?"state":adjustment?(d.type==="full"?"reverse":"review"):"payment",
      transaction_id:sub||adjustment?d.transaction_id:d.id,subscription_id:sub?d.id:d.subscription_id,
      customer_id:d.customer_id,price_id:entry?.id,tier:entry?.tier,credits:entry?.credits,status:d.status,
    }});
    if(error) return retry();
    return ok();
  } catch {return retry();}
}
