import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Billing from "./Billing";

export const metadata={title:"Billing & referrals | TradeAI Workspace",robots:{index:false}};
export default async function Page({searchParams}:{searchParams:Promise<{checkout?:string}>}) {
  const db=await createClient();
  const {data:{user}}=await db.auth.getUser();
  if(!user) redirect("/login");
  const {data,error}=await db.rpc("billing_summary");
  if(error||!data) return <main className="p-10">
    <Link href="/workspace">← Dashboard</Link>
    <h1 className="mt-8 text-2xl font-semibold">Billing temporarily unavailable</h1>
    <p>We couldn’t verify your balance. Try again later or contact support with your Paddle receipt.</p>
    <Link className="text-teal-700 underline" href="/contact">Contact support</Link>
  </main>;
  return <Billing summary={data} pending={(await searchParams).checkout==="pending"}/>;
}
