import { createClient } from "@/lib/supabase/server";
import { admin, paddle } from "@/lib/billing/paddle";

export async function POST() {
  try {
    const db=await createClient();
    const {data:{user}}=await db.auth.getUser();
    if(!user?.email || !user.email_confirmed_at) return Response.json({error:"Sign in with a confirmed email."},{status:401});
    const {data,error}=await admin().from("credit_wallets").select("paddle_customer_id").eq("user_id",user.id).single();
    const id=data?.paddle_customer_id;
    if(error || !id || !/^ctm_[a-z0-9]+$/.test(id)) return Response.json({error:"No Paddle customer linked."},{status:404});
    const customer=await paddle<{email:string}>("/customers/"+id);
    if(customer.email.toLowerCase()!==user.email.toLowerCase()) {
      return Response.json({error:"Billing email differs. Use the portal link on your Paddle receipt."},{status:403});
    }
    const session=await paddle<{urls:{general:{overview:string}}}>("/customers/"+id+"/portal-sessions",{});
    const url=new URL(session.urls.general.overview);
    if(url.protocol!=="https:" || !url.hostname.endsWith(".paddle.com")) throw new Error();
    return Response.json({url:url.href},{headers:{"Cache-Control":"private, no-store"}});
  } catch {return Response.json({error:"Portal unavailable. Use your Paddle receipt link."},{status:503});}
}
