"use client";

import { useState } from "react";
import { initializePaddle } from "@paddle/paddle-js";

function startPaddle() {
  return initializePaddle({
    environment:process.env.NEXT_PUBLIC_PADDLE_ENV==="production"?"production":"sandbox",
    token:process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN!,

  });
}
let client: ReturnType<typeof startPaddle> | undefined;

export function PaddleCheckoutButton({priceId,label,userEmail}:{priceId:string;label:string;userEmail:string}) {
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function checkout() {
    setBusy(true);
    setError("");
    try {
      const instance=await (client ??= startPaddle());
      if(!instance) throw new Error();
      const response=await fetch("/api/billing/checkout",{
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({priceId}),
      });
      const result=await response.json();
      if(!response.ok) { setError(result.error); return; }
      instance.Checkout.open({
        transactionId:result.transactionId,
        customer:{email:userEmail},
        settings:{successUrl:new URL("/workspace/billing?checkout=pending",window.location.origin).href,displayMode:"overlay",theme:"dark",allowLogout:false},
      });
    } catch {client=undefined;setError("Unable to open Paddle. Please try again.");}
    finally {setBusy(false);}
  }
  const enabled=process.env.NEXT_PUBLIC_CHECKOUT_ENABLED==="true" && process.env.NEXT_PUBLIC_STAGE!=="demo" && !!process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
  return <>
    <button type="button" disabled={!enabled||busy} onClick={checkout}
      className="w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
      {!enabled?"Checkout unavailable":busy?"Opening checkout…":label}
    </button>
    {error && <p role="alert" className="mt-2 text-sm text-amber-300">{error}</p>}
  </>;
}
