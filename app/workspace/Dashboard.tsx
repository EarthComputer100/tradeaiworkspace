"use client";
import { CloudDashboardPanels } from "@/components/workspace/CloudDashboardPanels";
import type { AlertPreferences, RegionMode, RiskGuardTier, StrategySignalLogEntry } from "@/lib/workspace/routing-types";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Blocks, BookOpen, Calculator, ChartCandlestick, CodeXml,
  CheckCircle2, ChevronRight, CircleHelp, CreditCard, FolderOpen, LayoutDashboard,
  LogOut, Menu, Network, PencilRuler, Plus, Search, ShieldCheck, X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./dashboard.module.css";

type Row = {
  id: string; robot_name: string; version: number; updated_at: string;
  validation_state: { logic_passed?: boolean; risk_policy_passed?: boolean;
    backtest_completed?: boolean; code_compiled?: boolean } | null;
};
type Props = {
  email: string; tier: string | null; rows: Row[] | null;
  guard: { risk_percent: number; drawdown_alert_pct: number } | null;
  defaults: boolean;
};
const plans: Record<string, string> = { free: "Free", starter_9: "Starter", pro_29: "Pro", advanced_99: "Enterprise" };
const groups = [
  ["Workspace", [
    ["Dashboard", "/workspace", LayoutDashboard],
    ["My strategies", "#strategies", FolderOpen],
    ["Strategy Canvas", "/workspace/canvas/new", Network],
    ["Visual builder", "/builder", Blocks],
  ]],
  ["Tools", [
    ["Free trading tools", "/tools", Calculator],
    ["Giveaway library", "/giveaways", CodeXml],
    ["Funding lab", "/funding-lab", ChartCandlestick],
    ["Walkthroughs", "/?view=howto", BookOpen],
  ]],
  ["Account", [
    ["Billing & referrals", "/workspace/billing", CreditCard],
    ["Help & support", "/contact", CircleHelp],
  ]],
] as const;

function stage(row: Row) {
  const v = row.validation_state;
  if (!v?.logic_passed) return "Draft";
  if (!v.risk_policy_passed) return "Risk review";
  if (!v.backtest_completed) return "Backtest pending";
  return v.code_compiled ? "Compiled" : "Backtested";
}

function GraphArt() {
  return <svg className={styles.art} viewBox="0 0 420 220" fill="none" aria-hidden="true">
    <defs>
      <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1" fill="#8efbdd" opacity=".25"/>
      </pattern>
      <linearGradient id="glass" x2="1" y2="1"><stop stopColor="#255767"/><stop offset="1" stopColor="#102d3b"/></linearGradient>
    </defs>
    <rect width="420" height="220" fill="url(#dots)"/>
    <g stroke="#59dbc2" strokeWidth="1.6">
      <path d="M-8 127H98C149 127 133 62 185 62H264Q289 62 289 87V145H443"/>
      <path opacity=".5" d="M49 223V185Q49 163 71 163H175Q198 163 198 139V62M289 145V45Q289 24 310 24H430" strokeDasharray="5 6"/>
    </g>
    {[[86,127],[198,62],[310,145]].map(([x,y],i) => <g key={x} transform={`translate(${x} ${y})`}>
      <rect x="-35" y="-29" width="70" height="70" rx="17" fill="#061e29" stroke="#317170"/>
      <rect x="-35" y="-35" width="70" height="70" rx="17" fill={i === 1 ? "#7bf5cc" : "url(#glass)"} stroke="#6fdfc2"/>
      {[-35,35].map(cx=><circle key={cx} cx={cx} r="4" fill="#0b2735" stroke="#83ffe0" strokeWidth="2"/>)}
      {i === 0 ? <ChartCandlestick x="-17" y="-17" size="34" color="#9effe9"/> :
       i === 1 ? <Network x="-17" y="-17" size="34" color="#073e42"/> :
       <ShieldCheck x="-17" y="-17" size="34" color="#9effe9"/>}
    </g>)}
  </svg>;
}

export default function Dashboard({ email, tier, rows, guard, defaults }: Props) {
  const [regionMode, setRegionMode] = useState<RegionMode>("auto");
  const [alerts, setAlerts] = useState<AlertPreferences>({ email: true, messaging: false, push: true, sound: false, vibration: false });
  const riskGuardTiers: RiskGuardTier[] = [
    { id: "short", label: "Short-Term Intraday", timeframes: "Adaptive Intraday", signal: "WAIT", confidenceNote: "TP $5 · SL $2.5 (testing preset)" },
    { id: "medium", label: "Swing Structure", timeframes: "Adaptive Swing", signal: "BUY", confidenceNote: "TP $25 · SL $15 (responsive structure)" },
    { id: "long", label: "Macro Trend", timeframes: "Adaptive Macro", signal: "WAIT", confidenceNote: "TP $100 · SL $20 (macro structure)" },
  ];
  const signalLogs: StrategySignalLogEntry[] = [
    { id: "sig-1", strategyName: "Gold Risk Guard", symbol: "XAUUSD", action: "BUY", generatedAtIso: new Date(Date.now() - 4 * 60 * 1000).toISOString(), timeframe: "Swing Structure" },
  ];
  const menu = useRef<HTMLDialogElement>(null);
  const [query,setQuery] = useState("");
  const [limit,setLimit] = useState(5);
  const [error,setError] = useState(false);
  const matches = rows?.filter(r => (r.robot_name || "Untitled strategy").toLowerCase().includes(query.trim().toLowerCase())) ?? [];
  async function signOut() {
    try {
      const { error } = await createClient().auth.signOut({ scope: "local" });
      if (error) throw error;
      window.location.replace("/login");
    } catch { setError(true); }
  }
  const rail = <>
    <div className={styles.brand}><ChartCandlestick size={30}/> TradeAI <span>Workspace</span></div>
    <nav aria-label="Main">{groups.map(([title,links])=><section key={title}>
      <h2>{title}</h2>
      {links.map(([label,url,Icon])=><Link key={url} href={url} prefetch={false}
        aria-current={url === "/workspace" ? "page" : undefined}
        onClick={()=>menu.current?.close()}><Icon size={18}/>{label}</Link>)}
    </section>)}</nav>
    <div className={styles.account}>
      <div><b>{email[0]?.toUpperCase()}</b><span title={email}>{email}</span></div>
      <button onClick={signOut}><LogOut size={16}/>Sign out</button>
      {error && <p role="alert">Sign-out failed. Try again.</p>}
    </div>
  </>;
  return <div className={styles.shell}>
    <aside className={styles.rail}>{rail}</aside>
    <dialog className={styles.drawer} ref={menu} aria-label="Navigation">
      <button aria-label="Close navigation" onClick={()=>menu.current?.close()}><X/></button>{rail}
    </dialog>
    <main className={styles.main}>
      <header>
        <button aria-label="Open navigation" onClick={()=>menu.current?.showModal()}><Menu/></button>
        <h1>Dashboard</h1>
        <Link href="/workspace/billing">{tier && plans[tier] ? plans[tier] + " plan" : "View plans"} <ChevronRight size={15}/></Link>
      </header>
      <div className={styles.content}>
        <section className={styles.hero}>
          <GraphArt/>
          <div>
            <small>Strategy Canvas</small>
            <h2>Turn an idea into a strategy</h2>
            <p>Describe your trading rules, review the logic and set risk limits.</p>
            <Link href="/workspace/canvas/new"><Plus size={18}/>New strategy</Link>
          </div>
        </section>
        <div className={styles.grid}>
          <section id="strategies" className={styles.panel}>
            <div className={styles.title}>
              <h2>My strategies {rows && <span>{rows.length}</span>}</h2>
              {!!rows?.length && <label><Search size={16}/><input type="search" aria-label="Search strategies" placeholder="Search strategies"
                value={query} onChange={e=>{setQuery(e.target.value); setLimit(5);}}/></label>}
            </div>
            {!rows ? <div className={styles.empty}><p>We couldn't load your library.</p><button onClick={()=>location.reload()}>Try again</button></div>
              : !rows.length ? <div className={styles.empty}><FolderOpen size={32}/><h3>No saved strategies yet</h3>
                <p>Save a strategy in the visual builder's Cloud Library to see it here.</p>
                <Link href="/builder">Open visual builder <ArrowRight size={16}/></Link></div>
              : !matches.length ? <div className={styles.empty}><p>No strategies match your search.</p><button onClick={()=>setQuery("")}>Clear search</button></div>
              : <>
                {matches.slice(0,limit).map(row=>{
                  const status=stage(row);
                  return <Link className={styles.row} key={row.id} href={"/builder?strategy="+encodeURIComponent(row.id)} prefetch={false}>
                    <span><PencilRuler size={18}/></span>
                    <div><strong>{row.robot_name || "Untitled strategy"}</strong>
                      <small>v{row.version} - Updated {new Date(row.updated_at).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"})}</small>
                    </div>
                    <em data-stage={status}>{status==="Compiled" && <CheckCircle2 size={13}/>}{status}</em>
                    <ChevronRight size={16}/>
                  </Link>;
                })}
                {matches.length > limit && <button className={styles.more} onClick={()=>setLimit(limit+5)}>Show more strategies</button>}
              </>}
          </section>
          <div className={styles.tools}>
            <section className={styles.panel}>
              <h2><ShieldCheck size={20}/>Risk settings</h2>
              {guard ? <><dl><div><dt>Risk per trade</dt><dd>{guard.risk_percent}%</dd></div>
                <div><dt>Drawdown alert</dt><dd>{guard.drawdown_alert_pct}%</dd></div></dl>
                <p>{defaults ? "Workspace defaults" : "Saved workspace settings"}. Check each strategy's limits before export.</p></> :
                <p>Risk settings unavailable.</p>}
            </section>
            <section className={styles.panel}>
              <h2>Quick links</h2>
              {groups[1][1].map(([label,url,Icon])=><Link href={url} key={url}><Icon size={18}/>{label}<ArrowUpRight size={16}/></Link>)}
            </section>
          </div>
        </div>
      </div>
          <div className="mt-6">
        <CloudDashboardPanels
          strategyName="Keystone Adaptive"
          symbol="XAUUSD"
          parametersSummary="Adaptive multi-horizon engine · 2% max risk cap per trade"
          tiers={riskGuardTiers}
          logs={signalLogs}
          regionMode={regionMode}
          onRegionModeChange={setRegionMode}
          alerts={alerts}
          onToggleAlert={(key) => setAlerts((prev) => ({ ...prev, [key]: !prev[key] }))}
          onSubmitAdjustmentRequest={(message) => console.log("Adjustment request:", message)}
        />
      </div>
    </main>
  </div>;
}


