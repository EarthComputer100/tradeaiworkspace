"use client";
import Link from "next/link";
import {useState} from "react";
import {CreditCard, Users, Copy, ArrowUpRight} from "lucide-react";

type Summary={tier:string;status:string|null;monthly:number;topup:number;portal:boolean;code:string;confirmed:number;converted:number};
const names:Record<string,string>={free:"Free",starter_9:"Starter",pro_29:"Pro",advanced_99:"Enterprise"};

export default function Billing({summary:s,pending}:{summary:Summary;pending:boolean}){
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [invite,setInvite]=useState("");
  const [copied,setCopied]=useState(false);
  async function portal(){
    setBusy(true);setError("");
    try{
      const res=await fetch("/api/billing/portal",{method:"POST"});
      const data=await res.json();
      if(!res.ok){setError(data.error);return;}
      window.location.assign(data.url);
    }catch{setError("Unable to open billing. Use the link on your Paddle receipt.");}
    finally{setBusy(false);}
  }
  async function copy(){
    const url=new URL("/login",window.location.origin);
    url.searchParams.set("ref",s.code);
    setInvite(url.href);
    try{await navigator.clipboard.writeText(url.href);setCopied(true);}catch{setCopied(false);}
  }
  const primary="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-800 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-55";
  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900">
    <div className="mx-auto max-w-4xl space-y-7">
      <Link className="text-sm font-medium text-teal-800" href="/workspace">← Dashboard</Link>
      <h1 className="text-3xl font-semibold tracking-tight">Billing &amp; referrals</h1>
      {pending && <p role="status" className="rounded-xl bg-amber-50 p-4 text-amber-950">
        Checkout closed. Your balance updates after Paddle confirms payment. <a className="underline" href="/workspace/billing">Refresh balance</a>
      </p>}
      <section className="rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
        <div className="flex items-center gap-3 text-teal-200"><CreditCard size={21}/>Current plan</div>
        <h2 className="mt-3 text-3xl font-semibold">{names[s.tier]??"Plan unavailable"}</h2>
        {s.status && <p className="mt-1 text-sm text-slate-300">Subscription status · {s.status.replaceAll("_"," ")}</p>}
        <dl className="my-6 grid gap-5 border-y border-slate-700 py-5 sm:grid-cols-3">
          {[[ "Available credits",s.monthly+s.topup],["Monthly credits",s.monthly],["Starter and top-up credits",s.topup]].map(([title,value])=>
            <div key={title}><dt className="text-sm text-slate-300">{title}</dt><dd className="mt-1 text-2xl font-semibold">{value}</dd></div>)}
        </dl>
        <div className="flex flex-wrap gap-3">
          <Link href="/pricing" className="rounded-lg bg-teal-200 px-4 py-3 text-sm font-semibold text-slate-950">Plans &amp; credit packs</Link>
          {s.portal && <button disabled={busy} className={primary} onClick={portal}>{busy?"Opening…":"Manage in Paddle"}<ArrowUpRight size={16}/></button>}
        </div>
        {error && <p className="mt-3 text-amber-200" role="alert">{error}</p>}
        <p className="mt-4 text-sm text-slate-300">Monthly credits reset on paid renewal. Top-ups carry over. Use Paddle to view invoices or cancel a subscription.</p>
      </section>
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="flex items-center gap-3 text-xl font-semibold"><Users className="text-teal-700"/>Invite a friend</h2>
        <p className="text-sm text-slate-600">Share your link with new users. We count confirmed registrations and people with a paid subscription purchase. No rewards or payouts are issued.</p>
        <div className="flex flex-wrap gap-6"><span><b>{s.confirmed}</b> confirmed sign-ups</span><span><b>{s.converted}</b> paid conversions</span></div>
        <button className={primary} onClick={copy}><Copy size={16}/>{copied?"Link copied":"Copy invitation link"}</button>
        {invite && <input aria-label="Invitation link" readOnly value={invite} onFocus={e=>e.target.select()} className="block w-full rounded border border-slate-300 p-3 text-sm"/>}
      </section>
      <Link href="/contact" className="text-teal-800 underline">Billing support</Link>
    </div>
  </main>;
}
