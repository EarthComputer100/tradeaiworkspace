"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function LoginPage() {
 return <React.Suspense fallback={<p>Loading account…</p>}><LoginForm/></React.Suspense>;
}

function LoginForm() {
 const demo = process.env.NEXT_PUBLIC_STAGE === "demo";
 const ref=useSearchParams().get("ref");
 const invite=ref && /^[a-f0-9-]{36}$/.test(ref)?ref:null;
 const router = useRouter();
 const [email, setEmail] = useState(demo ? "demo@example.com" : "");
 const [password, setPassword] = useState(demo ? "example-only" : "");
 const [isSignUp, setIsSignUp] = useState(!!invite);
 const [loading, setLoading] = useState(false);
 const [message, setMessage] = useState<string | null>(null);
 const [error, setError] = useState<string | null>(null);

 async function handleSubmit(e: React.FormEvent) {
 e.preventDefault();
 setLoading(true);
 setError(null);
 setMessage(null);

 try {
 if (demo && isSignUp) { setMessage("Account creation is disabled in the demo. Use Sign In."); return; }
 if (isSignUp) {
 const { error: signUpError } = await supabaseBrowser.auth.signUp({
 email,
 password,
 options: {
 data: { invite_code: invite },
 emailRedirectTo: `${window.location.origin}/auth/callback`,
 },
 });
 if (signUpError) throw signUpError;
 setMessage(
 "Account created. Check your email for a confirmation link, or sign in if email confirmation is disabled."
 );
 } else {
 const { error: signInError } =
 await supabaseBrowser.auth.signInWithPassword({
 email,
 password,
 });
 if (signInError) throw signInError;
 router.replace(new URLSearchParams(window.location.search).get("redirect") === "/pricing" ? "/pricing" : "/workspace");
 router.refresh();
 }
 } catch (err: unknown) {
 setError(err instanceof Error ? err.message : "Authentication failed");
 } finally {
 setLoading(false);
 }
 }

 return (
 <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
 <div className="w-full max-w-md rounded-xl bg-slate-900 border border-slate-800 p-6 shadow-xl space-y-6">
 <div className="space-y-1">
 <h1 className="text-xl font-bold tracking-tight text-white">
 TradeaiWorkSpace
 </h1>
 <p className="text-sm text-slate-400">
 {isSignUp
 ? "Create an account to build & compile Expert Advisors"
 : "Sign in to access your Strategy Canvas"}
 </p>
 </div>

 {invite && isSignUp && <p className="text-xs text-teal-200">You’re signing up by invitation. Your inviter sees aggregate sign-up and payment counts. <a className="underline" href="/login">Continue without an invitation</a></p>}
 {demo && <p className="text-teal-200 text-sm">Sample account only. Select Sign In to explore. Changes are temporary. Use sample data only.</p>}
 <form onSubmit={handleSubmit} className="space-y-4">
 <div>
 <label htmlFor="email" className="block text-xs font-medium text-slate-300 mb-1">
 Email
 </label>
 <input
 id="email" autoComplete="email" readOnly={demo} type="email"
 required
 value={email}
 onChange={(e) => setEmail(e.target.value)}
 placeholder="you@example.com"
 className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
 />
 </div>

 <div>
 <label htmlFor="password" className="block text-xs font-medium text-slate-300 mb-1">
 Password
 </label>
 <input
 id="password" autoComplete={isSignUp ? "new-password" : "current-password"} readOnly={demo} type="password"
 required
 minLength={6}
 value={password}
 onChange={(e) => setPassword(e.target.value)}
 placeholder="••••••••"
 className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
 />
 </div>

 {error && (
 <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-xs">
 {error}
 </div>
 )}

 {message && (
 <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs">
 {message}
 </div>
 )}

 <button
 type="submit"
 disabled={loading}
 className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 font-medium text-sm text-white"
 >
 {loading
 ? "Please wait..."
 : isSignUp
 ? "Create Account"
 : "Sign In"}
 </button>
 </form>

 <div className="text-center border-t border-slate-800 pt-4">
 <button
 type="button"
 onClick={() => {
 setIsSignUp(!isSignUp);
 setError(null);
 setMessage(null);
 }}
 className="text-xs text-slate-400 hover:text-emerald-400"
 >
 {isSignUp
 ? "Already have an account? Sign in"
 : "Need an account? Sign up"}
 </button>
 </div>
 </div>
 </div>
 );
}